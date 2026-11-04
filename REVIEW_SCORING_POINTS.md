# 🎓 CodeMeet AI — Academic Review Defense & Scoring Blueprint

> **Document Purpose:** Comprehensive preparation guide for final-year project reviews, panel viva examinations, and technical demonstrations. Designed to maximize marks across Architecture, Concurrency, Security, Machine Learning integration, and Live Demonstration.

---

## ⏱️ 1. Two-Minute Project Pitch (Elevator Speech)

> *"Good morning, respected panel members and project guides. Today, our team presents **CodeMeet AI**—an enterprise-grade collaborative interview and technical assessment platform engineered from first principles to solve recruitment's post-ChatGPT integrity crisis.*
>
> *Traditional technical hiring is severely broken: interviewers juggle Zoom for video, CoderPad for code, Excalidraw for system design, and Google Sheets for scoring. Worse, with generative AI and secondary monitors, candidates can copy-paste LLM solutions in seconds while standard platforms only check static pass/fail unit tests.*
>
> *CodeMeet AI unifies this entire workflow into a browser-native single-page application. We implement **Conflict-free Replicated Data Types (CRDTs via Yjs)** over WebSockets for conflict-free multi-cursor code synchronization, embed **LiveKit WebRTC SFU** for ultra-low latency video, and deploy client-side **behavioral anti-cheat telemetry** tracking typing cadence, paste-bursts, and window blurs without invasive spyware.*
>
> *Upon session completion, character deltas are serialized into a lightweight **Keystroke DVR Replay Engine** (~80 KB per hour), and an **AI Evaluation Engine** grades candidate submissions against interviewer-defined custom weighted rubrics alongside a **token-based Plagiarism Detection Engine**. CodeMeet AI transforms technical recruitment from subjective guesswork into an objective, tamper-evident science."*

---

## 🏆 2. Top 10 Talking Points Reviewers Reward

1. **Mathematical Concurrency Guarantee (CRDTs over OT):** Emphasize that Yjs guarantees mathematical state convergence under out-of-order packet delivery using Lamport clocks `[client_id, clock]`, avoiding the central sequencing bottleneck of Operational Transformation.
2. **Behavioral Telemetry vs. Spyware (Privacy-First Integrity):** We avoid invasive camera eye-tracking or background screen recording. Instead, we analyze passive client-side keystroke cadence (Kundu et al., IEEE IJCB 2024), paste-burst payloads, and tab-switch anomalies.
3. **99.9% Storage Reduction via Keystroke DVR:** Video recordings consume ~500 MB to 1 GB per hour per candidate. Our Keystroke DVR delta serialization records 1 hour of typing in **~80 KB**, allowing instant timeline scrubbing and tamper-evident auditability.
4. **Synchronized Dual Scrubber:** A single timeline slider synchronously drives both the line-by-line code reconstruction and the recorded WebRTC video playback with variable speed multipliers (0.5x to 5x).
5. **Cross-Database Plagiarism Engine:** Not just LeetCode strings—our engine tokenizes code into 3-line structural windows, cross-referencing against Question Bank reference solutions, standard canonical patterns, and other candidates' historic submissions.
6. **Interviewer-Weighted Custom Rubrics:** Evaluators define scoring dimensions (e.g. 40% Algorithm Correctness, 30% Efficiency, 30% Cleanliness). The LLM prompt and fallback heuristic compute explicit per-criterion grades with weighted point reconciliation.
7. **Production Multi-Participant RBAC:** Support for 3 distinct room roles: Lead Interviewer (full permissions + remote lock), Candidate (editor access + execution), and Observer (read-only Monaco editor with UI banner overlay).
8. **Stateless Dual-Token JWT Security:** Short-lived 15-minute access tokens paired with 7-day refresh tokens rotated via Axios response interceptors and IP-based Express rate limiters.
9. **Zero-Dependency Calendar & Email Automation:** Google Calendar event generator (RFC 5545 iCalendar + Web URL) and an environment-configurable email dispatcher with dev console fallback cards.
10. **Clean Architectural Decoupling:** Strict Controller-Service-Repository separation in Express 5, Zustand for client state, and comprehensive Node.js `--test` unit test suites covering telemetry, grader consensus, calendar, email, and plagiarism.

