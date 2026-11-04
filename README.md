# CodeMeet AI 🚀

> **Real-Time Collaborative Technical Interview Platform**  
> Pairs conflict-free collaborative coding with WebRTC multi-track video, research-grade behavioral telemetry, structural plagiarism detection, custom rubric AI evaluation, and keystroke DVR time-travel replay.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Client Browser (React 19 + Vite)"]
        Monaco["Monaco Editor (Yjs Binding)"]
        Excalidraw["Excalidraw Canvas"]
        VideoConf["Video Grid / Code-Only Fallback"]
        Sentinel["Behavioral Telemetry Sentinel"]
    end

    subgraph Gateway["Server & Gateway (Node.js + Express 5)"]
        SocketServer["Socket.io & Yjs Server"]
        AuthModule["Dual-Token JWT Auth (15m/7d)"]
        ZodValidator["Zod Schema Validator & Rate Limiter"]
        ExecRouter["Execution Router (Real / Demo Mode)"]
    end

    subgraph Intelligence["Data & Intelligence Services"]
        MongoDb[("MongoDB Database")]
        TelemetryAnalyzer["Telemetry Analyzer (IEEE IJCB 2024)"]
        PlagiarismEngine["Structural Token Plagiarism Detector"]
        AIEngine["Gemini AI Evaluator & Fallback"]
    end

    Monaco <-->|WebSocket / CRDT Deltas| SocketServer
    Sentinel -->|Batch Telemetry| ZodValidator
    VideoConf <-->|WebRTC Media Tracks| Gateway
    ZodValidator --> MongoDb
    ZodValidator --> TelemetryAnalyzer
    ExecRouter --> Intelligence
    AIEngine --> MongoDb
    TelemetryAnalyzer --> MongoDb
    PlagiarismEngine --> MongoDb
```

---

## ✨ Key Capabilities

* **Real-Time CRDT Collaboration:** Multi-cursor concurrent code editing with Yjs and Monaco editor, including role-based permissions (`Interviewer`, `Candidate`, `Observer` view-only lock).
* **Multi-Track Audio/Video & Code-Only Fallback:** WebRTC grid supporting 2 to 6+ participants with graceful automatic fallback to Code-Only Mode if webcam permissions are denied or devices are missing.
* **Explainable Behavioral Telemetry (Anti-Cheat):** Non-invasive typing cadence, inter-key timing, paste burst detection, and tab focus tracking based on IEEE IJCB 2024 research. Emits structured, plain-English reasons ("Why this score?") with a human-assistive advisory note (*"Advisory only, final decision is human"*).
* **Structural Plagiarism Detection:** 3-line token window comparison against standard canonical algorithmic references and prior cohorts.
* **Custom Weighted Rubrics & AI Evaluation:** Evaluators configure custom criteria weights (correctness, style, efficiency); AI models generate rubric-aligned candidate report cards.
* **Keystroke & Video DVR Replay:** 1:1 timeline scrubber synchronizing keystroke deltas, video recordings, anomaly flags, and timestamped interviewer pinned notes.
* **Multi-Tenant Organization Management (`/org`):** Team workspaces, email/code invitations, zero-dependency Google Calendar event URL generator + RFC 5545 iCalendar (`.ics`), and notification dispatches.

---

## 🛠️ Tech Stack Reference

* **Frontend:** React 19, Vite 8, Tailwind CSS, Zustand 5, Monaco Editor, Excalidraw, Recharts, Lucide React.
* **Backend:** Node.js, Express v5, MongoDB (Mongoose 9), Socket.io 4, LiveKit Server SDK, Zod, Nodemailer.
* **Testing:** Node.js Native Test Runner (`node --test`), Oxlint.

---

## 🚀 Quick Start Guide

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/nik1062/codemeet.git
cd "final year project"

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Create `.env` in the `server` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/codemeet_ai
JWT_SECRET=your_jwt_secret_min_32_characters_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_min_32_characters_here
LIVEKIT_API_KEY=your_livekit_key
LIVEKIT_API_SECRET=your_livekit_secret
GEMINI_API_KEY=your_gemini_api_key

# Offline Demo Mode Flags (Ideal for viva presentations)
DEMO_MODE=true
SANDBOX_MODE=demo
TELEMETRY_V2=true
```

Create `.env` in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_TELEMETRY_V2=true
VITE_SANDBOX_MODE=demo
```

### 3. Seed Database (Demo Data)

Populates sample accounts, question bank challenges, sessions, and both clean & flagged candidate reports:

```bash
cd server
npm run seed
```

**Seed Credentials:**
* **Lead Interviewer:** `interviewer@codemeet.ai` / `Password123!`
* **Clean Candidate:** `candidate@codemeet.ai` / `Password123!`
* **Flagged Demonstration Account:** `jordan@codemeet.ai` / `Password123!`
* **Administrator:** `admin@codemeet.ai` / `Password123!`

### 4. Run Development Servers

**Terminal 1 (Backend API & Socket.io):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
```

The application runs at `http://localhost:5173`.

---

## 🧪 Verification & Testing

To run the automated server test suite (covering plagiarism algorithms, telemetry analysis, consensus grading, and calendar/email utilities):

```bash
cd server
npm test
```

*Status: 22 passing automated tests.*

---

## 📋 Viva Demonstration

Refer to [docs/DEMO_SCRIPT.md](file:///C:/Users/nikun/OneDrive/Desktop/final%20year%20project/docs/DEMO_SCRIPT.md) for a step-by-step 5-minute walkthrough of the candidate consent, real-time coding, paste-burst detection, explainable risk reasons, and report generation flows.
