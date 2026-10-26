# CodeMeet AI — System Architecture & Network Protocols
> **Document Purpose:** Formal technical architecture specification, data-flow pipelines, network protocols, and sequence diagrams for the 0th Review panel.

---

# 1. High-Level Architectural Model (C4 Level 2: Container Diagram)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                CLIENT TIER (Browser Single-Page App)                   │
│                                                                                        │
│   ┌─────────────────────┐      ┌─────────────────────┐      ┌──────────────────────┐   │
│   │    Monaco Editor    │      │  Excalidraw Canvas  │      │ LiveKit Video/Audio  │   │
│   │    (Yjs Binding)    │      │ (Vector Whiteboard) │      │  (WebRTC Client)     │   │
│   └──────────┬──────────┘      └──────────┬──────────┘      └──────────┬───────────┘   │
│              │ CRDT Deltas                │ Shared Shapes              │ Media Tracks  │
│              │                            │                            │               │
│   ┌──────────▼────────────────────────────▼──────────┐                 │               │
│   │       Behavioral Telemetry Sentinel              │                 │               │
│   │   (Paste, Typing Cadence, Window Blur)           │                 │               │
│   └──────────────────────┬───────────────────────────┘                 │               │
└──────────────────────────┼─────────────────────────────────────────────┼───────────────┘
                           │ WebSocket / HTTPS                           │ WebRTC (UDP)
                           │                                             │
┌──────────────────────────▼─────────────────────────────────────────────┼───────────────┐
│                                SERVER & GATEWAY TIER                   │               │
│                                                                        │               │
│   ┌───────────────────────────────────────────────┐     ┌──────────────▼───────────┐   │
│   │           Node.js & Express 5 Gateway         │     │    LiveKit Media Server  │   │
│   │  - Dual-Token JWT Auth (15m Access / 7d Ref)  │     │    (Selective Forwarding │   │
│   │  - Zod Validation & Express Rate Limiters     │     │     Unit - SFU)          │   │
│   │  - REST API Routes & Service Layer            │     │  - Low Latency Audio     │   │
│   └───────────────┬───────────────────────────────┘     │  - Dynamic Video Grid    │   │
│                   │                                     └──────────────────────────┘   │
│   ┌───────────────▼───────────────────────────────┐                                    │
│   │             Socket.io & Yjs Server            │                                    │
│   │  - Room Signaling & Session Presence          │                                    │
│   │  - CRDT Document Awareness & State Sync       │                                    │
│   │  - Telemetry Stream Routing                   │                                    │
│   └───────────────┬───────────────────────────────┘                                    │
└───────────────────┼────────────────────────────────────────────────────────────────────┘
                    │
┌───────────────────▼────────────────────────────────────────────────────────────────────┐
│                             DATA PERSISTENCE & AI SERVICES                             │
│                                                                                        │
│   ┌───────────────────────────────────────────────┐     ┌──────────────────────────┐   │
│   │              MongoDB Database                 │     │   LLM Cognitive Engine   │   │
│   │  - Users & Roles (Admin, Interviewer)         │     │  - Custom Rubric Scorer  │   │
│   │  - Sessions, Question Bank & Rubric Weights   │     │  - Time Complexity Probe │   │
│   │  - Keystroke DVR Deltas (~80KB/session)       │     │  - Socratic Practice AI  │   │
│   │  - Behavioral Telemetry Event Logs            │     └──────────────────────────┘   │
│   └───────────────────────────────────────────────┘                                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

# 2. Deep-Dive Subsystem Pipelines

### 2.1 Subsystem A: Real-Time Concurrent Code Synchronization (CRDTs)
Traditional systems use Operational Transformation (OT) which depends on an authoritative server to sequence all operations. If network packets arrive out of order, the editor desynchronizes.

CodeMeet AI uses **Conflict-free Replicated Data Types (CRDTs)** powered by **Yjs**:
1. Every character insertion generates an immutable chunk with an ID: `ID(client_id, logical_clock)`.
2. When User A types character `X` at offset $0$ and User B simultaneously types character `Y` at offset $0$:
   - Both edits are assigned Lamport timestamps.
   - The Yjs algorithm deterministically orders the characters based on their timestamp and client ID tie-breaker.
   - Both clients arrive at the exact same string **without requiring the server to lock the file**.

```
Client 1 ──► [Insert 'const', Lamport=101, Client=1] ──► Socket.io ──► Client 2
                                                              ▲
Client 2 ──► [Insert 'let',   Lamport=101, Client=2] ──► Broadcast   │
                      └─────────────── Convergence ───────────────────┘
```

---

### 2.2 Subsystem B: WebRTC Multimedia Pipeline (LiveKit SFU)
Standard WebRTC connections use a **Mesh Topology** where every peer connects to every other peer. With $N$ users, this requires $N \times (N - 1)$ video connections:
- At 4 users, each browser must encode and upload 3 video streams, causing packet loss and CPU throttling.

