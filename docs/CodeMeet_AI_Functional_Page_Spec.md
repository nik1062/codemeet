# CodeMeet AI — Page Inventory & Functional Content Specification

This document defines the complete page inventory and functional content specification for **CodeMeet AI**'s web application. It specifies structure, data, actions, role accessibility, and component states without visual design or aesthetic styling decisions.

---

## 1. Authentication Pages

### 1.1 Sign Up Page
- **Route**: `/signup`
- **Access**: Unauthenticated Public
- **Sections & Components**:
  - **Account Registration Form**:
    - Inputs: Full Name, Email Address, Password, Confirm Password.
    - Role Selector Radio/Toggle: Candidate, Interviewer/Recruiter, Institutional Admin.
    - Social Authentication Buttons: OAuth via GitHub, Google.
    - Terms & Privacy Checkbox.
    - Submit Action: Registers account, generates JWT tokens, redirects to Onboarding or Dashboard.
  - **Account Switch Prompt**: Link redirecting to `/login`.
- **States**:
  - *Default*: Empty form inputs.
  - *Loading*: Submit button disabled with inline loading indicator during API call.
  - *Error*: Form field validation errors (email format, weak password match) or server error (email already registered).

### 1.2 Log In Page
- **Route**: `/login`
- **Access**: Unauthenticated Public
- **Sections & Components**:
  - **Authentication Form**:
    - Inputs: Email Address, Password.
    - Remember Me Checkbox.
    - Submit Action: Authenticates credentials, stores access/refresh tokens, redirects to role-based dashboard.
  - **Social Log In**: GitHub / Google OAuth triggers.
  - **Navigation Links**: Links to `/signup` and `/forgot-password`.
- **States**:
  - *Default*: Clean form.
  - *Loading*: Disabled controls on authentication request.
  - *Error*: Invalid credentials alert banner; account locked notification.

### 1.3 Forgot / Reset Password Page
- **Route**: `/forgot-password` & `/reset-password?token=...`
- **Access**: Unauthenticated Public
- **Sections & Components**:
  - **Request Password Reset Form** (`/forgot-password`):
    - Input: Registered Email Address.
    - Action: Triggers password reset link dispatch via email.
  - **Set New Password Form** (`/reset-password`):
    - Inputs: New Password, Confirm New Password.
    - Action: Validates reset token and updates account credentials.
- **States**:
  - *Default*: Form input field.
  - *Success State*: Confirmation message confirming email sent / password successfully updated with link to `/login`.
  - *Error State*: Invalid or expired token error message.

---

## 2. Dashboard Page (Role-Aware)

- **Route**: `/dashboard`
- **Access**: Authenticated users (Role-tailored layout for Candidate, Interviewer, and Admin).

### 2.1 Candidate Variant (`/dashboard`)
- **Sections & Components**:
  - **Header & Quick Actions**:
    - Profile greeting & quick links: "Join Session with Code", "Browse Practice Problems".
  - **Upcoming Interviews List**:
    - Displays: Session title, Scheduled Date/Time, Interviewer Name, Language, Mode.
    - Actions: "Enter Lobby" (active 10m prior), "Reschedule Request".
  - **Practice & Skill Summary**:
    - Displays: Solved problems count, weak technical areas, recommended practice sets.
  - **Recent Session History**:
    - Displays: Last 5 completed sessions, date, mode (Interview vs Practice), status score.
- **States**:
  - *Empty*: Zero upcoming interviews prompt with call-to-action to enter Practice Mode or complete Profile.

### 2.2 Interviewer Variant (`/dashboard`)
- **Sections & Components**:
  - **Header & Primary Actions**:
    - Primary CTA: "Create / Schedule New Session".
  - **Pending & Scheduled Interviews**:
    - Displays: Candidate Name, Target Role, Date/Time, Session Mode (Interview vs Practice), Access Link.
    - Actions: "Start Session Now", "Copy Invite Link", "Cancel Session".
  - **Recent Evaluation Reports**:
    - Displays: Candidate Name, Position, Session Date, AI Anomaly Flags count, Link to Full Report.
