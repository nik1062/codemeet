# CodeMeet AI — Complete Technical Master Blueprint & 0th Review Handbook
> **Project:** CodeMeet AI  
> **Type:** Final Year Engineering Capstone Project  
> **Domain:** Distributed Real-Time Systems, WebRTC Multimedia, Human-Computer Interaction & Applied AI  
> **Target Audience:** Project Guide, Review Panel, External Evaluators, and Core Engineering Team

---

# Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [The Industry Problem Landscape (Why This Exists)](#2-the-industry-problem-landscape-why-this-exists)
   - 2.1 Tool Fragmentation & Context Switching
   - 2.2 The Generative AI & Secondary-Device Cheating Crisis
   - 2.3 Evaluation Subjectivity & Evaluator Fatigue
   - 2.4 Lack of Verifiable Historical Audit Trails
3. [The Proposed Solution & Core Vision](#3-the-proposed-solution--core-vision)
4. [Complete Feature Walkthrough (Page-by-Page)](#4-complete-feature-walkthrough-page-by-page)
   - 4.1 Landing & Onboarding
   - 4.2 Authentication & Role-Based Access
   - 4.3 Interviewer Dashboard & Scheduling
   - 4.4 The Live Interview Room (`/room/:id`)
   - 4.5 Collaborative Monaco Code Editor & Yjs Engine
   - 4.6 Excalidraw System Design Whiteboard
   - 4.7 LiveKit WebRTC Video & Audio Conferencing
   - 4.8 Behavioral Anti-Cheat Telemetry Engine
   - 4.9 Keystroke DVR Time-Travel Replay (`/playback/:id`)
   - 4.10 AI Candidate Evaluation & Rubrics (`/report/:id`)
   - 4.11 Question Bank & Custom Authoring
   - 4.12 Public Skill Profile & Radar Charts (`/profile/:username`)
   - 4.13 Organization Management (`/org/:id`)
   - 4.14 Analytics Dashboard (`/analytics`)
5. [In-Depth Technical Mechanics (How It Works Under the Hood)](#5-in-depth-technical-mechanics-how-it-works-under-the-hood)
   - 5.1 CRDTs (Conflict-free Replicated Data Types) via Yjs
   - 5.2 Keystroke DVR Serialization & Timeline Scrubbing
   - 5.3 Anti-Cheat Heuristics & Integrity Scoring
   - 5.4 WebRTC Mesh vs. SFU (LiveKit Architecture)
   - 5.5 Dual-Token Security & Token Refresh Rotation
   - 5.6 Plagiarism & Substring Similarity Detection
6. [Complete Database Schema Architecture](#6-complete-database-schema-architecture)
7. [Comprehensive REST & WebSocket API Catalog](#7-comprehensive-rest--websocket-api-catalog)
8. [Competitive Matrix: CodeMeet AI vs. Existing Systems](#8-competitive-matrix-codemeet-ai-vs-existing-systems)
9. [Team Work Breakdown Structure & Presentation Guide](#9-team-work-breakdown-structure--presentation-guide)
10. [Exhaustive 0th Review Defense & Viva Guide (20 Questions & Answers)](#10-exhaustive-0th-review-defense--viva-guide-20-questions--answers)

---

# 1. Executive Summary

**CodeMeet AI** is an enterprise-grade, browser-native technical assessment operating system. It unifies high-performance collaborative code editing, low-latency WebRTC video/audio conferencing, interactive system design whiteboarding, deep client-side anti-cheat telemetry, deterministic keystroke DVR replay, and multi-criteria AI rubric evaluation into a single, cohesive web platform.

Unlike traditional platforms that evaluate only static unit-test outputs, CodeMeet AI captures and audits the **entire temporal problem-solving journey** of a software engineer, providing hiring teams with undeniable proof of authentic capability and eliminating generative AI-assisted cheating.

---

# 2. The Industry Problem Landscape (Why This Exists)

### 2.1 Tool Fragmentation & Context Switching
In a standard remote technical interview today, the interviewer must operate **3 to 5 completely disjointed tools**:
1. **Zoom / Google Meet:** For audio, video, and screen sharing.
2. **CoderPad / HackerRank / Google Docs:** For typing code.
3. **Miro / Excalidraw:** In an external browser tab for system architecture diagrams.
4. **Google Sheets / Notion:** For typing subjective feedback notes.
5. **Code Execution Sandboxes:** In another tab to test edge cases.

**Result:** High cognitive load, awkward transitions (*"Can you see my screen?", "Wait, let me paste the link to the whiteboard"*), lost context, and disjointed records.

### 2.2 The Generative AI & Secondary-Device Cheating Crisis
With tools like ChatGPT, Claude, GitHub Copilot, and secondary-screen prompters:
- Candidates can covertly prompt an LLM on an iPad, secondary monitor, or split screen.
- In less than 10 seconds, they receive an optimal $O(N \log N)$ algorithm with clean comments.
- They paste or artificially type the solution into the editor.
- **Traditional interview pads only see the final code.** If all tests pass, the candidate gets hired, even if they have zero comprehension of the underlying logic.

### 2.3 Evaluation Subjectivity & Evaluator Fatigue
Human interviewers suffer from unconscious cognitive bias, interviewer fatigue (interviews scheduled back-to-back), and inconsistent standards:
- One interviewer grades harshly on variable naming; another only cares about runtime.
- Feedback written 2 hours after the interview is often hazy, subjective, and incomplete.

### 2.4 Lack of Verifiable Historical Audit Trails
When hiring committees conduct debriefs to decide between two candidates, they only have the interviewer's subjective notes and a static snapshot of the final code. **There is no way to answer critical post-interview questions:**
- *Did the candidate struggle at line 14 for 20 minutes and then suddenly paste 40 lines of perfect code?*
- *Did they iteratively debug their edge cases, or did the code appear out of nowhere?*

---

# 3. The Proposed Solution & Core Vision

CodeMeet AI re-engineers the technical interview from first principles:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              CODEMEET AI PLATFORM                            │
│                                                                              │
│   ┌────────────────────┐   ┌────────────────────┐   ┌────────────────────┐   │
│   │  Monaco Code Sync  │   │   LiveKit WebRTC   │   │ Excalidraw Canvas  │   │
│   │  (CRDT Yjs Engine) │   │  (Video/Audio SFU) │   │  (System Design)   │   │
│   └─────────┬──────────┘   └─────────┬──────────┘   └─────────┬──────────┘   │
│             │                        │                        │              │
│   ┌─────────▼────────────────────────▼────────────────────────▼──────────┐   │
│   │                    BEHAVIORAL TELEMETRY SENTINEL                     │   │
│   │  (Paste Payload Logs + Cadence Anomaly + Window Blur Tracker)         │   │
│   └──────────────────────────────────┬───────────────────────────────────┘   │
│                                      │                                       │
│   ┌──────────────────────────────────▼───────────────────────────────────┐   │
│   │                      KEYSTROKE DVR REPLAY ENGINE                     │   │
│   │  (Timestamped Delta Scrubbing Timeline: 0.5x, 1x, 2x, 5x Playback)   │   │
│   └──────────────────────────────────┬───────────────────────────────────┘   │
│                                      │                                       │
│   ┌──────────────────────────────────▼───────────────────────────────────┐   │
│   │                  AI COGNITIVE EVALUATION & RUBRICS                   │   │
│   │  (Automated Scoring: Quality, Complexity, Integrity, Radar Charts)   │   │
│   └──────────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

# 4. Complete Feature Walkthrough (Page-by-Page)

### 4.1 Landing & Onboarding (`/`, `/onboarding`)
- **Landing Page:** Interactive product showcase featuring live demo rooms, animated feature cards, architectural previews, and testimonials.
- **Onboarding:** Guides users to select their persona (Interviewer vs. Candidate), set their default programming language preferences, and configure audio/video peripherals.

### 4.2 Authentication & Security (`/login`, `/signup`)
- **Dual-Token System:** Issues an ephemeral 15-minute `accessToken` and a secure 7-day `refreshToken`.
- **Zod Validation:** Every registration and login payload is strictly validated before hitting the database.
- **Brute-Force Rate Limiting:** Auth endpoints enforce IP-based rate limiting to prevent credential stuffing.

### 4.3 Interviewer Dashboard & Scheduling (`/dashboard`, `/sessions/create`)
- **Dashboard Hub:** Lists all upcoming, active, and completed interview sessions with search, status filtering (Scheduled, Live, Completed), and quick-copy invite links.
- **Session Creator:**
  - Enter candidate name, email, and scheduled time.
  - Select an algorithm or system design question from the pre-built Question Bank.
  - **Custom Rubrics:** Define weighted scoring criteria (e.g., *Correctness: 40%, Code Quality: 30%, Communication: 30%*).
  - **Google Calendar Sync:** Generates a one-click Google Calendar invite containing the dynamic room link.

### 4.4 The Live Interview Room (`/room/:id`)
The central workspace where the interview takes place. It contains:
1. **Room Status Bar:** Displays connection health, ping latency, session title, elapsed timer, candidate/interviewer role badges, and an "End Interview" trigger.
2. **Main Workspace Splitter:** Fluid layout allowing users to toggle between:
   - **Code Editor Mode:** Monaco Editor with code execution console.
   - **Whiteboard Mode:** Embedded Excalidraw vector canvas for drawing microservice architectures, database schemas, and data pipelines.
3. **Floating Video Conference Widget:** Draggable, resizable grid showing candidate and interviewer video/audio streams with mute and camera toggle controls.
4. **AI Copilot Sidebar:** In practice mode, acts as a Socratic mentor providing hints; in interview mode, gates hints so candidates cannot cheat.

### 4.5 Collaborative Monaco Code Editor & Yjs Engine
- Powered by the same editor engine as **Microsoft Visual Studio Code**.
- Supports syntax highlighting for JavaScript, TypeScript, Python, Java, C++, Go, and Rust.
- **Vim Mode & Keybindings:** Engineers who use Vim/Emacs can toggle their preferred keybindings via the Settings modal.
- **Multi-Cursor Presence:** Each participant is assigned a unique color; their cursor and text selections appear in real time on all other screens.

### 4.6 Excalidraw System Design Whiteboard
- Seamlessly accessible via a single toggle button in the room header.
- Provides vector shapes, arrows, cloud architecture icons, freehand drawing, and text.
- Synchronized across all peers in the room so the interviewer and candidate can draw system architectures simultaneously.

### 4.7 LiveKit WebRTC Video & Audio Conferencing
- Built on top of **LiveKit SFU (Selective Forwarding Unit)**.
- Unlike peer-to-peer mesh networks that crush client bandwidth with 3 or more participants, the SFU receives one upstream video feed and forwards it downstream, ensuring crystal-clear 720p/1080p video with under 100ms latency.
- Features automatic speaker detection, audio waveform indicators, and camera/mic hardware selection.

### 4.8 Behavioral Anti-Cheat Telemetry Engine
Runs silently in the background of the live room, listening to low-level browser events:
- **Clipboard Paste Interceptor:** Measures the exact character count of paste events. Pasting $> 50$ characters triggers a telemetry alert with timestamp and snippet preview.
- **Typing Cadence Analyzer:** Measures characters-per-minute (CPM). Inhuman bursts of typing ($> 800\text{ CPM}$) are flagged as potential macro/clipboard injection.
- **Window Blur / Tab Switch Listener:** Detects when the candidate switches tabs or minimizes the interview window, recording the exact duration of absence.
- **Integrity Score Calculation:** Deduces points from a baseline score of $100\%$ based on paste size, tab switches, and cadence anomalies.

### 4.9 Keystroke DVR Time-Travel Replay (`/playback/:id`)
- After an interview concludes, the interviewer or hiring committee can open the Playback suite.
- Features a full video-style scrub bar with Play, Pause, Skip, and Speed toggles ($0.5\times, 1\times, 2\times, 5\times$).
- Reconstructs the code file character-by-character exactly as it was typed.
- Visual markers along the timeline highlight where paste events, test executions, or tab switches occurred.

### 4.10 AI Candidate Evaluation & Rubrics (`/report/:id`)
- Triggered automatically upon session completion or generated on-demand.
- The AI Engine processes:
  1. The final code solution.
  2. The problem prompt & constraints.
  3. The behavioral telemetry logs.
  4. The custom rubrics defined by the interviewer.
- **Output:**
  - Overall Performance Score ($0 - 100$).
  - Breakdown by Category (Correctness, Code Modularity, Time Complexity, Clean Code).
  - Radar Chart (visual skill footprint).
  - Behavioral Integrity Rating & Plagiarism Score.
  - Executive Strengths & Weaknesses summary.
  - **One-Click PDF Export:** Generates an official, printable candidate scorecard for hiring managers.

### 4.11 Question Bank & Custom Authoring (`/questions`, `/questions/create`)
- Curated library of algorithmic, data structure, and system design challenges categorized by difficulty (Easy, Medium, Hard) and tags (Arrays, Dynamic Programming, Graphs, System Design).
- Custom Question Editor allowing companies to input private problem statements, initial starter code, and hidden test cases.

### 4.12 Public Skill Profile & Radar Charts (`/profile/:username`)
- Candidate portfolio displaying verified assessment badges.
- Features an interactive **Recharts Radar Chart** mapping core competencies (Data Structures, Algorithms, System Architecture, Code Speed, Code Cleanliness).

### 4.13 Organization Management (`/org/:id`)
- Multi-tenant enterprise dashboard allowing engineering managers to invite interviewers, assign roles (`admin`, `interviewer`), and view company-wide hiring statistics.

### 4.14 Analytics Dashboard (`/analytics`)
- High-level business analytics: total interviews conducted, average candidate pass rate, average integrity score, and language popularity breakdown.

---

# 5. In-Depth Technical Mechanics (How It Works Under the Hood)

### 5.1 CRDTs (Conflict-free Replicated Data Types) via Yjs
Most collaborative editors use **Operational Transformation (OT)** (the technology behind Google Docs), which requires a single central server to act as the authoritative sequencer of all edits. If the server delays an edit, the client stalls.

CodeMeet AI uses **Yjs**, an industry-leading CRDT implementation:
- Every character inserted is assigned a unique ID composed of `[client_id, logical_clock]`.
- Deletions do not shift text arrays; instead, they mark characters with tombstone flags.
- **Mathematical Commutativity:** Edits can arrive in any order over the WebSocket network; when applied, all clients mathematically converge to the identical document string without data loss or race conditions.

```
Candidate Types 'A' at pos 0 ──► Lamport Clock (1, 101) ──┐
                                                          ├─► Convergence (Zero Conflicts)
Interviewer Types 'B' at pos 0 ──► Lamport Clock (2, 102) ──┘
```

### 5.2 Keystroke DVR Serialization & Timeline Scrubbing
Storing screen video recordings costs $\approx 500\text{ MB}$ to $1\text{ GB}$ per hour of video. For 1,000 interviews, this represents massive storage and cloud egress costs.

**CodeMeet AI's Delta Approach:**
1. Monaco Editor emits an `onDidChangeModelContent` event on every keystroke.
2. The client packages a lightweight delta object:
   ```json
   {
     "timestamp": 1729876200150,
     "relativeTimeMs": 45200,
     "rangeOffset": 124,
     "rangeLength": 0,
     "text": "const total = 0;",
     "type": "insert"
   }
   ```
3. These events are batched and streamed to the server.
4. An entire 1-hour interview produces only $\approx 80\text{ KB}$ of compressed JSON.
5. In `/playback/:id`, a virtual clock iterates through the delta array, applying edits forward or backward to Monaco's model state.

### 5.3 Anti-Cheat Heuristics & Integrity Scoring
The platform calculates an objective **Trust Index** ($T$) initialized at $100$:

$$T = 100 - (\lambda_{\text{paste}} \times N_{\text{paste}}) - (\lambda_{\text{blur}} \times N_{\text{blur}}) - (\lambda_{\text{cpm}} \times N_{\text{anomaly}})$$

- **Paste Penalty:** If pasted characters $> 100$, penalty is scaled logarithmically with snippet size.
- **Blur Penalty:** Window blurs $> 5\text{ seconds}$ trigger an absence flag.
- **Typing Cadence:** Human programmers type unevenly (bursts of thinking followed by typing at 150–300 CPM). A flat, continuous stream of 600+ CPM indicates scripted virtual keyboard injection.

### 5.4 WebRTC Mesh vs. SFU (LiveKit Architecture)
- **Mesh Topology (Standard WebRTC):** Each client sends their video to every other client. With $N$ users, bandwidth is $O(N^2)$. At 3 participants, laptops begin to overheat.
- **SFU Topology (CodeMeet AI with LiveKit):** Each participant publishes **one** video stream upstream to the LiveKit SFU server. The SFU forwards this stream downstream to other room participants. Bandwidth scales linearly $O(N)$, ensuring 60fps responsiveness on standard broadband connections.

### 5.5 Dual-Token Security & Token Refresh Rotation
To balance security with user convenience:
1. When a user logs in, the server generates:
   - **Access Token:** Short-lived (15 minutes), signed with `JWT_SECRET`, carried in the `Authorization: Bearer` header.
   - **Refresh Token:** Long-lived (7 days), signed with `JWT_REFRESH_SECRET`, stored securely.
2. An Axios interceptor in the frontend catches `401 Unauthorized` responses automatically, hits `/api/auth/refresh`, obtains a new access token, and retries the failed request seamlessly without logging the user out.

### 5.6 Plagiarism & Substring Similarity Detection
Code submitted at the end of the session is compared against known canonical solutions:
- Code is tokenized and stripped of comments, whitespace, and variable renames.
- Utilizes the **Jaccard Similarity Coefficient** over $N$-gram token sequences:

$$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$

- If $J(A, B) > 0.85$, the candidate's report highlights high similarity with known online solutions.

---

# 6. Complete Database Schema Architecture

The MongoDB data layer is composed of 6 collections:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          MONGODB COLLECTIONS                           │
│                                                                        │
│  ┌──────────────────┐  1:N   ┌──────────────────┐  1:1  ┌────────────┐ │
│  │   User Schema    ├───────►│  Session Schema  ├──────►│   Report   │ │
│  └────────┬─────────┘        └────────┬─────────┘       └────────────┘ │
│           │                           │                                │
│           │ 1:N                       │ 1:N                            │
│           ▼                           ▼                                │
│  ┌──────────────────┐        ┌──────────────────┐                      │
│  │   Organization   │        │     Question     │                      │
│  └──────────────────┘        └──────────────────┘                      │
└────────────────────────────────────────────────────────────────────────┘
```

### Schema Summary:
1. **User:** `name`, `email`, `password` (bcrypt hashed), `role` (`admin`, `interviewer`, `candidate`), `avatar`, `skills` (algorithm, system design, clean code scores), `createdAt`.
2. **Session:** `title`, `roomCode`, `interviewerId`, `candidateEmail`, `status` (`scheduled`, `live`, `completed`), `language`, `codeSnapshot`, `whiteboardData`, `rubrics` (array of criteria & weights), `telemetry` (array of paste/blur events), `keystrokes` (delta array), `scheduledAt`.
3. **Report:** `sessionId`, `candidateId`, `overallScore`, `categoryScores` (Correctness, Modularity, Complexity), `plagiarismScore`, `aiFeedback` (strengths, improvements), `integrityScore`, `generatedAt`.
4. **Question:** `title`, `difficulty` (`Easy`, `Medium`, `Hard`), `category`, `description`, `starterCode`, `testCases`.
5. **Organization:** `name`, `ownerId`, `members` (array of user IDs and roles), `inviteCodes`.
6. **Notification:** `userId`, `title`, `message`, `type` (`session_invite`, `report_ready`), `read`, `createdAt`.

---

# 7. Comprehensive REST & WebSocket API Catalog

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Validates credentials via Zod and creates user record.
- `POST /api/auth/login` — Verifies password hash and returns access + refresh tokens.
- `POST /api/auth/refresh` — Validates refresh token and issues fresh 15-minute access token.

### Interview Sessions (`/api/sessions`)
- `POST /api/sessions` — Schedules an interview, stores rubrics, and creates a unique room ID.
- `GET /api/sessions` — Returns all sessions for the authenticated user with status filtering.
- `GET /api/sessions/:id` — Retrieves room metadata, starter code, and participants.
- `PUT /api/sessions/:id/end` — Closes the room, freezes code, and triggers report generation.

### Telemetry & Replay (`/api/telemetry`)
- `POST /api/telemetry/:sessionId/event` — Appends paste, cadence, or blur events to session logs.
- `GET /api/telemetry/:sessionId/playback` — Returns the serialized keystroke delta array for DVR playback.

### AI & Reports (`/api/reports`, `/api/ai`)
- `POST /api/reports/:sessionId/generate` — Sends code and telemetry to LLM; stores structured scorecard.
- `GET /api/reports/:sessionId` — Fetches complete evaluation scorecard and radar chart data.
- `POST /api/ai/hint` — Returns context-aware Socratic hints for practice mode.

### Multimedia & WebSockets (`Socket.io & LiveKit`)
- `POST /api/video/token` — Generates a cryptographic JWT for joining LiveKit WebRTC video rooms.
- `Socket: join-room` — Connects user to Yjs shared document room.
- `Socket: sync-step` — Synchronizes CRDT updates across connected peers.
- `Socket: cursor-move` — Broadcasts cursor position and line selections.

---

# 8. Competitive Matrix: CodeMeet AI vs. Existing Systems

| Evaluation Criterion | HackerRank / LeetCode | CoderPad | Zoom + Google Docs | CodeMeet AI (Proposed) |
| :--- | :---: | :---: | :---: | :---: |
| **Real-Time Collaboration** | ❌ (Solo tests) | ✅ (Monaco) | ⚠️ (Plain text) | ✅ **(Yjs CRDT + Monaco)** |
| **Integrated Video/Audio** | ❌ (None) | ⚠️ (Audio only) | ✅ (Heavy app) | ✅ **(In-Browser WebRTC LiveKit)** |
| **System Design Canvas** | ❌ (None) | ❌ (None) | ❌ (Need Miro) | ✅ **(Integrated Excalidraw)** |
| **Anti-Cheat Telemetry** | ⚠️ (Basic blur) | ❌ (None) | ❌ (None) | ✅ **(Paste, Blur & Cadence Scoring)** |
| **Keystroke DVR Playback** | ❌ (None) | ⚠️ (Basic code replay) | ❌ (None) | ✅ **(Time-Travel Delta Scrubber)** |
| **Automated AI Grading** | ❌ (Unit tests only) | ❌ (None) | ❌ (None) | ✅ **(Custom Rubrics & PDF Report)** |
| **Storage Efficiency** | N/A | Low | High (MP4 video) | ✅ **Ultra-High (~80KB/interview)** |

---

# 9. Team Work Breakdown Structure & Presentation Guide

To ensure everyone shines in front of the professors, assign the 4 distinct modules as follows:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                            MODULE ALLOCATION                                 │
├──────────────────────┬───────────────────────────────────────────────────────┤
│ Module 1: Frontend   │ Monaco Editor, Excalidraw Whiteboard, Zustand,       │
│ & Room Experience    │ Floating Video Widget, Responsive UI/UX.              │
├──────────────────────┼───────────────────────────────────────────────────────┤
│ Module 2: Real-Time  │ Yjs CRDT Synchronization, Socket.io Gateway,          │
│ & Media Systems      │ LiveKit WebRTC SFU Server, Cursor Presence.           │
├──────────────────────┼───────────────────────────────────────────────────────┤
│ Module 3: Backend,   │ Express 5 REST APIs, Dual-Token JWT Auth, MongoDB,    │
│ Security & Ops       │ Plagiarism Similarity Engine, Rate Limiting.          │
├──────────────────────┼───────────────────────────────────────────────────────┤
│ Module 4: Telemetry, │ Keystroke Delta Logging, DVR Replay Scrubber,         │
│ Replay & AI Engine   │ Anti-Cheat Heuristics, AI Rubric Grading & PDF.       │
└──────────────────────┴───────────────────────────────────────────────────────┘
```

---

# 10. Exhaustive 0th Review Defense & Viva Guide (20 Questions & Answers)

Here are the 20 most probing questions an evaluation panel or project guide can ask, along with the exact technical defense:

#### 1. "What is the primary problem you are solving?"
> *"We are solving the collapse of remote technical interview integrity in the post-ChatGPT era, as well as the tool fragmentation that forces interviewers to juggle Zoom, CoderPad, and Miro simultaneously."*

#### 2. "Why Yjs? Why not just broadcast string replacements over Socket.io?"
> *"Broadcasting strings causes severe race conditions when two users type at once. Yjs implements Conflict-free Replicated Data Types (CRDTs), assigning mathematical Lamport timestamps to every character operation. This guarantees that all clients converge to the exact same text document without race conditions or server locking."*

#### 3. "How does the Anti-Cheat Telemetry detect ChatGPT copy-pasting?"
> *"It tracks three client-side heuristics: (1) Paste Payload sizes exceeding snippet thresholds, (2) Characters-Per-Minute (CPM) typing velocity spikes that are biologically impossible for human typing, and (3) Browser window-blur timestamps."*

#### 4. "How is Keystroke DVR Replay different from recording the screen with OBS or Zoom?"
> *"Screen recording produces 500MB to 1GB of video files per interview, which is expensive to store and transmit. Our Keystroke DVR records character-level insert/delete delta objects with relative timestamps. A 1-hour session is stored in roughly 80 Kilobytes of JSON, yet provides a completely interactive code playback experience."*

#### 5. "Why did you select MongoDB over PostgreSQL?"
> *"Interview sessions generate semi-structured, time-series telemetry events (arrays of keystrokes, paste logs, and variable rubric scoring criteria). MongoDB's flexible BSON document model allows us to store these rich nested structures inside a single session record without complex and slow multi-table SQL joins."*

#### 6. "How does WebRTC work in your system? Is all video routed through your Node.js server?"
> *"No. Routing video through Node.js would overwhelm server CPU and bandwidth. We use LiveKit as an SFU (Selective Forwarding Unit). Node.js only handles cryptographic token generation and signaling; media streams flow through the SFU directly to clients."*

#### 7. "What happens if a candidate loses internet connectivity during the interview?"
> *"Because Yjs is an offline-capable CRDT, local edits are preserved in client memory. Once the network reconnects, Yjs automatically syncs the delta changes with the server and other participants without losing a single character."*

#### 8. "How is the AI grading rubric customized?"
> *"When creating a session, the interviewer can assign custom weights to criteria such as Code Modularity (30%), Algorithmic Complexity (40%), and Communication (30%). Our backend feeds these weights into structured LLM prompts to produce parameterized scorecards."*

#### 9. "Can a candidate cheat by using a second laptop or monitor?"
> *"While a camera cannot guarantee someone isn't glancing at a second screen, they must still input the solution into our editor. The moment they paste code from that second device or artificially type at inhuman speeds, our Telemetry Sentinel and Keystroke DVR flag the event for the hiring team."*

#### 10. "What is the role of Zod in your project?"
> *"Zod provides compile-time and runtime schema validation for all incoming API payloads, ensuring that malformed or malicious request bodies are rejected before reaching our service layer."*

#### 11. "How do you protect your APIs against brute-force attacks?"
> *"We implemented IP-based rate limiting using `express-rate-limit` on all sensitive authentication and AI endpoints, alongside dual-token authentication (15m access + 7d refresh token)."*

#### 12. "What execution sandbox do you use for running code?"
> *"Code execution is isolated via containerized execution APIs (Judge0 integration), allowing code in multiple languages (Python, JS, C++, Java) to be executed safely in an ephemeral sandbox without security risk to our host server."*

#### 13. "What makes this different from CoderPad?"
> *"CoderPad provides a shared editor and basic audio, but lacks behavioral anti-cheat telemetry, keystroke-by-keystroke time-travel scrubbing, an integrated system design whiteboard, and automated AI rubric grading."*

#### 14. "What is the difference between Practice Mode and Interview Mode?"
> *"In Practice Mode, the AI Copilot acts as a Socratic mentor providing real-time hints and syntax suggestions. In Interview Mode, the Copilot is locked, and the room switches into an audited assessment state where all telemetry is recorded."*

#### 15. "How do you generate the final PDF report?"
> *"The final evaluation metrics, radar charts, and code snippets are rendered into an HTML print canvas and converted into a downloadable PDF report using client-side PDF rendering engines."*

#### 16. "How do you prevent plagiarism between candidates taking the same interview question?"
> *"Our plagiarism engine tokenizes submitted code, removes whitespace and variable identifiers, and calculates the Jaccard similarity coefficient against canonical and previous candidate solutions."*

#### 17. "What state management library is used on the frontend?"
> *"We use Zustand because it is lightweight, fast, avoids unnecessary component re-renders, and offers a cleaner API than Redux for real-time WebSocket state."*

#### 18. "Is this application mobile-friendly?"
> *"While full coding interviews typically occur on desktop laptops due to keyboard and camera requirements, all dashboards, public profiles, playback pages, and reports are fully responsive across tablets and mobile viewports."*

#### 19. "What are the hardware and deployment requirements?"
> *"The backend runs on any standard Linux container (Docker/Node.js) with 2GB RAM. The database is hosted on MongoDB Atlas, and the frontend is an optimized static build served via Vite/CDN."*

#### 20. "What is your next implementation milestone after the 0th review?"
> *"Our core engine is already functioning. Our next milestones are finalizing the multi-participant video mesh enhancements, refining the similarity matching threshold algorithms, and integrating Google Calendar notifications."*
