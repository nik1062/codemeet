# CodeMeet AI — Implemented Features & System Capabilities

> **Last Verified:** 2026-12-18  
> **Stack:** React 19 + Vite + Tailwind CSS + Framer Motion | Node.js + Express 5 + Socket.IO + Yjs | Firebase Auth & Cloud Firestore (`codemeet-ai-85a74`)

---

## 1. Authentication & Security
- **Dual-Token JWT Auth (`POST /api/auth/login`, `/register`, `/refresh`):** Access + refresh token rotation with strict `>= 32`-character secret enforcement (`server/server.js`) and `express-rate-limit` on auth and AI routes.
- **Firebase OAuth (`POST /api/auth/firebase-session`):** Google and GitHub OAuth sign-in via Firebase Client SDK (`client/src/components/Auth/OAuthButtons.jsx`) verified server-side with `firebase-admin`.
- **Role-Based Access Control:** `candidate`, `interviewer`, `observer`, and `admin` roles with server-side session membership checks and admin invite gating.

## 2. Live Collaborative Studio (`LiveRoomPage.jsx`)
- **Multiplayer Code Editor (`CodeEditor.jsx`):** Monaco Editor synced over Yjs CRDT (`y-websocket`) with Vim mode toggle, theme/font settings modal (`EditorSettingsModal.jsx`), and observer read-only lock.
- **Real Subprocess Code Sandbox (`POST /api/execute`):** `SANDBOX_MODE=real` executing **Python**, **JavaScript (Node)**, and **C++** in isolated temporary directories with stripped environment variables, 4s timeout, 512KB output limit, and a concurrency queue (max 4 concurrent runs).
- **LeetCode-Style Test Suite Runner (`ConsolePanel.jsx`):** Run individual code (`Run Code`) or execute visible question test cases (`Run Tests`) with per-case `PASS`/`FAIL` badges, expected vs. actual output, and execution timing.
- **System Design Whiteboard:** Embedded Excalidraw canvas synchronized in real time over Socket.IO (`whiteboard:update`).
- **WebRTC Video Conferencing (`VideoConference.jsx`):** LiveKit room tokens minted server-side (`GET /api/video/token`) with `getUserMedia` camera/mic fallback.
- **Git Diff Inspector:** View code changes against starter templates (`GET /api/git/diff` for dev admin, with local buffer diff fallback).

## 3. Practice Mode & Interactive Visual Guide
- **Strict Interview vs. Practice Mode (`Room Mode`):**
  - **Strict Interview Mode (`sessionMode === 'Interview'`):** Hides AI Copilot and Visual Guide in the UI and enforces `403 Forbidden` server-side on `POST /api/ai/chat`.
  - **Practice & Learning Mode (`sessionMode === 'Practice'`):** Unlocks AI Copilot (`AIChatSidebar.jsx`), "Explain This Error" inline helper, and the interactive **Visual Guide** tab.
- **Interactive Visual Guide (`PracticeVisualGuide.jsx`):**
  - Pattern-aware problem intuition & complexity badges (`Hash Map`, `LRU Cache / DLL`, `Sliding Window`, `Binary Search`, `Linked List`, `Dynamic Programming`, plus dynamic fallback for any custom question).
  - Step-by-step dry run visualizer with **Auto-Play / Pause**, **Reset**, **Prev / Next**, cell highlights, and live state inspection.
  - `recharts` complexity growth chart comparing Brute Force vs. Optimal Big-O operations, plus an Edge Cases checklist.

## 4. Zero-Paste Cognitive Telemetry & Anti-Cheating (`telemetryAnalyzer.js`)
- **Passive Keystroke & Behavior Capture (`behaviorTracker.js`, `behaviorTrackerV2.js`):** Captures inter-key intervals (IKI), typing bursts, line-boundary pauses, backspace ratio, cursor line jumps (`linearityIndex`), paste size, and tab/focus loss.
- **ML Cognitive Classifier (`server/ml/cognitiveClassifier.js`):** 7-feature Logistic Regression model classifying sessions as `Human Organic`, `Copy-Paste`, or `Slow-Typed AI` (zero-paste transcription detection).
- **Advisory Explainability:** Every risk flag includes exact numeric evidence and the mandatory `"Advisory only, final decision is human."` disclaimer.

## 5. Prompt-Injection Hardened AI Grading & Plagiarism
- **Delimiter Isolation & Score Clamping (`server/services/aiService.js`):** Wraps candidate code in `<CANDIDATE_SUBMISSION_DATA>` tags (escaping closing tags) and clamps rubric scores server-side.
- **K=3 Consensus Grading (`server/services/consensusGrader.js`):** Multi-pass median consensus grading option to reduce single-LLM scoring variance.
- **N-Gram Plagiarism Check (`server/utils/plagiarism.js`):** Tokenized Jaccard similarity check against known reference solutions.

## 6. Assessment, Reports, Playback & Organizations
- **Custom Weighted Rubrics & Templates (`CreateSessionPage.jsx`):** Role presets (`Data Structures & Algorithms`, `Frontend SDE-2`, `Backend Engineer`, `Custom`), Room Mode toggle, question attachment, and `.ics` / Google Calendar event link generation.
- **Question Bank & Editor (`QuestionsPage.jsx`, `QuestionEditorPage.jsx`):** Browse, create, push questions live into active rooms via Socket.IO, or launch directly into Practice Studio (`/room/demo?questionId=...&mode=Practice`).
- **Role-Sanitized Reports & PDF Export (`ReportPage.jsx`):** Full telemetry/integrity audit for interviewers; sanitized feedback-only view for candidates (`GET /api/reports/:sessionId`), plus print/PDF export.
- **DVR Keystroke Playback (`PlaybackPage.jsx`):** Timeline scrubbing of recorded session events.
- **Analytics, Organizations, Notifications & Settings:** Cohort analytics with **ε-Differential Privacy Laplace Mode** (`GET /api/org/:orgId/analytics/dp`, per-org budget ledger), **Question Health & Retirement Pipeline** (`GET /api/questions/health`, `PATCH /api/questions/:id/retire`), organization workspaces & member roles (`OrgPage.jsx`), notifications (`NotificationsPage.jsx`), public skill profile radar (`ProfilePage.jsx`), and account settings (`SettingsPage.jsx`).
- **Differentiated Candidate & Interviewer Workflows:**
  - **Cognitive Load & Thinking Cost Timeline (`CognitiveTimelinePage.jsx`):** Per-line mental effort heat-map & session curve derived from keystroke variance, pauses, and backspaces.
  - **Mistake Signature Library & Drills (`AntiPatternsPage.jsx`):** Recurring failure-mode gallery with 1-click Practice Studio drill launch.
  - **Structured Interviewer Probe Stamps (`LiveRoomPage.jsx` + `ProbeTimelinePage.jsx`):** Stamp clarifying probes with timestamp + code snapshot (`POST /api/sessions/:id/probes`) and review them chronologically.

---

## Pending / Phase-2 Scope
- **Automated Firestore Integration Suite (`npm test`):** Requires Firebase Local Emulator (`JDK 21+`); standalone unit tests (`27/27`) run without emulator.
- **Real AI Voice Interviewer:** Deferred to Phase 2 (M13).
- **Production Deployment & Isolated Judge0 Container:** Tracked for M12 (local `SANDBOX_MODE=real` is active for development/viva).