- **States**:
  - *Empty*: No scheduled evaluations; prompt to create a new session link.

### 2.3 Admin / Panelist Variant (`/dashboard`)
- **Sections & Components**:
  - **Organization Metrics Bar**:
    - Displays: Total sessions conducted, active concurrent sessions, anti-cheat flag alert rate, aggregate candidate pass rate.
  - **Active Live Sessions Monitor**:
    - Displays: Real-time list of running interview rooms, participants, live status.
    - Action: "Join as Observer".
  - **Recent System Audit Log**:
    - Displays: High-level logs of completed candidate evaluations.

---

## 3. Session Creation & Scheduling Page

- **Route**: `/sessions/create`
- **Access**: Interviewer, Admin, Candidate (Practice Mode only)

- **Sections & Components**:
  - **Session Configuration Form**:
    - **Session Basics**: Session Title, Description, Candidate Email (optional for instant links).
    - **Mode Selector**: 
      - *Interview Mode* (Formal evaluation, locked-down environment, anti-cheat biometrics enabled).
      - *Practice Mode* (Open environment, peer-to-peer or solo, anti-cheat disabled).
    - **Scheduling**: Immediate ("Start Now") vs Scheduled Date & Time Picker.
    - **Language Restrictions**: Multi-select checkboxes (Python, JavaScript, C++, Java, Go).
    - **Problem / Test Case Selection**:
      - Problem Dropdown / Custom Problem Builder (Title, Instructions, Starter Code, Hidden Test Cases, Public Test Cases).
    - **Session Constraints**: Duration Timer limit (minutes), Code Execution Timeouts (seconds).
    - **Role Assignments**: Participant slot configuration (Assign Candidate, Primary Interviewer, Observers).
  - **Generated Shareable Link Modal / Output**:
    - Displays: Unique Session URL, Candidate Passcode/Token.
    - Actions: "Copy Candidate Link", "Copy Interviewer Link", "Send Email Invitation".
- **States**:
  - *Default*: Form with default parameters selected.
  - *Validation Error*: Missing required fields (e.g. no language selected, invalid email).
  - *Success*: Modal displaying generated links and confirmation.

---

## 4. Join / Lobby Screen

- **Route**: `/room/:sessionId/lobby`
- **Access**: All assigned participants for that specific session ID (Candidate, Interviewer, Observer).

- **Sections & Components**:
  - **Session Overview Panel**:
    - Displays: Session Title, Mode (Interview/Practice), Assigned Role, Expected Duration, Allowed Languages.
  - **Hardware & Device Check Component**:
    - Video Preview Tile: Test camera feed, select video input device.
    - Audio Level Meter: Test microphone input volume, select mic/speaker devices.
    - Browser Permission Indicators: Camera access status, Microphone access status, Screen share permission check.
  - **Anti-Cheat Consent Box** (Interview Mode only):
    - Displays: Terms acknowledging focus monitoring, typing pattern telemetry logging, and tab switch detection.
    - Action: Checkbox agreement required to proceed.
  - **Participant Waiting Room Area**:
    - Displays: Real-time status of other participants ("Interviewer: Connected", "Candidate: Waiting").
  - **Action Button**: "Enter Session Room" (enabled when device check passes and permissions granted).
- **States**:
  - *Device Error*: Camera/Mic blocked by browser warning banner with troubleshooting steps.
  - *Waiting*: Button disabled with indicator "Waiting for host/interviewer to initiate room".

---

## 5. Live Session Room (Core Screen)

- **Route**: `/room/:sessionId`
- **Access**: Session Participants (Candidate, Interviewer, Observer).

### 5.1 Common Layout Components (All Roles)
- **Top Navigation Bar**:
  - Session Title, Session Mode Badge, Session Timer (Count-up or Countdown), Connection Status Indicator (Green/Yellow/Red latency meter), "Leave Session" Button.