---

## ⚙️ 3. Technical Choice Justifications

| Technology | Selected Over | Academic & Engineering Justification |
| :--- | :--- | :--- |
| **Yjs (CRDTs)** | Operational Transformation (OT) / Raw Sockets | OT requires a central server to arbitrate and sequence every character operation; network latency causes desynchronization. CRDTs are mathematically commutative and converge deterministically even in peer-to-peer or offline conditions. |
| **LiveKit SFU** | Mesh WebRTC / Janus / Kurento | Mesh WebRTC requires $N \times (N-1)$ connections, crashing candidate bandwidth when >2 people join. LiveKit Selective Forwarding Unit (SFU) routes media with sub-100ms latency while keeping client upload bandwidth at a flat 1x stream. |
| **Monaco Editor** | CodeMirror / Ace Editor | Monaco is the exact battle-tested editor engine powering Visual Studio Code. It provides native Language Server Protocol (LSP) diagnostics, AST tokenization, minimap, bracket pairing, and seamless Vim keybindings. |
| **Zustand** | Redux Toolkit / Context API | Redux introduces immense boilerplate (actions, reducers, dispatchers). Context API causes unnecessary re-renders of the entire editor tree on high-frequency keystrokes. Zustand provides lightweight, unopinionated selective subscriptions. |
| **Zod** | Joi / Yup / Manual validation | TypeScript/JavaScript schema validation that parses and validates payloads at runtime boundaries with zero runtime dependencies and automatic type inference. |
| **Dual-Token Auth** | Stateful Sessions / Single JWT | Single JWTs cannot be revoked without DB lookups on every request. Stateful sessions fail in distributed horizontal scaling. Dual-token provides 15-minute exposure window with silent cookie-based token rotation. |

---

## 🎬 4. Live Demonstration Script (Step-by-Step)

```mermaid
flowchart LR
    A["1. Dashboard & Org"] --> B["2. Create Session + Rubrics"]
    B --> C["3. Live Room (Multi-Role)"]
    C --> D["4. Telemetry & Execution"]
    D --> E["5. End & Report Generation"]
    E --> F["6. DVR Time-Travel Replay"]
```

1. **Step 1: Dashboard & Organization Workspace (`/dashboard` & `/org`)**
   - Show the Linear Obsidian Slate dark theme.
   - Click **"Team & Org"** in the top navigation bar.
   - Show active organization members, copy the invite code (`ACME2026`), and demonstrate inviting a new interviewer/observer with automated role assignment.
2. **Step 2: Session Creation with Custom Rubrics (`/sessions/create`)**
   - Enter candidate name and email.
   - Select the **"Data Structures & Algorithms"** preset.
   - Modify weights (e.g. 50% Correctness, 25% Quality, 25% Efficiency). Show the real-time weight validator turn green at 100%.
   - Check **"Sync to Google Calendar"** and click **"Launch Session & Link"**.
3. **Step 3: Multi-Participant Live Room (`/room/:id`)**
   - Point out the status indicators: WebSocket connected, 45-minute countdown timer, Interview mode indicator.
   - Show the **Multi-Track Video Grid**: Interviewer and Candidate tiles with role badges.
   - Click **"+ Add Participant"** to dynamically bring in an **Observer**.
   - Use the **"My Role"** perspective switcher in the header to switch to **"Observer"**—immediately demonstrate that Monaco editor switches to view-only mode with the amber warning banner!
4. **Step 4: Real-Time Coding & Sandbox Execution**
   - Switch back to Candidate role.
   - Run the Python Two Sum code. Show the terminal execution dock output (`[Docker Sandbox stdout]: Execution successful. Test Cases: 3/3 PASS`).
   - Switch tabs to the collaborative **Whiteboard (Excalidraw)** to illustrate system architecture diagramming.
