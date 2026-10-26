# CodeMeet AI — Repository & Project Structure
> **Document Purpose:** Complete codebase breakdown, directory topology, component hierarchy, and data-flow routing for the 0th Review panel.

---

## 1. High-Level Repository Tree

```text
final-year-project/
├── client/                          # Frontend Single Page Application (React 18 + Vite)
│   ├── public/                      # Static public assets, favicons, logos
│   ├── src/
│   │   ├── api/                     # Modular Axios API service layer & interceptors
│   │   │   ├── client.js            # Base Axios instance with automatic JWT token refresh
│   │   │   ├── auth.js              # Authentication endpoints (login, register, refresh)
│   │   │   ├── sessions.js          # Interview session CRUD and room scheduling
│   │   │   ├── reports.js           # AI report retrieval and PDF generation
│   │   │   └── ai.js                # AI copilot, hint generator, and rubric analysis
│   │   ├── components/
│   │   │   └── LiveRoom/            # Modular subsystems of the live interview room
│   │   │       ├── AIChatSidebar.jsx      # Copilot chat, hint engine, and interview mode gate
│   │   │       ├── CodeEditor.jsx         # Monaco Editor + Yjs CRDT + Excalidraw whiteboard toggle
│   │   │       ├── ConsolePanel.jsx       # Standard output, error console, and test case runner
│   │   │       ├── EditorSettingsModal.jsx # Vim/Emacs keybindings, themes, font sizing
│   │   │       └── VideoConference.jsx    # LiveKit WebRTC video grid and audio indicator
│   │   ├── pages/                   # Top-level view routes
│   │   │   ├── LandingPage.jsx      # Product showcase, hero section, interactive demo entry
│   │   │   ├── LoginPage.jsx        # User login with dual-token JWT storage
│   │   │   ├── SignupPage.jsx       # Candidate & interviewer onboarding registration
│   │   │   ├── DashboardPage.jsx    # Session management hub, filters, and quick room creation
│   │   │   ├── CreateSessionPage.jsx# Setup room, pick questions, define rubrics, Google Calendar
│   │   │   ├── LiveRoomPage.jsx     # Master interview room orchestrator (Editor + Video + Telemetry)
│   │   │   ├── PlaybackPage.jsx     # Keystroke DVR time-travel scrubber and audit player
│   │   │   ├── ReportPage.jsx       # Multi-criteria scorecard, Recharts radar charts, PDF export
│   │   │   ├── QuestionsPage.jsx    # Algorithmic & system design problem repository
│   │   │   ├── QuestionEditorPage.jsx # Custom question authoring with starter code & test cases
│   │   │   ├── ProfilePage.jsx      # Candidate verified public portfolio with skill radar
│   │   │   ├── OrgPage.jsx          # Enterprise team management, interviewer invites, roles
│   │   │   ├── AnalyticsDashboardPage.jsx # Organizational hiring trends, pass/fail metrics
│   │   │   ├── NotificationsPage.jsx# System and interview invitation alerts
│   │   │   ├── SettingsPage.jsx     # User preferences, light/dark theme toggle
│   │   │   ├── OnboardingPage.jsx   # Role selection and audio/video peripheral tester
│   │   │   └── NotFoundPage.jsx     # Custom 404 fallback page
│   │   ├── store/                   # Global client state management
│   │   │   └── useStore.js          # Zustand store for user auth, active room, and telemetry
│   │   ├── App.jsx                  # Master client router and theme initializer
│   │   ├── main.jsx                 # React root renderer
│   │   └── index.css                # Global design system, Tailwind utility classes, dark theme
│   ├── package.json                 # Frontend dependencies (React, Monaco, LiveKit, Recharts, Lucide)
│   └── vite.config.js               # Vite build configuration and proxy rules
│
├── server/                          # Backend Application Server (Node.js + Express 5)
│   ├── models/                      # MongoDB Mongoose schemas
│   │   ├── User.js                  # User identity, password hash, role, verified skills
│   │   ├── Session.js               # Room metadata, rubric weights, telemetry logs, keystroke deltas
│   │   ├── Report.js                # AI evaluation scores, complexity analysis, plagiarism rating
│   │   ├── Question.js              # Problem bank schema, starter code, test suite
│   │   ├── Organization.js          # Company entity, team members, roles (Admin/Interviewer)
│   │   └── Notification.js          # User notifications and session alerts
│   ├── routes/                      # Express route controllers
│   │   ├── auth.js                  # POST /register, POST /login, POST /refresh
│   │   ├── sessions.js              # Session scheduling, room verification, termination
│   │   ├── reports.js               # Report generation, PDF data compilation
│   │   ├── ai.js                    # LLM prompt routing, practice copilot, rubric evaluation
│   │   ├── telemetry.js             # Telemetry packet ingestion and DVR delta playback endpoint
│   │   ├── questions.js             # Problem repository CRUD endpoints
│   │   ├── video.js                 # LiveKit WebRTC access token generation
│   │   ├── users.js                 # User profile fetching and radar score updates
│   │   ├── notifications.js         # User alert feeds and read status updates
│   │   └── execute.js               # Code execution sandbox proxy
│   ├── services/                    # Encapsulated business logic service layer
│   │   ├── authService.js           # Password hashing, token creation, refresh validation
│   │   ├── sessionService.js        # Room creation, status management, rubric persistence
│   │   ├── reportService.js         # Report aggregation and scoring metrics
│   │   └── aiService.js             # LLM API orchestration, prompt formatting, JSON parsing
│   ├── utils/                       # Shared utility helpers
│   │   ├── response.js              # Standardized API response formatters (success/error)
│   │   ├── plagiarism.js            # Substring and Jaccard similarity coefficient calculator
│   │   └── email.js                 # Nodemailer/Resend session confirmation and alerts
│   ├── server.js                    # Application entry point, Express server, Socket.io, Yjs gateway
│   └── package.json                 # Backend dependencies (Express, Mongoose, Socket.io, LiveKit, Zod)
│
├── 0TH_REVIEW_SYNOPSIS.md           # Formal Academic Synopsis for university submission
├── PROJECT_MASTER_BLUEPRINT.md      # Comprehensive technical handbook & 20-question viva defense
├── STRUCTURE.md                     # File topology and component routing (this document)
├── ARCHITECTURE.md                  # System architecture, data flow, and network protocols
├── SLIDES_OUTLINE.md                # 10-slide presentation deck layout with speaker notes
└── LITERATURE_SURVEY.md             # Formal literature review, competitor matrix, research gaps
```

