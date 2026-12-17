# rules.md — Project Conventions & AI Agent Boundaries

> Companion file required by `CodeMeet-AI-PHASES (2).md` Section 7.

---

## 1. Playbook & Sequencing
- Follow `CodeMeet-AI-PHASES (2).md` as the single source of truth for phases (`P0`–`P12`) and milestones (`M0`–`M14`).
- Never mark a feature or milestone `✅ Done` without observed execution evidence (test output, build output, or browser/API verification).
- Never claim unverified work in docs, reports, or presentation slides.

## 2. Tech Stack & Code Conventions
- **Server (`server/`):** CommonJS (`require`/`module.exports`), Express 5, Mongoose, Zod validation, `utils/response.js` (`successResponse` / `errorResponse`), Node native test runner (`node --test --test-concurrency=1`).
- **Client (`client/`):** ES Modules, React 19, Vite 8, `react-router-dom` v7, Zustand, Tailwind CSS, `oxlint` (`npm run lint`), `vite build` (`npm run build`).
- **Design System:** "Linear Obsidian Slate" dark theme (`#08090C`, `#0F1015`), Inter + JetBrains Mono (`DESIGN.md`). Use design tokens; avoid hard-coded hex values in new components.

## 3. Database & Testing Safety
- **Test DB Guard (`server/tests/testHelper.js`):** Tests MUST only connect to a database URI ending in `_test`. Never run tests against development or production data.
- **No Test Weakening:** Never delete, skip, or mock away failing assertions to make a suite pass.

## 4. AI Agent Boundaries (Mandatory)
- **Never** force-push, rewrite shared git history, or delete branches without explicit approval.
- **Never** print, log, or commit `.env` files, API keys, tokens, or secrets.
- **Never** permanently delete files — archive stale docs to `docs/_archive/` (after batch approval per Section 5F) or use `.agent-trash/` per workspace policy.
- **Never** touch protected owner files during docs cleanup: `DESIGN.md`, `REVIEW_SCORING_POINTS.md`, `buildprompt.md` (until M9 polish is done), abstract/title-options PDFs, `README.md`.
- **Stuck Rule:** After 3 failed attempts on one issue, stop, log what was tried, and report it as Blocked/Unresolved.