- **Collaborative Code Editor Panel**:
  - File Tab Bar (Main editor tab + supplementary asset tabs).
  - Language Selection Dropdown (constrained to session allowed languages).
  - Syntax-highlighted Monaco/CodeMirror text area with real-time CRDT/Yjs operational transform sync.
  - Presence Cursors: Visual cursors showing partner's name and position in code.
- **Video / Audio Communication Panel**:
  - Participant Video Grid (Collapsible/Dockable): Shows tiles for Candidate and Interviewer.
  - Audio indicator meters on video tiles.
  - Local Controls: Mute Audio Toggle, Camera On/Off Toggle, Screen Share Button.
- **Execution & Test Runner Controls**:
  - "Run Code" Button: Executes code against public inputs.
  - "Submit / Run Tests" Button: Executes code against hidden test suite.
  - **Execution Output Panel**:
    - Terminal stdout / stderr log output.
    - Test Case Results Table: Passed/Failed test count, execution time (ms), memory used (MB), detailed diff on expected vs actual output for public tests.

### 5.2 Role-Based Visibility & Control Differences

#### Candidate View Variants:
- Sees problem description statement tab, public test cases, and code editor.
- Cannot see interviewer's private notes or rubric scoring form.
- Subject to focus enforcement (warning modal appears if candidate switches browser tabs).

#### Interviewer View Variants:
- **Private Interviewer Notebook**: Text area for private evaluation notes (hidden from Candidate).
- **Structured Assessment Rubric**: Scoring sliders/radios (Code Readability, Algorithmic Approach, Problem Solving Speed, Communication).
- **AI Copilot Assistance Panel**: Displays real-time hints or suggested follow-up questions if candidate remains stuck.
- **Live Anomaly Flag Indicator**: Subtle real-time alert badge when paste-burst or tab-switch events occur.
- **Session Control Actions**: "End Session", "Extend Timer", "Change Problem".

#### Observer View Variants:
- Read-only access to code editor (cannot edit code).
- Audio and Video muted by default (listen/watch only).
- Cannot execute test runs.

- **States**:
  - *Connecting / Reconnecting*: Overlay notice when WebSocket drops.
  - *Code Running*: Loading spinner on execution panel, Run buttons disabled.
  - *Time Expired*: Editor transitions to read-only state.

---

## 6. Post-Session Report / Review Screen

- **Route**: `/room/:sessionId/report`
- **Access**: Interviewer, Admin, Candidate (Candidate view redacts private notes & anti-cheat flags).

- **Sections & Components**:
  - **Session Header & Meta**:
    - Candidate Name, Interviewer Name, Date, Duration, Final Status (Passed / Further Review / Failed).
  - **Plain-Language Executive Summary**:
    - Auto-generated natural language paragraph summarizing session highlights, code correctness, and key observations.
  - **Code Quality Assessment Summary**:
    - Metrics: Time Complexity (Big-O), Space Complexity, Cyclomatic Complexity, Formatting & Style score.
    - Final Code Snapshot viewer.
  - **AI Anti-Cheat Intelligence & Behavioral Biometrics Panel**:
    - *Copy Framing*: "Likelihood Signal & Anomaly Telemetry (Assistive signal for evaluation, not an automated final verdict)".
    - Telemetry Charts / Logs:
      - Paste-Burst Event List (Timestamp, character volume, line count inserted at once).
      - Typing-Cadence Biometrics Summary (Typing speed variance, idle intervals).
      - Focus & Window Activity Log (Tab switch count, duration out of focus).
      - Code Similarity Index (Percentage match against public repository solutions).
  - **Interviewer Evaluation Rubric Results**:
    - Final scores per criterion + interviewer's private notes.
  - **Action Controls**:
    - "Launch Session Replay", "Export Report as PDF", "Share Report Link", "Back to Dashboard".