5. **Step 5: End Session & AI Assessment Report (`/room/:id/report`)**
   - Click **"End & Generate Report"**.
   - Show the **Overall Score (88/100)** and **Grader Consensus** badge.
   - Highlight the **Custom Rubric Breakdown**: Point out how each criterion (Correctness, Quality, Efficiency) received its individual score, attainment bar, and weighted contribution!
   - Highlight the **Plagiarism & Code Authenticity Card**: Show the 14% similarity rating, sources scanned count (18), and flagged canonical LeetCode structural section.
   - Click **"Export PDF"** to demonstrate printer-ready executive evaluation reporting.
6. **Step 6: Keystroke & Video DVR Replay (`/playback/:id`)**
   - Navigate to `/playback/:id`.
   - Hit **Play**: show the timeline slider advancing while code updates character-by-character and the interview video plays in lockstep.
   - Click an anomaly dot on the timeline (`Paste Detected (48 chars)`) to demonstrate instant time-travel scrubbing.
   - Change speed to **2x** and **5x** to showcase rapid review capability for hiring managers.

---

## ❓ 5. 15 Likely Reviewer Questions & Model Answers

### Q1: How does your real-time editor handle concurrent edits without conflict?
> **Answer:** We use Yjs, a Conflict-free Replicated Data Type (CRDT). Every character insertion is assigned a unique Lamport timestamp `[clientID, clock]`. When concurrent operations occur at the same index, Yjs sorts them deterministically by client ID. Convergence is mathematically guaranteed across all peers without file locks.

### Q2: Why not just use Operational Transformation (OT) like Google Docs?
> **Answer:** OT requires a central authoritative server to sequence all operations in a strict linear order. If network packets arrive out of order, the document can corrupt. CRDTs are commutative, associative, and idempotent—operations can arrive in any order and clients still converge identically.

### Q3: How do you detect if a candidate is cheating with ChatGPT?
> **Answer:** We monitor multi-dimensional behavioral telemetry:
> 1. Large paste payloads (>50 characters in <50ms)
> 2. Typing cadence velocity anomalies (>800 characters per minute)
> 3. Window blur / tab switch frequency and duration
> These are recorded in our Keystroke DVR and surfaced as assistive signals on the final report.

### Q4: Does your telemetry violate candidate privacy or record their webcam?
> **Answer:** No. We follow a privacy-first research framework (Kundu et al., IEEE IJCB 2024). We analyze interaction timings, boundary pauses, and paste event sizes. We do not install root certificates, take background screenshots, or deploy invasive surveillance spyware.

### Q5: How does your plagiarism detection differ from LeetCode or MOSS?
> **Answer:** Traditional tools compare static final strings against public repos. CodeMeet AI uses 3-line sliding token windows to detect structural equivalence, cross-referencing Question Bank starter solutions, standard canonical implementations, and historic submissions from other candidates across past sessions.

### Q6: How does the AI rubric grading work?
> **Answer:** The interviewer defines weighted criteria at session creation (e.g. 40% Correctness, 30% Cleanliness, 30% Efficiency). Our AI service submits the code and criteria to Google Gemini 1.5 Flash in JSON mode, prompting for individual scores and feedback per criterion. A weighted reconciliation formula computes the final score.

### Q7: What happens if the Gemini API key expires or is throttled?
> **Answer:** The system features an automatic heuristic fallback engine. It parses the AST for optimal patterns (hash maps, single loops, docstrings) and computes criterion-specific scores and feedback dynamically, ensuring zero downtime during live interviews.

### Q8: How is the Keystroke DVR stored without overwhelming database storage?
> **Answer:** We record character-level insert/delete deltas rather than saving full video frames. A 1-hour coding session produces approximately 1,500 to 2,500 keystroke deltas, totaling **~80 KB of JSON data**, compared to ~1 GB for MP4 video recording—a 99.9% reduction.

### Q9: How are roles enforced in the multi-participant room?
> **Answer:** Room members are categorized as Lead Interviewer, Candidate, or Observer. Observers receive WebRTC receive-only media grants (`canPublish: false`) and their Monaco editor instance is locked via `readOnly: true` with a persistent top notification banner. Lead interviewers can toggle edit permissions dynamically via WebSockets.

### Q10: How do you prevent brute-force attacks on your API?
> **Answer:** We implement dual-token JWT authentication with IP-based rate limiting via `express-rate-limit`. Sensitive routes such as `/api/auth` (100 req/15min), `/api/ai` (20 req/min), and `/api/organizations` are strictly throttled.

