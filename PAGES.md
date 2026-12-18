# CodeMeet AI — Frontend Pages & Routes Reference

> **Source of Truth:** [App.jsx](file:///C:/Users/nikun/OneDrive/Desktop/final%20year%20project/client/src/App.jsx)  
> **Last Verified:** 2026-12-18

---

## Public & Auth Routes

| Route | Component | Access | Purpose |
|---|---|---|---|
| `/` | `LandingPage.jsx` | Public | Product overview, animated Bento showcase, testimonials, FAQ, and CTA to login/demo |
| `/login` | `LoginPage.jsx` | Public | Email/password login + Google & GitHub OAuth buttons |
| `/signup` | `SignupPage.jsx` | Public | Account registration + Google & GitHub OAuth |
| `/forgot-password` | `ForgotPasswordPage.jsx` | Public | Password reset request flow |
| `/reset-password` | `ResetPasswordPage.jsx` | Public | Token-based password reset form |
| `*` | `NotFoundPage.jsx` | Public | 404 fallback page |

## Protected Workspace Routes (`<ProtectedRoute>`)

| Route | Component | Purpose |
|---|---|---|
| `/onboarding` | `OnboardingPage.jsx` | Post-signup role selection (`interviewer` / `candidate`) and workspace setup |
| `/dashboard` | `DashboardPage.jsx` | Main hub: upcoming/completed sessions, quick launch, role stats, search/filter |
| `/sessions` | `SessionsPage.jsx` | Full list of interview and practice sessions with status and join/report links |
| `/sessions/create` | `CreateSessionPage.jsx` | Create session with rubric presets (100% weight validation), Room Mode (`Interview` / `Practice`), question attachment, and calendar sync |
| `/questions` | `QuestionsPage.jsx` | Question Bank: filter/browse problems, **Solve in Practice IDE**, or push live to an active room |
| `/questions/create` | `QuestionEditorPage.jsx` | Create custom DSA/coding problems with starter code and sample/hidden test cases |
| `/analytics` | `AnalyticsDashboardPage.jsx` | Cohort analytics: session metrics, integrity/plagiarism trends, and score distributions |
| `/org` & `/org/:id` | `OrgPage.jsx` | Organization workspace: create org, invite members, manage roles, view org sessions & questions |
| `/org/question-health` | `QuestionHealthPage.jsx` | Question Health Score & retirement pipeline (age, test coverage, difficulty balance) |
| `/practice/cognitive-timeline/:sessionId` | `CognitiveTimelinePage.jsx` | Per-line Cognitive Load ("Thinking Cost") heat-map & session effort curve |
| `/practice/anti-patterns` | `AntiPatternsPage.jsx` | Mistake Signature Library with 1-click Practice Studio micro-drill launch |
| `/interviewer/probe-timeline/:sessionId` | `ProbeTimelinePage.jsx` | Structured interviewer probe stamps linked to timestamps & code snapshots |
| `/profile/:username` | `ProfilePage.jsx` | Candidate/developer profile with `recharts` skill radar and session history |
| `/notifications` | `NotificationsPage.jsx` | In-app notifications list with mark-as-read |
| `/settings` | `SettingsPage.jsx` | User preferences and account settings |

## Live Studio, Reports & Playback Routes

| Route | Component | Access | Purpose |
|---|---|---|---|
| `/room/demo` & `/room/demo/lobby` | `LiveRoomPage.jsx` | Public Demo | Zero-backend demo studio (supports `?questionId=...&mode=Practice`) |
| `/room/:id` & `/room/:id/lobby` | `LiveRoomPage.jsx` | Protected | Live collaborative room: Monaco + Yjs, Excalidraw whiteboard, LiveKit video, real sandbox `Run Code` & `Run Tests`, AI Copilot & Visual Guide (Practice Mode only) |
| `/room/demo/report` & `/room/:id/report` | `ReportPage.jsx` | Demo / Protected | Post-session evaluation report with rubric scores, plagiarism/telemetry audit (interviewer-only), and PDF export |
| `/playback/demo` & `/playback/:id` | `PlaybackPage.jsx` | Demo / Protected | DVR keystroke & session timeline playback |
