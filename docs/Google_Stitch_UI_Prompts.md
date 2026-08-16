# 🎨 CodeMeet AI — Google Stitch UI Generation Prompts

This document contains **10 detailed, structural UI generation prompts** tailored for Google Stitch (or any AI UI design generator). Each prompt defines page layout, components, inputs, data fields, and functionality **without specifying visual themes, colors, or typography**, allowing your UI generator to focus strictly on layout hierarchy and functional requirements.

---

## 📄 Prompt 1: Sign Up & Onboarding Screen

**Prompt to copy into Google Stitch:**
> Generate a clean, modern Sign Up and Account Registration page UI for a technical interview web application called "CodeMeet AI".
> 
> **Layout & Components:**
> - Centered single-card registration container on a subtle background.
> - App header with app name logo and subheadline "Create your account".
> - Role selection toggle/radio cards at the top: [ Candidate ] | [ Interviewer / Recruiter ] | [ Institutional Admin ].
> - Form Fields: Full Name text input, Email Address input, Password field with show/hide toggle, Confirm Password field.
> - Social Auth Buttons: "Sign up with GitHub" and "Sign up with Google" buttons with brand icons.
> - Terms of Service & Privacy Policy acceptance checkbox.
> - Main Call-To-Action button: "Create Account".
> - Bottom footer link: "Already have an account? Log In".

---

## 📄 Prompt 2: Log In & Authentication Screen

**Prompt to copy into Google Stitch:**
> Generate a Log In and Authentication page UI for "CodeMeet AI".
> 
> **Layout & Components:**
> - Centered login card with clean component hierarchy.
> - Title "Welcome Back to CodeMeet AI" with a short description.
> - Form Fields: Email Address input, Password input with a right-aligned "Forgot Password?" text link.
> - "Remember me on this device" checkbox.
> - Primary Action Button: "Sign In".
> - Divider bar reading "Or continue with".
> - Secondary Action Buttons: GitHub OAuth and Google OAuth buttons side by side.
> - Bottom navigation prompt: "Don't have an account? Sign Up".

---

## 📄 Prompt 3: Candidate Dashboard Screen

**Prompt to copy into Google Stitch:**
> Generate a Candidate Dashboard UI for a technical interview and coding practice platform.
> 
> **Layout & Components:**
> - Top Navigation Bar: Logo, navigation tabs (Dashboard, Practice Problems, History, Settings), User Profile Avatar dropdown.
> - Header Banner: Welcome greeting "Welcome back, Candidate", quick action buttons [ Join Session via Link/Code ] and [ Start Practice Session ].
> - Main Grid Layout (2-column layout):
>   - **Left Column (Primary)**: 
>     - "Upcoming Interviews" card listing scheduled sessions with Date/Time, Interviewer Name, Role Title, Target Language, and an active "Enter Lobby" button.
>     - "Recent Practice Sessions" table displaying problem name, topic tag, pass rate %, and completed date.
>   - **Right Column (Sidebar)**:
>     - "Skill Mastery & Topic Breakdown" panel showing progress bars for Data Structures, Algorithms, System Design.
>     - "Recommended Next Practice Sets" card with problem links.

---

## 📄 Prompt 4: Recruiter / Interviewer Dashboard Screen

**Prompt to copy into Google Stitch:**
> Generate an Interviewer and Recruiter Dashboard UI for "CodeMeet AI".
> 
> **Layout & Components:**
> - Top Navigation Bar: App Logo, tabs (Overview, Schedule, Candidates, Question Bank, Settings), "Create New Session" primary CTA button.
> - Key Performance Metrics Bar (4 metric tiles): "Scheduled Today", "Completed Assessments", "Flagged Anti-Cheat Alerts", "Average Candidate Score".
> - Main Content Split Area:
>   - **Left Panel**: "Upcoming Candidate Interviews Queue" table with columns: Candidate Name, Position, Date/Time, Language Allowed, Status Badge, Copy Invite Link button, and "Start Session" CTA.
>   - **Right Panel**: "Recent Assessment Reports" feed displaying candidate cards with test score %, AI anomaly flag status (Clean vs Flagged), and "View Executive Summary Report" action button.