CodeMeet AI uses a **Selective Forwarding Unit (SFU)** via **LiveKit**:
- Each client encodes and uploads **exactly 1 stream** upstream to the SFU.
- The SFU routes downstream video tracks to other room participants based on active speaker detection and viewport layout.
- Bandwidth scales linearly ($O(N)$), enabling 720p/1080p video with $< 100\text{ms}$ latency.

---

### 2.3 Subsystem C: Behavioral Anti-Cheat Telemetry Pipeline
The telemetry engine protects interview integrity without invasive surveillance software:

```
┌──────────────────┐
│  Browser Events  │
└────────┬─────────┘
         │
         ├──► onPaste() ───────► Length > 50 chars? ──► Log { timestamp, charCount, snippet }
         │
         ├──► onKeyDown() ─────► CPM > 800 (Burst)? ──► Flag Cadence Anomaly
         │
         └──► onWindowBlur() ──► Tab switched? ───────► Record Duration of Absence
                                                              │
                                                              ▼
                                                   [Compile Integrity Score]
                                                   Baseline: 100% - Penalties
```

---

### 2.4 Subsystem D: Keystroke DVR Time-Travel Engine
Rather than recording video of the screen (which costs gigabytes of cloud storage), CodeMeet AI records **character-level deltas**:
1. The Monaco Editor listener catches changes:
   ```javascript
   editor.onDidChangeModelContent((event) => {
     const delta = {
       t: Date.now() - sessionStartTime,
       rangeOffset: event.changes[0].rangeOffset,
       rangeLength: event.changes[0].rangeLength,
       text: event.changes[0].text
     };
     dvrBuffer.push(delta);
   });
   ```
2. In `/playback/:id`, a virtual clock iterates over the delta array.
3. Users can drag the timeline scrubber to any second, play at $1\times, 2\times, 5\times$, and immediately identify the exact moment code was inserted or deleted.

---

### 2.5 Subsystem E: Dual-Token Security & Token Refresh Lifecycle

```
Client                                      Server Gateway
  │                                               │
  │─── 1. POST /api/auth/login ──────────────────►│
  │◄── 2. Returns { accessToken (15m), refToken }─│
  │                                               │
  │─── 3. Request with expired accessToken ──────►│
  │◄── 4. 401 Unauthorized ───────────────────────│
  │                                               │
  │─── 5. Axios Interceptor: POST /auth/refresh ─►│
  │◄── 6. Returns fresh accessToken (15m) ────────│
  │                                               │
  │─── 7. Re-executes original request ──────────►│
  │◄── 8. 200 OK (User never logged out) ─────────│
```

---

# 3. Complete Sequence Diagrams

### Sequence 1: Joining an Interview Session & Real-Time Handshake

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    actor Interviewer
    participant ClientApp as React Client
    participant Server as Express & Socket.io
    participant LiveKit as LiveKit Media SFU
    participant DB as MongoDB

    Candidate->>ClientApp: Clicks room invite link (/room/:id)
    ClientApp->>Server: GET /api/sessions/:id
    Server->>DB: Query Session Metadata & Starter Code
    DB-->>Server: Return Session Document
    Server-->>ClientApp: Return Room Config & Rubrics
    ClientApp->>Server: POST /api/video/token
    Server-->>ClientApp: Return Cryptographic WebRTC JWT
    ClientApp->>LiveKit: Connect Audio/Video Track via WebRTC
    ClientApp->>Server: Socket emit: join-room { roomId, user }
    Server-->>Interviewer: Socket broadcast: user-connected
    ClientApp->>Server: Yjs WebSocket Handshake (SyncStep 1 & 2)
    Server-->>ClientApp: Transmit Current CRDT Document State
```

---

### Sequence 2: Interview Termination & Automated AI Rubric Scoring

```mermaid
sequenceDiagram
    autonumber
    actor Interviewer
    participant ClientApp as React Client
    participant Server as Express Server
    participant AIService as AI & LLM Service
    participant DB as MongoDB

    Interviewer->>ClientApp: Clicks "End Interview"
    ClientApp->>Server: PUT /api/sessions/:id/end { finalCode, telemetry }
    Server->>DB: Update Session Status: "completed" & Freeze Code
    Server->>AIService: evaluateCode(code, problem, rubrics, telemetry)
    Note over AIService: LLM analyzes code modularity, complexity, bugs & integrity
    AIService-->>Server: Return Structured JSON Evaluation Scorecard
    Server->>DB: Save Report Document (/models/Report.js)
    Server-->>ClientApp: Return 200 OK with Report Data
    ClientApp->>ClientApp: Navigate to /room/:id/report & Render Radar Charts
```
