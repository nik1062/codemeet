# 🗺️ CodeMeet AI: Complete Page Flow & Architecture Blueprint

This document provides a comprehensive overview of **all application pages** (functional web app routes) and **presentation/blueprint slides** for **CodeMeet AI**.

---

## 📱 PART 1: Web Application Pages & Routes (16 Core Pages)

The core web platform is divided into 4 primary streams:

### 🌐 1. Public & Authentication Pages
1. **Landing Page (`/`)**: High-converting hero showcase, live interactive demo widget, features overview, enterprise pricing tiers.
2. **Authentication Page (`/login`, `/signup`)**: Dual-role JWT authentication (Candidate vs. Recruiter/Interviewer) with OAuth (GitHub, Google).
3. **Onboarding & Role Selection (`/onboarding`)**: Profile creation, target role selection (e.g. SDE-2, Frontend, Backend), primary tech stack preferences.

---

### 👤 2. Candidate Journey & AI Prep Pages
4. **Candidate Dashboard (`/candidate/dashboard`)**: Personal hub showing scheduled interviews, skill proficiency scores, and recent practice history.
5. **Resume & JD Skill Gap Matcher (`/candidate/prep/resume-matcher`)**: Upload resume + paste job description. Generates keyword gap analysis, match percentage, and targeted study plan.
6. **Practice Problem Library (`/candidate/prep/problems`)**: Filterable DSA & System Design problem bank with automated test runner.
7. **Solo AI Mock Interviewer (`/candidate/prep/mock-interview`)**: Voice/text AI agent that conducts realistic mock technical interviews with STAR behavioral evaluation.
8. **Peer-to-Peer Match Lobby (`/candidate/prep/peer-match`)**: Live matchmaking system to pair candidates for peer mock interviews.

---

### 🏢 3. Recruiter & Enterprise B2B Pages
9. **Recruiter Coordinator Dashboard (`/recruiter/dashboard`)**: Enterprise panel monitoring candidate pipelines, assessment pass rates, and anti-cheat alerts.
10. **Assessment & Question Builder (`/recruiter/assessments`)**: Build async take-home tests, configure custom scoring rubrics, and batch export assessment invite links.
11. **University / Placement Cell Portal (`/placement-cell/analytics`)**: Institutional dashboard tracking student placement readiness, cohort performance, and batch verification.
12. **Candidate Report & Anti-Cheat Audit (`/recruiter/reports/:candidateId`)**: 
    - **1-Page AI Executive Summary**
    - **Anti-Cheat Telemetry Log**: Paste-burst timestamps, typing-cadence biometrics, focus/tab-switch events, code similarity matrix.
    - **Rubric Breakdown**: Code efficiency, readability, problem-solving approach.

---

### 🎥 4. Live Collaborative Interview Engine
13. **Pre-Session Device & Integrity Check (`/room/:sessionId/lobby`)**: WebRTC audio/video validation and anti-cheat permission consent (focus locking, screen integrity).
14. **Live Collaborative Interview Room (`/room/:sessionId`)**:
    - **Collaborative IDE**: Sub-100ms CRDT/Yjs real-time multi-user code editor.
    - **WebRTC Sidebar**: Integrated video & audio call.
    - **Docker Execution Terminal**: Sandboxed polyglot runner (Python, C++, Java, JS, Go).
    - **Interviewer Private Panel**: Secret evaluation rubrics, AI Copilot hint generator, live anomaly flags.
15. **Post-Interview Completion Page (`/room/:sessionId/summary`)**: Instant submission summary and candidate experience survey.
16. **Session Timeline Replay (`/room/:sessionId/replay`)**: Keystroke-by-keystroke interactive player allowing interviewers to scrub through the entire coding session timeline.

---

## 📊 PART 2: Top 5 Presentation & Blueprint Slides (Project Defense & Panel Showcase)

To elevate your project presentation, project report, or defense slides, here are the **Top 5 essential presentation slides** derived from your engineering documentation:

### 1. 🏗️ System Architecture & Data Flow (The 4-Layer System)
- **Visual**: Flow diagram showing Client Layer (React/Monaco) → Real-Time Sync Service (Yjs/WebSockets) → Execution Sandbox Engine (Docker/Redis) → AI Analysis Service (Python/FastAPI).
- **Purpose**: Proves how real-time editor sync, sandboxed code execution, and anti-cheat ML models operate independently without lag.

### 2. ⚡ Technology Stack & Infrastructure Matrix
- **Visual**: Category pills showcasing:
  - **Frontend**: React.js, Monaco Editor, TailwindCSS, WebRTC
  - **Backend & Sync**: Node.js/FastAPI, Socket.IO, Yjs (CRDT)
  - **Execution & Storage**: Docker Containers, Redis + BullMQ, PostgreSQL
  - **AI/ML & DevOps**: PyTorch/scikit-learn, GitHub Actions CI/CD, Prometheus + Grafana
- **Purpose**: Demonstrates enterprise-grade engineering stack choices.

### 3. 🗓️ 16-Week Phase-Wise Development Plan & Timeline
- **Visual**: Gantt chart / Timeline breaking down Weeks 1 to 16:
  - **Phase 1-2**: Requirements, SRS, System Architecture, Auth Shell
  - **Phase 3-4**: WebRTC Video, CRDT Editor Sync, Docker Sandboxing
  - **Phase 5-6**: Anti-Cheat AI Models, Reporting Dashboards
  - **Phase 7-9**: DevOps Hardening, E2E Security Testing, Final Viva Prep
- **Purpose**: Gives evaluators complete confidence in team execution and project delivery.

### 4. ⚔️ Competitive Landscape & Benchmark Matrix
- **Visual**: Comparison matrix pitting **CodeMeet AI** against CoderPad, HackerRank, CodeSignal, and Pramp across 6 key metrics (Real-time sync, Sandboxed execution, Paste-burst detection, Resume-JD matching, AI Executive Summary, P2P prep).
- **Purpose**: Highlights your unique market differentiators and core innovations.

### 5. 🛡️ Anti-Cheat Intelligence & Behavioral Biometrics
- **Visual**: Graphical breakdown of paste-burst chunk measurement, typing-cadence interval biometrics, tab/focus loss events, and code originality similarity checking.
- **Purpose**: Showcases the core AI/ML innovation and anti-cheating rigor of CodeMeet AI.

---

## 💡 Summary of Complete Scope

| Scope Category | Total Count |
| :--- | :--- |
| **Web Application Pages / Routes** | **16 Pages** |
| **Presentation / Blueprint Slides** | **5 Key Architectural Slides** |
| **Total Comprehensive Touchpoints** | **21 Structured Flow Points** |
