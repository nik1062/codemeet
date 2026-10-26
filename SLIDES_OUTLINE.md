# CodeMeet AI — 0th Review Presentation Slides & Speaking Script
> **Document Purpose:** Complete 10-slide PowerPoint structure, bullet points, diagram recommendations, and word-for-word speaking scripts for each team member.

---

## Slide 1: Title & Team Credentials
* **Slide Title:** **CodeMeet AI**
* **Subtitle:** Next-Generation Collaborative Interview & Assessment Sandbox with Anti-Cheat Telemetry, Keystroke DVR Replay & AI Cognitive Evaluation
* **Details to Include:**
  * Project Type: Final Year Capstone Project (B.Tech / B.E.)
  * Team Members & Roll Numbers
  * Project Guide & Department Name
* **Assigned Speaker:** Member 1
* **Speaking Script:**
  > *"Good morning, respected panel members and project guide. Today, our team is presenting CodeMeet AI—an enterprise-grade collaborative interview and assessment platform designed from first principles for the modern software engineering recruitment landscape."*

---

## Slide 2: Problem Statement & Motivation
* **Slide Title:** The Post-ChatGPT Technical Interview Crisis
* **Key Bullet Points:**
  * **Tool Fragmentation:** Interviewers juggle 3–4 disjointed tools (Zoom, CoderPad, Excalidraw, and Google Sheets).
  * **The Generative AI Crisis:** Candidates can prompt ChatGPT on secondary devices and paste full solutions in seconds.
  * **Subjective Evaluation:** Evaluation is prone to interviewer fatigue, cognitive bias, and inconsistent scoring criteria.
  * **Zero Auditability:** Hiring committees only see static final code snapshots with no visibility into how the code was formulated.
* **Assigned Speaker:** Member 1
* **Speaking Script:**
  > *"Technical recruitment today is broken. Interviewers are forced to juggle Zoom for video, CoderPad for code, and Miro for system design. More critically, with tools like ChatGPT, candidates easily paste solutions in seconds. Traditional platforms only check if unit tests pass—they cannot verify whether the candidate actually understood the algorithm or pasted it from an LLM. CodeMeet AI solves this by unifying tools and capturing the entire problem-solving journey."*

---

## Slide 3: Literature Survey & Competitor Gaps
* **Slide Title:** Literature Survey & Research Gaps
* **Visual/Content:** Competitor Comparison Table (from `LITERATURE_SURVEY.md`)
  * HackerRank/LeetCode: Asynchronous, no live video, no anti-cheat cadence tracking.
  * CoderPad: Expensive, audio-only, lacks built-in vector whiteboards and AI evaluation rubrics.
  * Zoom + Google Docs: High bandwidth, no code execution, zero auditability.
* **Assigned Speaker:** Member 1
* **Speaking Script:**
  > *"In our literature survey, we analyzed platforms like HackerRank, CoderPad, and Zoom. As shown in our comparison matrix, existing solutions evaluate static output rather than the temporal coding process. Furthermore, research by Shapiro et al. and Ullah et al. shows that combining Conflict-free Replicated Data Types with keystroke dynamics allows us to achieve seamless concurrency while detecting malpractice."*

---

## Slide 4: Objectives & Scope
* **Slide Title:** Project Objectives & Scope
* **Key Bullet Points:**
  * **Sub-50ms Multi-Cursor Sync:** Monaco Editor integration powered by Yjs CRDTs.
  * **In-Browser WebRTC Video:** Low-latency video/audio using LiveKit SFU (Selective Forwarding Unit).
  * **System Design Whiteboard:** Seamless Excalidraw vector drawing canvas.
  * **Anti-Cheat Sentinel:** Silent monitoring of paste payload size, typing cadence, and tab blurs.
  * **Keystroke DVR Replay:** Delta-based time-travel engine storing 1-hour sessions in $\approx 80\text{ KB}$.
  * **Automated AI Grading:** Multi-rubric candidate scorecards and radar charts exported as PDFs.
* **Assigned Speaker:** Member 1
* **Speaking Script:**
  > *"Our primary objective is to create a zero-install, single-page application that provides a high-performance code editor, video conferencing, system design whiteboards, deep anti-cheat telemetry, and instant AI-driven scorecards upon interview conclusion."*

---

## Slide 5: System Architecture & Data Flow
* **Slide Title:** System Architecture & Communication Pipeline
* **Visual/Content:** Architecture Block Diagram (from `ARCHITECTURE.md`)
  * Client Tier (React 18 + Monaco + LiveKit + Excalidraw).
  * Communication Tier (Socket.io + LiveKit SFU + Express 5 Gateway).
  * Persistence & AI Tier (MongoDB Atlas + LLM Evaluation Service).
* **Assigned Speaker:** Member 2
* **Speaking Script:**
  > *"I will now present our system architecture. The frontend is built with React 18, utilizing Zustand for local state and Yjs for shared document state. For video conferencing, instead of routing heavy video through Node.js, we employ LiveKit SFU, which forwards media streams with sub-100ms latency. All persistent data—including sessions, custom rubrics, and keystroke deltas—is stored in MongoDB."*