---

## 2. Frontend Component Hierarchy (Live Room)

```
<App>
 └── <Router>
      └── <LiveRoomPage>                 # Top-level Orchestrator
           ├── <LiveRoomHeader>          # Connection ping, room timer, mode badges, End button
           ├── <ResizablePanels>
           │    ├── <CodeEditor>         # Monaco Editor with multi-cursor Yjs bindings
           │    │    └── <Excalidraw>    # Conditional Vector Whiteboard for System Design
           │    ├── <ConsolePanel>       # Execution terminal (stdout, stderr, runtime)
           │    └── <AIChatSidebar>      # Practice Socratic Copilot / Gated Interview Assistant
           ├── <VideoConference>         # Floating Draggable LiveKit WebRTC Grid
           └── <EditorSettingsModal>     # Vim mode, themes, tab size configurations
```

---

## 3. Client-Side Route Mapping

| Browser URL | React Page Component | Access Control | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| `/` | `LandingPage.jsx` | Public | Hero showcase, interactive product demo, CTA. |
| `/login` | `LoginPage.jsx` | Public | User authentication, dual-token acquisition. |
| `/signup` | `SignupPage.jsx` | Public | Account creation, candidate/interviewer role selection. |
| `/dashboard` | `DashboardPage.jsx` | Authenticated | View upcoming interviews, quick join, status filters. |
| `/sessions/create` | `CreateSessionPage.jsx` | Interviewer / Admin | Schedule interview, set custom rubrics, Google Calendar link. |
| `/room/:id` | `LiveRoomPage.jsx` | Token / Guest link | Real-time coding, LiveKit video, telemetry tracking. |
| `/playback/:id` | `PlaybackPage.jsx` | Interviewer / Admin | Keystroke DVR time-travel scrubber and paste event inspector. |
| `/room/:id/report` | `ReportPage.jsx` | Authenticated | Comprehensive AI report, radar charts, PDF download. |
| `/questions` | `QuestionsPage.jsx` | Authenticated | Question bank with search, tags, and difficulty filters. |
| `/questions/create`| `QuestionEditorPage.jsx` | Interviewer / Admin | Create custom problems with starter code and test cases. |
| `/profile/:username`| `ProfilePage.jsx` | Public / Authenticated | Verified candidate portfolio with algorithmic radar footprint. |
| `/org/:id` | `OrgPage.jsx` | Admin | Manage team members, interviewer invitations, organization settings. |
| `/analytics` | `AnalyticsDashboardPage.jsx` | Admin / Interviewer | Hiring trends, candidate score averages, integrity distribution. |
| `/notifications` | `NotificationsPage.jsx` | Authenticated | Inbox for interview invitations and report-ready alerts. |
| `/settings` | `SettingsPage.jsx` | Authenticated | Account preferences, light/dark theme switcher. |

---

## 4. State Management Architecture (Zustand & Yjs)

```
┌────────────────────────────────────────────────────────────────────────┐
│                              CLIENT STATE                              │
│                                                                        │
│  ┌─────────────────────────────┐      ┌─────────────────────────────┐  │
│  │     Zustand Store (Local)   │      │      Yjs SharedDoc (CRDT)   │  │
│  ├─────────────────────────────┤      ├─────────────────────────────┤  │
│  │ • User Profile & Role       │      │ • Monaco Document Text      │  │
│  │ • JWT Access Token          │      │ • Multi-Cursor Coordinates  │  │
│  │ • Room Connection State     │      │ • Active User Selections    │  │
│  │ • Active Audio/Video Tracks │      │ • Whiteboard Vector State   │  │
│  │ • Dark/Light Theme Flag     │      │                             │  │
│  └──────────────┬──────────────┘      └──────────────┬──────────────┘  │
│                 │                                    │                 │
│                 ▼                                    ▼                 │
│       [React Component Tree]              [WebSocket Server Sync]      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Backend Service Layer Architecture

Instead of dumping complex logic into Express route handlers, the backend is organized into a clean **Controller-Service-Repository** pattern:

1. **Route Handlers (`server/routes/`):** Responsible solely for HTTP request parsing, Zod schema validation, and sending standardized HTTP responses via `utils/response.js`.
2. **Service Layer (`server/services/`):** Contains pure, reusable business logic:
   - `authService.js`: Password hashing, token generation, refresh rotation.
   - `sessionService.js`: Room creation, participant management, status transitions.
   - `reportService.js`: Performance aggregation, rubric calculations, plagiarism scoring.
   - `aiService.js`: LLM prompt structuring, context injection, JSON parsing.
3. **Data Layer (`server/models/`):** Mongoose schemas handling data validation, indexes, and persistence.
