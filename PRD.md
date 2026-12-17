# PRD.md — CodeMeet AI (Official College Title: CodeMate AI)

> Derived from `CodeMeet-AI-PHASES (2).md` Section 9.1 and verified against the current repository (`fix/batch-2`).
> Statuses reflect **verified** state: `Built (unverified in live browser)` vs `Hardened` vs `Not started`.

---

## 1. Summary & Problem
Technical interviews and coding assessments currently split live coding, video calling, anti-cheating telemetry, and rubric-based AI grading across separate tools. **CodeMeet AI** unifies a real-time multiplayer IDE (Monaco + Yjs), WebRTC video (LiveKit), sandboxed code execution, behavioral telemetry (paste-vs-typed detection, IKI cadence, tab switches), and explainable rubric-based AI grading in one platform.

## 2. Users & Roles
- **Interviewer:** Creates sessions, configures Strict Interview Mode and weighted rubrics, injects questions, monitors telemetry, reviews reports, overrides grades.
- **Candidate:** Joins invited rooms, writes/runs code, uses whiteboard/video, views sanitized feedback report (when shared).
- **Observer:** Read-only participant in live rooms and synced DVR playback (no code/chat/session mutation).
- **Org Admin / Owner:** Manages organization workspace (`/org`), team members, and invites.
- **Learner:** Uses non-strict practice/copilot features.

## 3. Non-Goals (MVP / Pre-Viva)
- Real AI voice interviewer (OpenAI Realtime) — deferred to **M13 (Phase 2)**.
- Spaced-repetition practice mode, ATS/HR integrations, scoped public API — deferred to **M14 (Phase 2)**.
- OAuth social login (Google, Microsoft, GitHub) — **not started**, pending scope decision after M8/M9.

## 4. Feature Inventory & Priorities

| ID | Feature | Priority | Code Status | Runtime Health (M8) |
|---|---|---|---|---|
| F-1 | Multiplayer code editor (Yjs + WebSockets + Monaco) | P0 | Built | 🟡 Unverified (needs live 2-browser check) |
| F-2 | WebRTC video calling (LiveKit) | P0 | Built + auth hardened (`GET /api/video/token`) | 🟡 Unverified (`getUserMedia` fallback pending M9) |
| F-3 | Code execution console (resizable terminal) | P0 | Local hardened `spawn` sandbox (`server/routes/execute.js`) | 🟡 Local only; isolated **Judge0** pending M9 |
| F-4 | Collaborative whiteboard (Excalidraw) | P1 | Built | 🟡 Unverified |
| F-5 | AI chat sidebar (copilot style) | P1 | Built + session mode check (`POST /api/ai/chat`) | 🟡 Unverified |
| F-6 | Inline AI code-review suggestions in Monaco | P1 | Built + session mode check (`POST /api/ai/review`) | 🟡 Unverified |
| F-7 | AI voice interviewer (OpenAI Realtime) | P2 | Deferred (Phase 2 / M13) | ⬜ Not started |
| F-8 | Automated LLM grading on session end + weighted rubrics | P0 | Built (`aiService.js`, `consensusGrader.js`) | 🟡 Prompt-injection hardening pending M10 |
| F-9 | Behavioral telemetry: IKI typing cadence, tab switches, paste bursts | P0 | Built (`telemetryAnalyzer.js`, `routes/telemetry.js`) | 🟡 Unverified |
| F-10 | Strict Interview Mode (server-side 403 on `/api/ai/*`, UI hides Copilot) | P0 | Built + `checkAiAvailability` enforced | 🟡 Bypass tests pending M10 |
| F-11 | Git integration (diff modal) | P1 | Built + restricted to dev admin (`GET /api/git/diff`) | 🟡 Unverified |
| F-12 | Zod validation + rate limiting on auth/API/execute/AI | P0 | Built | 🟡 Unverified (DB offline) |
| F-13 | Socket.io JWT authentication + server-side role resolution | P0 | Hardened (`sockets/socketHandler.js`) | 🟡 Unverified |
| F-14 | State management (Zustand) + toasts (`react-hot-toast`) | P1 | Built | 🟡 Unverified |
| F-15 | Plagiarism detector (n-gram / similarity) | P1 | Built (`utils/plagiarism.js`) | 🟡 Unverified |
| F-16 | Observer role + synced keystroke/video DVR playback | P1 | Built (`PlaybackPage.jsx`) | 🟡 Server-side observer enforcement tests pending M10 |
| F-17 | Org workspaces (`/org`), team management | P1 | Built (`routes/organizations.js`, `OrgPage.jsx`) | 🟡 Unverified |
| F-18 | Google Calendar + `.ics` & email dispatchers | P1 | Built (`calendarService.js`, `utils/email.js` Resend/dev-log) | 🟡 Unverified (no SMTP/Resend key set) |
| F-19 | Reports + PDF export, search/filter, theme toggle, Settings, Notifications, Question Editor, Analytics, 404 | P1 | Built + candidate report sanitization | 🟡 Unverified |

## 5. Non-Functional Requirements
- **Security:** Server-side ownership and role checks on all HTTP, Socket.io, Yjs, and LiveKit endpoints; no client-trusted roles; strict JWT secrets (>=32 chars); isolated code execution.
- **Reliability:** Graceful handling of missing camera/mic permissions (`getUserMedia` fallback), offline/reconnect states, and bounded execution timeouts/output (512KB max, max 4 concurrent runs).
- **Success Criteria (Viva / M11):** Clean-machine run of `Signup -> Onboarding -> Create Session -> Live Room (code, video, whiteboard, run) -> Session End -> AI Report & PDF -> DVR Playback -> Org/Observer` passes end-to-end with `TEST_REPORT.md` recorded.