---

## Slide 6: Real-Time Synchronization (Yjs CRDTs)
* **Slide Title:** Concurrency Control: Why CRDTs over OT?
* **Key Bullet Points:**
  * **Operational Transformation (OT) Limitations:** Requires a central server to sequence all operations; vulnerable to packet re-ordering.
  * **Yjs CRDT Advantage:** Every character has a mathematically unique Lamport timestamp `[client_id, clock]`.
  * **Guaranteed Convergence:** Edits can arrive in any order and all clients converge to the exact same document without file locking.
* **Assigned Speaker:** Member 2
* **Speaking Script:**
  > *"A critical technical challenge was ensuring two people can type simultaneously without merge conflicts. Instead of basic socket broadcasts or Operational Transformation, we implemented Yjs, an advanced Conflict-free Replicated Data Type. Yjs assigns Lamport timestamps to every character operation, mathematically guaranteeing document consistency across all peers even under high network latency."*

---

## Slide 7: Behavioral Anti-Cheat Telemetry & Keystroke DVR
* **Slide Title:** Behavioral Telemetry & Keystroke DVR Time-Travel
* **Key Bullet Points:**
  * **Paste Interceptor:** Flags paste events exceeding $50$ characters with timestamps.
  * **Cadence Anomaly:** Flags typing velocity spikes ($>800\text{ CPM}$) that indicate script/macro injection.
  * **Tab-Switch Sentinel:** Records the frequency and duration of window blur events.
  * **Keystroke DVR Replay:** Records character-level deltas. Enables timeline scrubbing at $0.5\times, 1\times, 2\times, 5\times$ to audit the candidate's exact line-by-line thought process.
* **Assigned Speaker:** Member 3
* **Speaking Script:**
  > *"To protect assessment integrity without invasive spyware, we engineered a behavioral telemetry engine. It silently tracks paste sizes, typing velocity anomalies, and tab switching to calculate an objective Integrity Score. In addition, our Keystroke DVR records character-level insert and delete deltas. Interviewers can drag a playback scrubber to watch the candidate's exact code evolution, reducing cloud storage by 99% compared to traditional video recordings."*

---

## Slide 8: Backend Architecture, Security & AI Rubrics
* **Slide Title:** Backend Services, Security & AI Evaluation
* **Key Bullet Points:**
  * **Controller-Service Architecture:** Modular services for Auth, Sessions, Reports, and AI.
  * **Dual-Token JWT Security:** 15-minute Access Token + 7-day Refresh Token rotation.
  * **Zod & Rate Limiting:** Runtime payload validation and IP-based brute-force prevention.
  * **Custom Rubric Engine:** Weighted scoring (Code Quality, Algorithmic Complexity, Communication) compiled into printable PDF reports with radar charts.
* **Assigned Speaker:** Member 4
* **Speaking Script:**
  > *"On the backend, we followed clean architectural separation between route controllers and business services. We implemented dual-token JWT authentication with automatic Axios refresh interceptors and Zod validation. When an interview ends, our AI engine assesses the code against custom rubrics weighted by the interviewer, generating an official PDF report complete with Recharts skill radar visualizations."*

---

## Slide 9: Work Breakdown Structure (Module Allocation)
* **Slide Title:** Work Breakdown Structure (WBS) & Team Roles
* **Visual/Content:** Team Member Responsibility Matrix (from `STRUCTURE.md`)
  * Member 1: Frontend Workspace UI & Whiteboard Integration.
  * Member 2: Real-Time CRDT Sync & LiveKit WebRTC Streaming.
  * Member 3: Anti-Cheat Telemetry Sentinel & Keystroke DVR Player.
  * Member 4: Backend REST APIs, Security, AI Rubrics & PDF Export.
* **Assigned Speaker:** Member 4
* **Speaking Script:**
  > *"Our project is divided into four cleanly decoupled modules. Member 1 leads the frontend workspace and whiteboard; Member 2 manages the real-time CRDT and WebRTC media layer; Member 3 oversees the telemetry heuristics and DVR playback engine; and Member 4 directs backend security, database persistence, and the AI rubric pipeline."*

---

## Slide 10: Milestones, Feasibility & Conclusion
* **Slide Title:** Project Roadmap, Feasibility & Conclusion
* **Key Bullet Points:**
  * **Phase 1 (Complete):** Core architecture, Yjs Monaco editor, and LiveKit WebRTC video.
  * **Phase 2 (In Progress):** Anti-cheat telemetry, DVR playback scrubbing, and dual-token auth.
  * **Phase 3 (Upcoming):** Multi-interviewer room mesh, calendar sync, and plagiarism detection.
  * **Feasibility:** Technically validated, open-source stack, ultra-low server resource footprint.
* **Assigned Speaker:** All Members / Member 4
* **Speaking Script:**
  > *"To conclude, CodeMeet AI provides a robust, tamper-evident, and all-in-one assessment platform. Our core real-time editor and video conferencing are already operational. We are now finalizing telemetry heuristics and DVR scrubbing. Thank you, respected panel, and we now welcome your questions."*
