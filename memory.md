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
