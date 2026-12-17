# SECURITY.md — CodeMeet AI Threat Model & Security Controls

> Seeded from `CodeMeet-AI-PHASES (2).md` Section 5B & 9.2. Keep updated whenever an endpoint, socket event, or resource is added or modified.

---

## 1. Core Principle
**The client is untrusted.** User IDs, roles, organization memberships, room permissions, and `Interview` vs `Practice` mode flags must always be derived on the server from the verified JWT and database records — never from request bodies, query strings, or socket payloads.

## 2. Authentication & Session Design
- **Access & Refresh Tokens:** JWT-based auth (`server/routes/auth.js`, `server/middleware/authMiddleware.js`).
- **Startup Secret Guard (`server/server.js`):** Server refuses to boot if `JWT_SECRET` or `JWT_REFRESH_SECRET` is missing or shorter than 32 characters.
- **Socket.io Auth (`server/sockets/socketHandler.js`):** Handshake verified via JWT in `io.use`; participant role resolved server-side from session membership.
- **Password Reset:** `ForgotPasswordPage` / `ResetPasswordPage` + token validation on server.

## 3. Rate Limiting
- `/api/auth`: `100` requests / 15 min per IP (`server/server.js`).
- `/api/ai`: `20` requests / 1 min per IP (`server/server.js`).
- `/api/execute`: `30` requests / 1 min per user/IP + max `4` concurrent runs (`server/routes/execute.js`).

## 4. Resource Ownership & Role Matrix

| Resource | Who May Read | Who May Change | Server-Side Enforcement |
|---|---|---|---|
| Session / Room (`/room/:id`) | Interviewer, invited candidate, assigned observers | Interviewer (settings); candidate (own code); observer: **never** | `protect` middleware + session membership check |
| Yjs Document (live code) | Session participants | Candidate / Interviewer; observer read-only | **Pending M10:** verify Yjs WebSocket JWT + membership + observer write block |
| LiveKit Video Token (`GET /api/video/token`) | Authenticated session participants | N/A | `protect` + server-side role derivation (`fix/batch-1`) |
| Report (`GET /api/reports/:sessionId`) | Interviewer, org admin; candidate (sanitized view only) | Interviewer (notes/override) | `protect` + 403 for non-members + candidate field sanitization (`fix/batch-1`) |
| Playback (`/playback/:id`) & Telemetry | Interviewer, observers, org admins | Immutable | **Pending M10:** Two-Account IDOR verification |
| Questions (`/api/questions`) | Public questions: authenticated users; private/org: owner/org | Owner / Org Admin | `owner_id` / `org_id` scoped queries |
| AI Routes (`/api/ai/chat`, `/api/ai/review`) | Authenticated participants when `session.mode !== 'Interview'` | N/A | `protect` + `checkAiAvailability` (returns 403 in `Interview` mode) |
| Git Diff (`GET /api/git/diff`) | Dev Admin only | N/A | Restricted in `fix/batch-1` |
| Code Execution (`POST /api/execute`) | Authenticated users | N/A | `protect` + Zod (`64KB` code, `16KB` stdin) + stripped env + temp dir + 512KB output cap. **M9:** migrate to isolated Judge0 |
| Org Workspace (`/api/organizations`) | Org members | Owner / Admin | `org_id` scoping + admin invite gating (`1a89918`) |

## 5. Open Security Hardening Items (Queued for M9 / M10)
1. **Isolated Code Execution (M9):** Move `POST /api/execute` off the API host to an isolated Judge0 instance (no outbound network, strict CPU/RAM/process limits).
2. **Yjs WebSocket Auth & Observer Write Rejection (M10):** Enforce JWT + room membership + read-only observer on Yjs sync server.
3. **LLM Grading Prompt-Injection Defence (M10):** Delimit candidate code as untrusted data, validate structured output schema, clamp score bounds.
4. **Full Section 9.3 Security Test Suite (M10):** Automated Two-Account IDOR tests across `room`, `report`, `playback`, `questions`, `org`, `profile`; Strict Mode bypass tests; expired/forged token tests; XSS sanitization checks; `npm audit`.