---

## 📄 Prompt 5: Session Creation & Setup Screen

**Prompt to copy into Google Stitch:**
> Generate a Session Creation and Scheduling Form UI for a collaborative coding platform.
> 
> **Layout & Components:**
> - Page Header: "Create New Interview / Practice Session" with a back button.
> - Multi-section Form Layout:
>   1. **Session Details**: Input for Session Title, Candidate Email (optional), Scheduled Date & Time picker.
>   2. **Session Mode Segmented Control**: Segmented toggle between [ Interview Mode (Locked-Down & Anti-Cheat Enabled) ] and [ Practice Mode (Open & Peer-to-Peer) ].
>   3. **Technical Restrictions**: Multi-select checkboxes for Allowed Programming Languages (Python, JavaScript, C++, Java, Go).
>   4. **Problem Assignment**: Dropdown picker to select a problem from library or toggle "Custom Problem Upload" with inputs for Title, Description, and Test Cases.
>   5. **Constraints**: Number inputs for Duration (minutes) and Code Execution Timeout (seconds).
> - Bottom Action Bar: "Cancel" outline button and "Generate Shareable Session Link" primary CTA button.
> - Modal Overlay preview: "Shareable Session Created" with read-only URL input, "Copy Link" button, and "Send Email Invite" action.

---

## 📄 Prompt 6: Pre-Session Lobby & Hardware Check Screen

**Prompt to copy into Google Stitch:**
> Generate a Pre-Session Waiting Lobby and Hardware Test page UI for "CodeMeet AI".
> 
> **Layout & Components:**
> - Centered split-screen container:
>   - **Left Side - Session Information & Consent**:
>     - Title: "Preparing for SDE-2 Technical Interview".
>     - Details List: Mode: Formal Interview, Expected Duration: 60 mins, Allowed Languages: Python/JS.
>     - Anti-Cheat Monitoring Notice box with checkbox: "I acknowledge that window focus, typing cadence, and code originality biometrics are monitored during this session."
>     - Participant Status Area: Shows "Interviewer: Connected (Ready)", "Candidate: Checking Devices".
>   - **Right Side - Hardware Test Component**:
>     - Camera Video Feed preview box with camera input selector dropdown.
>     - Microphone Volume Level Bar with audio input device selector dropdown.
>     - Permission Status Badges: [ Camera: Granted ], [ Microphone: Granted ], [ Screen Share: Ready ].
> - Bottom Bar: Disabled/Enabled Primary CTA Button "Enter Live Session Room".

---

## 📄 Prompt 7: Live Collaborative Session Room (Candidate View)

**Prompt to copy into Google Stitch:**
> Generate the main Live Collaborative Code Environment UI (Candidate View) for a technical interview app.
> 
> **Layout & Components:**
> - **Top Header Navigation Bar**: Session Title, Live Timer (Countdown), Connection Status Badge (Latency: 24ms), "Leave Room" button.
> - **Left Sidebar / Panel (30% width)**:
>   - Tabbed Interface: [ Problem Statement ] | [ Test Cases ].
>   - Problem Description: Title, Difficulty badge, Markdown formatted problem text, Input/Output constraints, Example test cases.
>   - Collapsible Video Tile at bottom of sidebar showing small webcam feeds of Candidate and Interviewer with mute/camera buttons.
> - **Right Panel (70% width) - Code & Terminal Area**:
>   - Editor Bar: File tab "solution.py", Programming Language Dropdown selector.
>   - Code Editor Area: Full text code editor with syntax highlighting, line numbers, and collaborative user cursor indicator ("Interviewer is viewing line 14").
>   - Bottom Control & Output Dock:
>     - Action Bar: "Reset Code" text button, "Run Code" outline button, "Submit / Run Tests" primary button.
>     - Terminal Output Tab: Split view showing Console Stdout/Stderr logs and a Test Results Table (Passed test cases count, execution time in ms, pass/fail status per test case).

---

## 📄 Prompt 8: Live Collaborative Session Room (Interviewer View with Rubrics & AI Copilot)

