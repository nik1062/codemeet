# 🎯 CodeMeet AI — Master "All-in-One" UI Generation Prompt

This master prompt contains the complete structural specification for generating **all 10 core pages** of **CodeMeet AI** in a single generation request for Google Stitch or AI UI tools.

---

### 📋 Copy-Paste Master Prompt for Google Stitch:

```text
Generate a comprehensive, production-ready Web Application UI Wireframe Set for "CodeMeet AI", a real-time collaborative technical interview and AI-assisted assessment platform.

IMPORTANT CONSTRAINTS: Focus strictly on page layouts, component hierarchy, inputs, data fields, and interactive actions. Do NOT enforce a specific visual theme, color palette, or typography choices.

Generate the following 10 core pages/screens in a unified design layout:

1. SIGN UP & ONBOARDING PAGE (/signup)
- Centered card container with header "Create your account".
- Role selector toggle/cards: [ Candidate ] | [ Interviewer / Recruiter ] | [ Institutional Admin ].
- Form fields: Full Name, Email Address, Password (with visibility toggle), Confirm Password.
- GitHub and Google OAuth social authentication buttons.
- Terms of Service checkbox & "Create Account" primary button.
- Bottom link redirecting to Log In.

2. LOG IN PAGE (/login)
- Centered authentication container with headline "Welcome Back to CodeMeet AI".
- Form fields: Email Address, Password (with right-aligned "Forgot Password?" link).
- "Remember me on this device" checkbox & "Sign In" primary button.
- GitHub & Google OAuth secondary login buttons.
- Bottom link redirecting to Sign Up.

3. CANDIDATE DASHBOARD PAGE (/dashboard)
- Top Navigation Bar: App Logo, tabs (Dashboard, Practice Problems, History, Settings), User Profile Avatar.
- Welcome banner with quick action buttons: [ Join Session via Code/Link ] and [ Start Practice Session ].
- 2-Column Main Layout:
  - Left Primary Area: "Upcoming Interviews" card listing scheduled sessions (Date, Time, Interviewer, Language, "Enter Lobby" button) + "Recent Practice Sessions" table (Problem, Topic Tag, Pass Rate %, Date).
  - Right Sidebar: "Skill Mastery Breakdown" progress bars (Data Structures, Algorithms, System Design) + "Recommended Practice Sets" card.

4. RECRUITER / INTERVIEWER DASHBOARD PAGE (/dashboard)
- Navigation bar with primary CTA button "Create New Session".
- Metric Tiles Bar: "Scheduled Today", "Completed Assessments", "Flagged Anti-Cheat Alerts", "Average Candidate Score".
- Split Main Area:
  - Left: "Upcoming Candidates Queue" table (Candidate Name, Position, Scheduled Time, Allowed Languages, Invite Link action, "Start Session" CTA).
  - Right: "Recent Assessment Reports" feed displaying candidate summary cards with score %, AI anomaly flag status (Clean vs Flagged), and "View Report" CTA.

5. SESSION CREATION & SETUP PAGE (/sessions/create)
- Form container with section blocks:
  - Session Details: Title, Candidate Email, Date & Time picker.
  - Mode Selector: Segmented toggle between [ Interview Mode (Locked-Down & Anti-Cheat Enabled) ] and [ Practice Mode (Open & Peer-to-Peer) ].
  - Technical Constraints: Multi-select checkboxes for Allowed Languages (Python, JavaScript, C++, Java, Go).
  - Problem Selector: Problem library dropdown + Custom Problem Upload option (Title, Instructions, Starter Code, Hidden/Public Test Cases).
  - Time Controls: Duration limit (mins) & Execution Timeout (secs).
- Action Bar: "Cancel" outline button & "Generate Shareable Link" primary CTA button.

6. PRE-SESSION LOBBY & HARDWARE CHECK PAGE (/room/:id/lobby)
- Split Container Layout:
  - Left Side: Session Meta (Title, Mode: Formal Interview, Duration, Allowed Languages) + Anti-Cheat Consent Checkbox ("I acknowledge that window focus, typing cadence, and code originality biometrics are monitored") + Participant Status indicator ("Interviewer: Ready", "Candidate: Checking Devices").
  - Right Side: Video preview box with camera selector + Microphone audio level meter with mic selector + Permission badges ([ Camera: Granted ], [ Mic: Granted ], [ Screen Share: Ready ]).
- Bottom Action: Primary CTA button "Enter Live Session Room".

7. LIVE SESSION ROOM - CANDIDATE VIEW (/room/:id)
- Top Bar: Session Title, Countdown Timer, Connection Status (Latency ms), "Leave Room" button.
- Split-Pane Environment:
  - Left Panel (30%): Tabbed [ Problem Statement ] | [ Test Cases ]. Formatted problem text, Input/Output constraints, Example cases. Bottom collapsible video preview tile showing Candidate & Interviewer webcams.
  - Right Panel (70%): Monaco/CodeMirror code editor bar (File tab, Language selector), full code editor area with presence cursor ("Interviewer is viewing line 14"), and Bottom Terminal Dock (Console stdout/stderr log tab + Test Results table showing Passed/Failed count, execution time ms, pass/fail status per test).

8. LIVE SESSION ROOM - INTERVIEWER VIEW (/room/:id)
- Top Bar: Session Title, "Interview Mode (Live Monitoring)", Timer, "End Session" red button.
- 3-Column Studio Layout:
  - Column 1 (Left): Problem statement + "AI Interviewer Copilot" panel showing live suggested hints & follow-up questions.
  - Column 2 (Center): Synced real-time code editor + terminal output + Top telemetry banner ("Live Telemetry: Normal Typing Rhythm").
  - Column 3 (Right): Participant WebRTC video tiles + "Private Notes" text area (Hidden from Candidate) + "Structured Assessment Rubric" sliders/radios (Code Efficiency, Readability, Problem Solving, Communication) + Action buttons [ Extend Timer +15m ], [ Flag Anomaly ], [ Submit Evaluation ].

9. POST-SESSION EVALUATION & AI ANTI-CHEAT REPORT PAGE (/room/:id/report)
- Header: Candidate Name, Position, Date, Duration, Overall Score Badge (e.g. 88/100 - Strong Hire).
- Top Card: Plain-Language AI Executive Summary paragraph summarizing candidate approach, code correctness, and key observations.
- 2-Column Middle Grid:
  - Left Card: Code Quality Metrics (Time Complexity O(N log N), Space Complexity O(N), Readability score) + Final submitted code snapshot viewer.
  - Right Card: AI Anti-Cheat Intelligence & Biometrics Panel (Labeled: "Likelihood Signal & Anomaly Telemetry - Assistive evaluation signal, not an automated verdict"). Breakdown of Paste-Burst Log, Typing Cadence Chart, Tab-Switch/Focus Log, and Code Originality Similarity Rating %.
- Bottom Action Bar: [ Launch Interactive Replay ], [ Export PDF Report ], [ Share Report ].

10. ADMIN & PLACEMENT PANELIST DASHBOARD PAGE (/admin/analytics)
- Top Bar: Institutional Logo, Cohort Selector ("Batch 2026 CS/IT"), Date filter, "Export Aggregated Report" action button.
- Metric Cards Row: "Total Candidates Evaluated", "Average Technical Score", "Anti-Cheat Flag Rate %", "Placement Readiness Index".
- Content Grid:
  - Top Panel: Candidate Comparison Matrix Table (Candidate Name, Solved Ratio, Code Quality Score, Anti-Cheat Anomaly Index, Result, "View Report" link).
  - Bottom Left: Cohort Skill Gap Distribution Chart (Data Structures, Algorithms, System Design).
  - Bottom Right: System Audit Log & ATS Integration Webhook sync status feed.
```
