# CodeMeet AI — Platform Feature Specification (`FEATURES.md`)

> **Platform Overview:** CodeMeet AI is an enterprise-grade collaborative technical interview and developer assessment ecosystem. It pairs real-time collaborative code editing with WebRTC audio/video, AI evaluation against custom weighted rubrics, structural plagiarism detection, anti-cheat behavioral telemetry, and synchronized keystroke DVR replay.

---

## 1. Feature Architecture Map

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   CODEMEET AI SUITE                                    │
├──────────────────────────┬────────────────────────────┬────────────────────────────────┤
│   COLLABORATION ENGINE   │   INTELLIGENCE & TRUST     │   ENTERPRISE & OPERATIONS      │
│  - Monaco Editor + Yjs   │  - 3-Line Token Plagiarism │  - Multi-Tenant Organizations  │
│  - Excalidraw Whiteboard │  - Custom Weighted Rubrics │  - Google Calendar + .ics Sync │
│  - Multi-Track LiveKit   │  - Behavioral Sentinel     │  - Dual-Token Auth (JWT/Ref)   │
│  - Keystroke DVR Replay  │  - Socratic AI Copilot     │  - Nodemailer/Resend Dispatch  │
└──────────────────────────┴────────────────────────────┴────────────────────────────────┘
```

---

## 2. Core Feature Catalog

### 2.1 Real-Time Code Collaboration (CRDTs)
* **Conflict-Free Replicated Data Types (CRDT):** Powered by `yjs` and `y-monaco`, enabling zero-conflict concurrent typing between candidates and interviewers with low latency.
* **Monaco Editor Studio:** Full VS Code editing experience with syntax highlighting across Python, JavaScript, and Java.
* **Dynamic Role-Based Permission Control:**
  * **Interviewer / Candidate:** Full code editing and execution privileges.
  * **Observer (View-Only):** Dynamic Monaco editor `readOnly` lock with a prominent view-only banner overlay.
  * **Host Permissions Switcher:** Interviewers can dynamically grant or revoke code-editing rights on the fly via WebSocket signaling.
* **Vim Mode & Editor Settings:** Built-in modal to toggle Vim keybindings, editor themes (`vs-dark`, `vs-light`), font sizes, and tab spacing.
* **Integrated Git Diff Viewer:** In-browser modal displaying current code changes against base challenge templates.

---

### 2.2 Vector Whiteboarding & Visual System Design
* **Excalidraw Integration:** Full virtual whiteboard canvas toggleable directly inside the main Live Room without leaving the session.
* **Real-time Shape & Architecture Sync:** Candidates and interviewers can sketch distributed architectures, database schemas, and flowcharts side-by-side with code.

---

### 2.3 Multi-Participant Video Conferencing & Audio
* **LiveKit SFU WebRTC Engine:** High-performance Selective Forwarding Unit (SFU) delivering sub-150ms latency audio and video streams.
* **Dynamic Multi-Track Grid:** Automatically scales layout across 2 to 6+ participants with dedicated role tags (`Lead Interviewer`, `Candidate`, `Observer`).
* **In-Room Participant Controls:**
  * Microphone mute/unmute and camera toggle.
  * Host-level remote audio mute.
  * Browser screen-sharing support.
* **Resilient Dev / Offline Fallback:** Seamless local mock and browser media device integration for offline evaluators or sandbox demonstrations without active cloud credentials.

---

### 2.4 Anti-Cheat & Behavioral Telemetry Sentinel
* **Passive Non-Invasive Tracking:** Telemetry engine that monitors candidate keystroke patterns, cadence variations, and editor focus without intrusive spyware.
* **Instantaneous Paste Burst Detection:** Flags paste events exceeding configurable character thresholds (>250 chars) with exact timestamps and volume tracking.
* **Window Blur & Tab-Switch Auditing:** Tracks focus loss and external tab navigation events during active sessions.
* **Automated Risk Scoring:** Compiles telemetry events into a risk rating (`Clean`, `Suspicious`, `High Risk`) surfaced on the post-session evaluation report.

---

### 2.5 Code Plagiarism & Authenticity Engine
* **Token-Based Structural Analysis:** Normalizes code and scans via a 3-line chunk sliding window to detect copied code patterns despite renamed variables or modified whitespace.
* **Multi-Source Cross Matching:**
  * Standard LeetCode / HackerRank canonical solution database.
  * Historical candidate cohort submissions across organizations.
  * Proprietary question bank reference implementations.
* **Audit Breakdown:** Generates an overall similarity percentage, risk level (`Low`, `Moderate`, `High`), number of sources scanned, and side-by-side flagged code snippet comparisons.

---

### 2.6 Custom Grading Rubrics & AI Evaluation
* **Interviewer-Configured Rubrics:** Interviewers create custom assessment criteria with weighted point allocations (e.g., *Algorithmic Correctness: 40%*, *Time & Space Complexity: 30%*, *Code Cleanliness & Style: 20%*, *Communication: 10%*).
* **Preset Rubric Templates:** 1-click templates for DSA, Frontend SDE-2, and Backend Distributed Systems interviews.
* **AI Cognitive Grading (Gemini LLM):** Evaluates candidate submissions per individual criterion, producing weighted scores, constructive feedback, and complexity analysis ($O(N)$, $O(\log N)$).
* **Consensus Engine (CodEv IEEE BigData 2024):** Optional multi-run grading consensus to eliminate LLM grading variance and return median scores.
* **Interview Mode Safety Gate:** Enforces strict interview security by disabling AI hints and auto-complete during live exams while enabling Socratic guidance in practice mode.

---

### 2.7 Keystroke DVR Playback & Video Synchronization
* **Delta Keystroke Recording:** Compact delta event stream (~80 KB per 45-minute session) recorded during live coding.
* **Synchronized Dual Player:** Master timeline scrubber that plays back code edits character-by-character alongside recorded video/audio.
* **Variable Playback Controls:** Speeds ranging from 0.5x, 1x, 2x, to 5x with step-forward/backward capabilities.
* **Telemetry Anomaly Pins:** Flags and pins paste events and tab switches directly on the playback timeline for instant reviewer inspection.

---

### 2.8 Enterprise Organization & Team Management (`/org`)
* **Multi-Tenant Workspaces:** Organization creation and dashboard with team-scoped sandboxes and interview rosters.
* **Role-Based Access Control (RBAC):** Supports `Admin`, `Interviewer`, `Candidate`, and `Observer` roles with granular permission boundaries.
* **Team Invitations:** Invite interviewers via direct email dispatch or unique clipboard invite codes.
* **Proprietary Question Banks:** Scopes custom coding challenges and test cases specifically to the organization.

---

### 2.9 Scheduling, Notifications & Platform Security
* **Google Calendar Integration:** 1-click zero-dependency event URL generator injecting room links, candidate email, and scheduled times.
* **iCalendar Support:** Exports RFC 5545-compliant `.ics` files compatible with Outlook, Apple Calendar, and Google Calendar.
* **Multi-Provider Email Dispatcher:** Nodemailer / Resend engine handling:
  * Session Invitations
  * 15-Minute Pre-Interview Reminders
  * Post-Interview "AI Report Ready" Alerts
  * Organization Membership Invites
  * Safe Dev Fallback with structured terminal logging
* **Security & Authentication:**
  * Dual-Token JWT Auth (15-minute Access Token + 7-day Refresh Token).
  * Strict Zod request schema validation on all API endpoints.
  * Express IP Rate-Limiting on authentication and creation routes.
  * Cross-Origin Resource Sharing (CORS) restricted to trusted origins.
* **Exportable Candidate Reports:** Post-interview summary exportable to clean, formatted PDF documents for recruitment panels.

---

## 3. Technology Stack Reference

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend SPA** | React 19, Vite 8, Tailwind CSS, Zustand, Monaco Editor, Excalidraw, Lucide Icons, Recharts |
| **Real-time Comms** | Socket.io 4, Yjs (CRDT), y-monaco, y-websocket, LiveKit Client |
| **Backend API** | Node.js, Express 5, Mongoose (MongoDB), Zod, JSONWebTokens, Nodemailer |
| **Execution Sandbox** | Docker Sandboxed Environment / Judge0 REST protocol integration |
| **AI Assessment** | Google Gemini Generative AI SDK with intelligent heuristic fallback |
| **Testing** | Node.js Native Test Runner (`node --test`), Oxlint |

---

## 4. Phase Delivery Timeline

* ✅ **Phases 1–3:** Core Engine (Auth, Sockets, Yjs, LiveKit, Judge0 Sandbox)
* ✅ **Phases 4–5:** Editor Suite & Anti-Cheat (Vim, Linting, Behavioral Telemetry, Scoring)
* ✅ **Phases 6–7:** AI Assistance & Gate (Copilot Sidebar, Interview Mode Safety Gate)
* ✅ **Phase Extreme:** Whiteboard (Excalidraw), Keystroke Replay, Profiles, Question Bank
* ✅ **Phases A–B:** Analytics Dashboard, Theme Toggles, PDF Export, Settings
* ✅ **Phase C:** Plagiarism Detection Engine & Custom Weighted Rubrics
* ✅ **Phase D:** Multi-Participant Rooms & Synchronized Video DVR Playback
* ✅ **Phase E:** Organization Management, Google Calendar Sync & Email Notifications
* ✅ **UI Redesign:** Linear Obsidian Slate dark theme across landing and auth portals