**Prompt to copy into Google Stitch:**
> Generate the Interviewer View of a Live Technical Interview Session UI for "CodeMeet AI".
> 
> **Layout & Components:**
> - **Header Bar**: Session Title, "Interview Mode (Live Monitoring)", Timer, "End Session" red action button.
> - **Main 3-Column Studio Layout**:
>   - **Column 1 (Left - Problem & AI Copilot)**: Problem description, plus an "AI Interviewer Copilot" panel showing real-time suggested hints and follow-up questions for the interviewer.
>   - **Column 2 (Center - Collaborative Code Editor)**: Real-time code editor synced with candidate, execution terminal, and a subtle top banner alert: "Live Telemetry: Normal Typing Rhythm".
>   - **Column 3 (Right - Interviewer Private Assessment Panel)**:
>     - Video tiles for Interviewer & Candidate with WebRTC controls.
>     - "Private Notes" text area (labeled "Hidden from Candidate").
>     - "Structured Rubric Form": Sliders/radios for Code Efficiency (1-5), Readability (1-5), Problem Solving (1-5), Communication (1-5).
>     - Action Buttons: "Extend Timer (+15m)", "Flag Anomaly", "Submit Final Evaluation".

---

## 📄 Prompt 9: Post-Session Evaluation & AI Anti-Cheat Report Screen

**Prompt to copy into Google Stitch:**
> Generate a Detailed Candidate Evaluation & AI Telemetry Report page UI for a technical interview platform.
> 
> **Layout & Components:**
> - Header: Candidate Name, Position Title, Session Date, Duration, Overall Score Badge (e.g., 88/100 - Strong Hire).
> - **Top Row Card - Plain Language AI Summary**: Auto-generated executive summary paragraph highlighting candidate strengths, algorithm selection, and code correctness.
> - **Middle Row (2-Column Grid)**:
>   - **Left Card - Code Quality & Complexity**:
>     - Metrics: Time Complexity (O(N log N)), Space Complexity (O(N)), Code Readability Score.
>     - Code Viewer component displaying final submitted code snapshot.
>   - **Right Card - AI Behavioral & Anti-Cheat Intelligence**:
>     - Disclaimer Label: "Likelihood Signal & Anomaly Telemetry (Assistive evaluation signal, not an automated verdict)".
>     - Telemetry Breakdown:
>       - Paste-Burst Log: List of paste events with timestamp and character volume.
>       - Typing Cadence Chart: Graph displaying typing speed consistency.
>       - Focus Log: Count of tab-switches and out-of-focus duration.
>       - Originality Check: % Code Similarity Match rating.
> - **Bottom Bar**: "Launch Interactive Replay", "Export Report as PDF", "Share Report".

---

## 📄 Prompt 10: Admin & Placement Panelist Analytics Dashboard

**Prompt to copy into Google Stitch:**
> Generate an Institutional Admin & Placement Panelist Dashboard UI for "CodeMeet AI".
> 
> **Layout & Components:**
> - Top Bar: Institutional Logo, Cohort Selector Dropdown ("Batch 2026 - CS/IT"), Date Filter, "Export Aggregated Report" button.
> - **Metric Cards Row**: "Total Candidates Evaluated", "Average Technical Score", "Anti-Cheat Flag Rate %", "Placement Readiness Score".
> - **Main Content Grid**:
>   - **Top Panel - Candidate Comparison Matrix**: Interactive table displaying candidate rows with columns: Candidate Name, Solved Ratio, Code Quality Score, Anti-Cheat Anomaly Index (Low/Med/High), Evaluation Result, Action Link ("View Report").
>   - **Bottom Left Panel - Skill Gap Distribution**: Chart component showing cohort strengths vs weaknesses across Data Structures, Algorithms, and System Design.
>   - **Bottom Right Panel - Audit Log & Integration Sync**: Status panel showing recent system evaluations and ATS Integration webhook sync logs.

---

## 💡 How to Use These Prompts with Google Stitch
1. Copy one prompt at a time into Google Stitch.
2. Google Stitch will focus purely on generating the layout, input fields, tables, and functional components.
3. Once Stitch generates the layout wireframes/screens, you can apply your preferred theme, colors, and typography branding in the next step!
