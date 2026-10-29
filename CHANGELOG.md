# Changelog

## Phase E - Organization Team Management, Google Calendar & Email Notifications

### Added
- `server/models/Organization.js`:
  - Extended schema with unique `inviteCode`, member statuses (`pending`, `active`), roles (`admin`, `interviewer`, `candidate`, `viewer`), and joining timestamps.
- `server/models/Session.js` & `server/models/Question.js`:
  - Added `organization` foreign key indexing for team-scoped assessment sandboxes and proprietary question banks.
  - Added `candidateEmail`, `gcalLink`, and `gcalEventId` fields to session persistence.
- `server/services/orgService.js` & `server/routes/organizations.js`:
  - Built comprehensive REST endpoints (`/api/organizations`) with Zod schema validation, IP rate-limiting, and dual-token auth protection.
  - Features: org creation, user workspace listing, email invitation with automated dispatch, member role alteration, member removal, and org-scoped resource retrieval.
- `server/services/calendarService.js`:
  - Implemented zero-dependency Google Calendar event link generator with room link injection and RFC 5545 standard iCalendar (`.ics`) generation.
- `server/utils/email.js`:
  - Built enterprise email notification utility supporting SMTP / Resend provider environments with rich dev fallback console logging.
  - Added dedicated dispatch helpers for: Session Invitations, Pre-Interview Reminders (15m), AI Assessment Report Ready notifications, and Organization Member Invitations.
- `server/tests/phaseE.test.js`:
  - Added automated test suite covering Google Calendar URL creation, iCalendar compliance, and email dispatchers.
- `client/src/pages/OrgPage.jsx`:
  - Upgraded team management portal with organization creation modal, dynamic member roster, role change dropdowns, email invitation form, invite code clipboard copying, and scoped tabs for team sessions and proprietary question banks.
- `client/src/pages/DashboardPage.jsx`:
  - Added "Team & Org" navigation tab to the main application navigation header.
- `client/src/App.jsx`:
  - Added `/org` base route alongside `/org/:id`.

---

## Phase D - Multi-Participant Rooms & Synced Video DVR Playback

### Added
- `server/server.js`:
  - Added multi-participant permission management over Socket.io (`update-participant-permission`), supporting dynamic roles (`interviewer`, `candidate`, `observer`), edit permission locks, and broadcast updates to room participants.
- `server/routes/video.js`:
  - Upgraded LiveKit token endpoint to support role-based grants (`canPublish: false` for observers, full publisher grants for interviewers/candidates) with resilient mock token fallback.
- `client/src/store/useRoomStore.js`:
  - Expanded room store to support `currentRole`, `canEdit`, dynamic participant lists, and actions (`setCurrentRole`, `setCanEdit`, `updateParticipant`).
- `client/src/components/LiveRoom/VideoConference.jsx`:
  - Built responsive multi-track video grid supporting 2 to 6+ simultaneous video feeds with role badges (Lead Interviewer, Candidate, Observer), mute badges, and per-participant permission toggles.
- `client/src/components/LiveRoom/CodeEditor.jsx`:
  - Added observer/view-only mode with visual banner overlay and Monaco editor `readOnly` lock when user role is Observer or permissions are revoked.
- `client/src/pages/LiveRoomPage.jsx`:
  - Connected live permission synchronization, role perspective switcher, and dynamic participant addition.
- `client/src/pages/PlaybackPage.jsx`:
  - Built dual keystroke DVR and video player synchronized to a single master timeline scrubber.
  - Added variable playback speeds (0.5x, 1x, 2x, 5x), rewind controls, telemetry anomaly pins on the timeline, and timestamped event log sidebar.

---

## Phase C - Plagiarism Detection & Custom Grading Rubrics

### Added
- `server/utils/plagiarism.js`:
  - Upgraded plagiarism detection engine with cross-database scanning against Question Bank model solutions, past candidate cohort submissions, and canonical reference libraries.
  - Implemented token-based structural comparison with 3-line chunk windowing to detect and pinpoint line numbers of matching code blocks.
  - Returns overall similarity score, risk level (`low`, `moderate`, `high`), sources scanned count, and detailed flagged sections with matched snippets.
- `server/models/Report.js`:
  - Extended schema to persist `plagiarism` audit payload (overall similarity, risk level, sources count, flagged sections) and `rubricBreakdown` array.
- `server/services/aiService.js`:
  - Enhanced `evaluateSessionSubmission` to accept interviewer-defined custom rubrics (`criteria` and `weight`).
  - Instructs Gemini LLM (and intelligent heuristic fallback) to grade candidate code per rubric criterion with individualized feedback and weighted score calculations.
- `server/services/reportService.js`:
  - Connected `generateSessionReport` and `getReportBySessionId` with automatic plagiarism scanning and rubric breakdown generation.
  - Added on-the-fly enrichment for historical and legacy report records.
- `server/tests/plagiarism.test.js`:
  - Added unit test suite verifying empty code handling, canonical solution detection, novel code rating, and backward compatibility.
- `client/src/pages/ReportPage.jsx`:
  - Integrated Plagiarism & Code Authenticity Audit card with risk level meter, source count badge, flagged block line ranges, and snippet comparisons.
  - Added Custom Rubric Breakdown card with per-criterion weight badges, individual score bars, weighted points, and evaluator commentary.
- `client/src/pages/CreateSessionPage.jsx`:
  - Added interactive custom rubric creator supporting preset templates (DSA, Frontend SDE-2, Backend, Custom), dynamic criterion addition/removal, real-time 100% weight validation, and question bank challenge attachment.

---

## Phase 1 - Demo-breaking bugs

### Changed
- `client/src/App.jsx`:
  - Added routes: `<Route path="/room/:id" element={<LiveRoomPage />} />`, `<Route path="/room/:id/lobby" element={<LiveRoomPage />} />`, and `<Route path="/room/:id/report" element={<ReportPage />} />` while preserving existing `/room/demo` routes.
- `client/src/pages/LiveRoomPage.jsx`:
  - Extracted dynamic `id` from `useParams()` (`sessionId = id || 'demo'`).
  - Replaced hardcoded session ID `'204'` in room title banner, behavior telemetry tracker, code editor room prop, and report generation request.
  - Added real-time Socket.io connection with room join (`socket.emit('join-room', { roomId: sessionId, user })`) and connection status synchronization with Zustand store.
- `client/src/pages/ReportPage.jsx`:
  - Updated session ID resolution from route params (`id || sessionId || '204'`) so reports load correctly for real session IDs.
- `client/src/components/LiveRoom/CodeEditor.jsx`:
  - Added dynamic `roomId` prop to replace hardcoded `'codemeet-room-204'` room name.
- `client/src/pages/DashboardPage.jsx`:
  - Fixed "Copy Link" button to use `window.location.origin` dynamically instead of hardcoded port `:3000`, with toast notification.
- `server/package.json`:
  - Added `"start": "node server.js"` and `"dev": "nodemon server.js"` scripts.
- `server/server.js`:
  - Replaced CORS `origin: '*'` with `CLIENT_URL` env variable (default `http://localhost:5173`) for both Express CORS middleware and Socket.io server.
  - Made MongoDB connection URI use `process.env.MONGO_URI`.
  - Added graceful guest fallback in Socket.io JWT authentication to prevent unhandled disconnects for public/guest links.
- `server/.env`:
  - Added `CLIENT_URL=http://localhost:5173`.
- `server/.env.example`:
  - Created `.env.example` with placeholder secrets and configuration keys.
- `client/.env.example`:
  - Created `.env.example` with `VITE_API_URL=http://localhost:5000/api`.
