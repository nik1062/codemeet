# CodeMeet AI - Expansion Plan

## Completed Phases
✅ **Phase 1-3:** Core Engine (Auth, Sockets, Yjs, LiveKit, Judge0 Mock)
✅ **Phase 4-5:** Editor Suite & AI Tracking (Vim, Linting, Anti-Cheat, Scoring)
✅ **Phase 6-7:** AI Assistance & Mode Logic (Copilot Sidebar, Interview Mode Gate)
✅ **Phase Extreme:** Whiteboard, Replay Engine, Profiles, Question Bank
✅ **Phase A:** Quick Wins (404 Page, Export PDF, Dashboard Filters, Theme Toggle)
✅ **Phase B:** New Pages (Settings, Notifications, Question Editor, Analytics Dashboard)

---

## Upcoming Phases (To Be Built)

### PHASE C — INTELLIGENCE & TRUST FEATURES
1. **Lightweight Plagiarism Detection:** 
   - When a session ends, compare the candidate's submitted code against a reference set (common LeetCode solutions) to compute a similarity score.
   - Add this score to `ReportPage.jsx` as an approximate similarity indicator.
2. **Custom Grading Rubrics:** 
   - Let interviewers define scoring criteria (correctness, code quality, communication) with weights in `CreateSessionPage.jsx`.
   - Store this rubric and use it to structure the AI grading output on `ReportPage.jsx`.

### PHASE D — COLLABORATION UPGRADES
3. **Multi-Participant Rooms:** 
   - Extend `LiveRoomPage.jsx` to support >2 people.
   - Update Yjs logic, video widget (grid UI), and session status bar to show all participants/roles.
4. **Video DVR Sync:** 
   - Extend the `PlaybackPage.jsx` (keystroke replay) to store and synchronize the session's video/audio recording so scrubbing the timeline shows both code and video simultaneously.

### PHASE E — BUSINESS / OPS LAYER
5. **Organization Management (`/org/:id`):** 
   - Build a team management page listing interviewers, invite by email, and role assignments (admin/interviewer).
   - Backend: Organizations model and membership endpoints.
6. **Google Calendar Integration:** 
   - In `CreateSessionPage.jsx`, add an option to create a matching Google Calendar event with a join link.
7. **Email Notifications:** 
   - Integrate Nodemailer/Resend for session confirmations, pre-session reminders, and "report ready" alerts.