### Q11: How does your calendar integration work without paid enterprise APIs?
> **Answer:** We generate zero-dependency Google Calendar Web Intent URLs containing pre-filled event parameters and the direct room link. Additionally, our calendar service compiles RFC 5545 compliant `.ics` iCalendar payloads compatible with Apple Calendar, Outlook, and Google Calendar.

### Q12: How are email notifications dispatched?
> **Answer:** Our email service checks environment variables for SMTP or Resend credentials. If unconfigured in local development, it gracefully routes notifications through a dedicated console logger that prints structured notification cards without crashing the session pipeline.

### Q13: Can CodeMeet AI scale horizontally across multiple servers?
> **Answer:** Yes. REST routes are stateless thanks to JWT authentication. Media routing is offloaded to LiveKit SFU instances. For multi-node WebSocket and Yjs synchronization, Redis Pub/Sub adapters can be attached to Socket.io with zero changes to business logic.

### Q14: How does your consensus grading service prevent AI hallucinations?
> **Answer:** Based on CodEv research (IEEE BigData 2024), when `GRADER_CONSENSUS=true`, the system runs 3 parallel evaluations, calculates the score spread, and outputs the median score. If the spread exceeds 15 points, it flags a "Low Grader Agreement" warning on the report for human reviewer attention.

### Q15: What database did you choose and why?
> **Answer:** MongoDB (via Mongoose). Technical interview sessions, telemetry batches, rubric configurations, and AI report JSON objects are inherently semi-structured and document-oriented. MongoDB provides native nested indexing for session telemetry events and rapid schema evolution.

---

## ⚠️ 6. Limitations & Future Scope

### Current Limitations:
1. **Mock Code Execution Sandbox:** Code execution currently simulates a Judge0 Docker container output rather than dispatching to an isolated remote Linux kernel cgroup sandbox.
2. **LiveKit Cloud Credentials:** In local development without active LiveKit Cloud API keys, video runs on a high-fidelity native mock multi-track grid.
3. **Plagiarism Corpus Size:** The current plagiarism corpus cross-references built-in canonical algorithms, database questions, and local historic sessions; it does not crawl millions of public GitHub repositories in real time.

### Future Scope:
1. **Judge0 / eBPF Sandbox:** Deploy isolated Docker containers with gVisor or Firecracker microVMs for multi-language execution under CPU/memory limits.
2. **Audio/Video Emotion & Stress Analysis:** Passive vocal cadence and pause analysis during candidate explanations to assist in assessing communication clarity.
3. **Automated Proctoring AI Avatar:** An autonomous AI interviewer avatar capable of conducting first-round technical screenings over WebRTC voice.
4. **Git Version Control Integration:** Direct commit and push to candidate GitHub repositories upon session completion.

---

## 📅 7. Semester-Wise Engineering Timeline

```mermaid
gantt
    title CodeMeet AI Semester Engineering Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Inception
    Literature Review & Problem Formulation :done, p1, 2026-08-01, 2026-08-25
    Architecture & Tech Stack Finalization   :done, p2, 2026-08-26, 2026-09-15
    section Phase 2: Core Engine
    Yjs CRDT Editor & Monaco Integration     :done, p3, 2026-09-16, 2026-10-05
    Socket.io Signaling & LiveKit WebRTC     :done, p4, 2026-10-06, 2026-10-25
    section Phase 3: Telemetry & Integrity
    Behavioral Cadence & Anti-Cheat Sentinel :done, p5, 2026-10-26, 2026-11-10
    Plagiarism Engine & Custom Rubrics       :done, p6, 2026-11-11, 2026-11-25
    section Phase 4: Collaboration & Replay
    Multi-Participant Video Grid & RBAC      :done, p7, 2026-11-26, 2026-12-10
    Keystroke DVR Time-Travel Replay         :done, p8, 2026-12-11, 2026-12-25
    section Phase 5: Enterprise & Defense
    Org Management & Calendar/Email Service  :done, p9, 2026-12-26, 2027-01-15
    Comprehensive Testing & Final Defense    :active, p10, 2027-01-16, 2027-01-30
```