- **States**:
  - *Processing State*: "AI Analysis & Report Generation in progress..." with progress spinner (shown immediately after session ends).
  - *Error State*: Execution failed to process report log, retry button provided.

---

## 7. Session History / List View Page

- **Route**: `/sessions`
- **Access**: All Authenticated Roles (Candidate sees own history; Interviewer/Admin sees organization history).

- **Sections & Components**:
  - **Filter & Search Bar**:
    - Search input (by candidate name or session title).
    - Filter dropdowns: Mode (Interview vs Practice), Date Range, Allowed Language, Anomaly Flag Status (Flagged / Clean).
  - **Sessions Data Table / List**:
    - Columns: Session Title, Date & Time, Participants, Mode, Result / Score, Anomaly Status, Action Link.
    - Item Actions: "View Report", "Watch Replay", "Download Artifacts".
  - **Pagination Controls**: Page numbers, items per page selector.
- **States**:
  - *Empty State*: "No past sessions found. Start a practice session or schedule an interview."
  - *Loading State*: Table skeleton loader.

---

## 8. Session Replay Page (Interactive Timeline)

- **Route**: `/room/:sessionId/replay`
- **Access**: Interviewer, Admin

- **Sections & Components**:
  - **Header Bar**:
    - Session Title, Candidate Name, Replay Speed Selector (1x, 2x, 5x, 10x), Exit Replay Button.
  - **Synchronized Timeline Scrubber Control**:
    - Play / Pause button.
    - Timeline scrubber bar with milestone markers (Paste events, Code Execution runs, Tab switches marked as colored dots on timeline).
    - Timestamp counter (Current Time / Total Duration).
  - **Replay Code Editor Panel**:
    - Read-only editor displaying exact code state at the scrubbed timestamp.
  - **Synchronized Audio / Video Track Player** (Optional based on storage):
    - Video playback of session synced with code scrubber.
  - **Event Log Sidebar**:
    - Chronological event feed (00:04:12 - Code Executed [Passed 3/5]; 00:12:40 - Paste Burst 45 lines). Clicking an event jumps timeline scrubber to that exact moment.
- **States**:
  - *Loading*: Buffer loading indicator for session event stream logs.

---

## 9. Admin / Placement Panelist Dashboard

- **Route**: `/admin/analytics`
- **Access**: Institutional Admin, Placement Panelists, Enterprise Leads

- **Sections & Components**:
  - **Aggregate Analytics Overview**:
    - Key Metric Cards: Total Candidates Assessed, Average Code Quality Score, Total Anomaly Flags Raised, Pass Rate %.
  - **Candidate Comparison Matrix Tool**:
    - Table comparing multiple candidates side-by-side: Code Efficiency, Test Cases Passed %, Anomaly Likelihood Rating, Total Time Taken.
  - **Cohort Performance Breakdown**:
    - Charts showing performance distribution by language, algorithmic topic, and time of assessment.
  - **Bulk Export & Integration Section**:
    - Action Buttons: "Export CSV Report", "Sync with ATS (Greenhouse/Lever)", "Webhooks Manager".
- **States**:
  - *Empty*: No candidates assessed in selected cohort filter.

---

## 10. Account & Settings Page

- **Route**: `/settings`
- **Access**: All Authenticated Users

- **Sections & Components**:
  - **Profile Information Panel**:
    - Form inputs: Full Name, Email, Organization/University Name, Profile Picture upload, Default IDE Preferences (Keybindings: Standard, Vim, Emacs).
    - Action: "Save Profile Changes".
  - **Notification Preferences**:
    - Checkboxes: Email alerts for scheduled interviews, Post-session report readiness notifications, Weekly digest.
  - **Security & Credentials Panel**:
    - Change Password inputs (Current Password, New Password, Confirm).
    - Active Sessions / JWT token revoker button.
  - **API & Integrations Settings** (Admin / Interviewer only):
    - API Key Generator for external webhooks or ATS sync.
- **States**:
  - *Success Notification*: Banner confirming profile/setting updates saved.
