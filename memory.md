# memory.md — CodeMeet AI Working Memory & Decision Log

## Currently working on
- **Milestone:** M8 Live Verification on `feat/firebase-migration` (Firebase `codemeet-ai-85a74` live & seeded)
- **Universal Phase:** P8 / P9
- **Git Branch:** `feat/firebase-migration` (branched from `fix/batch-2`)
- **Active Blocker:**
  - Automated `firebase emulators:exec` test suite requires **JDK 21+** (currently JDK 11 and JDK 17 are installed).
  - Playwright browser automation requires the Playwright Chrome extension; manual browser testing is live at `http://localhost:5173`.

## Decision log
- **2026-12-16:** Adopted `CodeMeet-AI-PHASES (2).md` as the project's universal build playbook and milestone tracker (M0–M14).
- **2026-12-16:** Reconciled historical Oct–Dec 2026 notes against the repo: Phases C/D/E (plagiarism, rubrics, orgs, calendar, email) are already implemented in code (pending M8 verification); OAuth (Google/Microsoft/GitHub) and external Judge0 are NOT implemented yet.
- **2026-12-16:** Created M7 companion files (`PRD.md`, `SECURITY.md`, `rules.md`, `memory.md`) and initial `HEALTH_REPORT.md`.
- **2026-12-16:** User approved Option B (Firebase Auth + Firestore + OAuth for Google, GitHub, Microsoft) and `firebase-admin` installation. Branched `feat/firebase-migration` from `fix/batch-2`, installed `firebase-admin` + `firebase`, migrated all 7 models, middleware, routes, sockets, and added `POST /api/auth/firebase-session` + client `OAuthButtons.jsx`.

## Session log
- **2026-12-16:** Completed M7 docs (`PRD.md`, `SECURITY.md`, `rules.md`, `memory.md`), M8 initial `HEALTH_REPORT.md`, and the code migration to Firebase Firestore + Firebase Auth + Google/GitHub/Microsoft OAuth on `feat/firebase-migration`. Client `oxlint` (0 errors) and `vite build` (4.19s) pass; all server modules load cleanly (`ALL_SERVER_MODULES_OK`). DB integration tests blocked until JDK 21+ (for Emulator) or a live `*-test` Firebase project + `serviceAccountKey.json` is provided.
- **2026-12-17:** Enabled `SANDBOX_MODE=real`, verified live Firestore endpoints, rebuilt Landing Page (OneSuite style) and Dashboard (real data + integrity suite), fixed `LiveRoom.css` question-panel scroll (`min-height: 0`), hardened `aiService.js` against LLM grading prompt injection (`aiSecurity.test.js` 2/2 pass), and updated Phase/Milestone tables in `CodeMeet-AI-PHASES (2).md`. Current milestone: **M10 (Security Hardening)** + **M8/M11 browser QA**.
- **2026-12-18:**
  - **Benchmark & Telemetry Hardening:** Fixed `server/tests/testHelper.js` URI guard and `server/utils/telemetryAnalyzer.js` (`backspaceRatio < 0.06` guard on `SIGNAL_ML_SLOW_AI`); verified `scripts/check_doc_numbers.py` (`DOC_NUMBER_CHECK_OK`).
  - **Practice Mode & LiveRoom Fixes:** Upgraded `client/src/components/LiveRoom/PracticeVisualGuide.jsx` to support all problem patterns dynamically with auto-play stepper, Big-O chart, and edge-case checklist. Fixed `LiveRoomPage.jsx` (`questionId` string/number match, `passed: true` in `handleRunCode` test results), `ConsolePanel.jsx` tab auto-switching, and added Room Mode toggle (`Interview` vs `Practice`) in `CreateSessionPage.jsx`. Cleaned client `oxlint` warnings from 27 down to 3 (0 errors).
  - **Docs Cleanup:** Soft-deleted stale root `.md` files and `docs/_archive` to `.agent-trash/2026-12-18_15-10_md-cleanup/` (logged in `.agent-backup/MANIFEST.md`); created fresh `FEATURES.md` and `PAGES.md`.
  - **Cross-Component Differentiation Features Built & Verified:**
    1. **Org ε-Differential Privacy Analytics:** `server/privacy/differentialPrivacy.js`, `server/services/cohortAnalyticsDP.js`, `server/routes/analyticsDP.js`, `server/tests/differentialPrivacy.test.js`, wired into `AnalyticsDashboardPage.jsx`.
    2. **Candidate Cognitive Load & Anti-Patterns:** `client/src/pages/CognitiveTimelinePage.jsx` (`/practice/cognitive-timeline/:sessionId`) and `client/src/pages/AntiPatternsPage.jsx` (`/practice/anti-patterns`).
    3. **Interviewer Probe Stamps & Timeline:** `GET/POST /api/sessions/:id/probes` in `server/routes/sessions.js`, **Stamp Probe** button in `LiveRoomPage.jsx`, and `client/src/pages/ProbeTimelinePage.jsx` (`/interviewer/probe-timeline/:sessionId`).
    4. **Org Question Health & Retirement:** `GET /api/questions/health` & `PATCH /api/questions/:id/retire` in `server/routes/questions.js`, and `client/src/pages/QuestionHealthPage.jsx` (`/org/question-health`).
  - **Latest Verification:** `32/32` standalone server unit tests pass across 8 suites (`0` failed); `client` `oxlint` `0` errors (`3` warnings); `vite build` clean (`exit 0` in `7.44s`).
  - **Next Tonight:** Restart backend server (`server/server.js`) so live port `5000` serves the new DP/Probe/Health routes, then run live browser E2E click-through at `http://localhost:5173`, commit on `feat/firebase-migration`, and tag `v1.0-rev1` once QA is done.
