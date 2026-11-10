# CodeMeet AI — Testing & Debugging Plan (Tomorrow's Phase)

> **Target Goal:** End-to-end multi-role verification, live telemetry calibration, compiler stress-testing, and viva demo rehearsal.

---

## 🚀 Setup & Environment Readiness

Before starting the interactive tests, start both services:

```bash
# 1. Start MongoDB (if not running as a Windows service)
# Verify MongoDB connection:
mongosh "mongodb://127.0.0.1:27017/codemeet_ai" --eval "db.stats()"

# 2. Reset and seed fresh sample data:
cd server
npm run seed

# 3. Start Backend API & Socket Server (Terminal 1):
npm start
# Server runs on: http://localhost:5000

# 4. Start Frontend Client (Terminal 2):
cd ../client
npm run dev
# Frontend runs on: http://localhost:5173
```

---

## 📋 Step-by-Step Testing & Debugging Checklist

### Phase 1: Multi-Role Dual-Window Simulation

- ** Window A (Interviewer): Open Google Chrome at `http://localhost:5173/login`.**
  - Log in with: `interviewer@codemeet.ai` / `password123`.
  - Open the active session: `Clean SDE-2 Assessment` (or create a new session).
- [ ] **Window B (Candidate):** Open Chrome Incognito or Microsoft Edge at `http://localhost:5173/room/<sessionId>`.
  - Log in with: `candidate@codemeet.ai` / `password123`.
- [ ] **Candidate Consent Verification:**
  - Verify the Consent Modal blocks room entry until candidate checks "I understand & consent" and clicks "Enter Room".
- [ ] **Role-Based UI Separation:**
  - **Candidate Screen:** Confirm header displays green **"Submit Solution"** button. Confirm reviewer anti-cheat signals are hidden.
  - **Interviewer Screen:** Confirm header displays red **"End & Generate Report"** button, live participant counter, and reviewer controls.

---

### Phase 2: Real Compiler Sandbox Verification

Test code execution directly from the live Monaco editor:

- [ ] **Python 3.11 Execution:**
  - Type in editor:
    ```python
    def two_sum(nums, target):
        lookup = {}
        for i, num in enumerate(nums):
            if target - num in lookup:
                return [lookup[target - num], i]
            lookup[num] = i
        return []

    print("Two Sum Real Output:", two_sum([2, 7, 11, 15], 9))
    print("Multiplication Check:", 25 * 4)
    print("hello world!")
    ```
  - Click **"Run Code"**.
  - **Expected:** Terminal outputs `Two Sum Real Output: [0, 1]` and `Multiplication Check: 100` with badge `[Real Sandbox Engine] (Execution time: ~150ms)`.
- [ ] **JavaScript / Node.js Execution:**
  - Change language dropdown to `javascript`.
  - Type: `console.log("Squares:", [1, 2, 3, 4].map(x => x * x));`
  - Click **"Run Code"**.
  - **Expected:** Output `Squares: [ 1, 4, 9, 16 ]`.
- [ ] **Runtime Error Handling:**
  - Introduce an intentional error: `raise ValueError("Test boundary failure")`.
  - **Expected:** Clean Python traceback rendered in console without server crash.
- [ ] **Infinite Loop Timeout Protection:**
  - Type: `while True: pass`.
  - Click **"Run Code"**.
  - **Expected:** Triggers 4000ms guard and cleanly prints `Time Limit Exceeded: Execution took longer than 4000ms.`

---

### Phase 3: Keystroke Telemetry & Anti-Cheat Ingestion

- [ ] **Natural Human Typing:**
  - In candidate window, type normally with natural pauses and backspaces.
  - Check browser DevTools Network tab: confirm `/api/sessions/:id/telemetry/v2` or `socket.emit('telemetry:batch')` sends event batches every 3 seconds.
- [ ] **Simulated Paste Burst (Cheating Trigger):**
  - Copy a 50+ line code block from an external editor or website.
  - Paste directly into Monaco in the candidate window.
  - Switch tabs twice (`Alt+Tab` or click away to another app).
  - Return to editor.
- [ ] **Interviewer Live Alert:**
  - Confirm interviewer's telemetry indicator shows incoming signal for review.

---

### Phase 4: Collaborative Excalidraw Whiteboard Sync

- [ ] Switch to the **Whiteboard** tab in Window A (Interviewer).
- [ ] Switch to the **Whiteboard** tab in Window B (Candidate).
- [ ] Draw a system design diagram (e.g., Client -> Load Balancer -> Database) in Window A.
- [ ] **Expected:** Drawing synchronizes within 250ms onto Window B canvas in real time.
- [ ] Add an annotation from Window B; verify it appears in Window A.

---

### Phase 5: WebRTC Camera/Mic Fallbacks

- [ ] In Window B (Candidate), block camera and microphone access in browser settings (`chrome://settings/content`).
- [ ] Refresh the page.
- [ ] **Expected:** Orange **"Code-Only Mode"** banner renders with message *"Camera/mic access is disabled or unavailable"*.
- [ ] Confirm Monaco editor, compiler, chat, and whiteboard remain 100% interactive (no crashes, no blank screens).

---

### Phase 6: Session Submission, Report Generation & Export

- [ ] In Window B (Candidate), click **"Submit Solution"**.
  - Verify toast confirms: *"Your solution has been submitted for evaluation!"*
  - Verify interviewer in Window A receives socket notification: *"Candidate has submitted their solution for evaluation!"*
- [ ] In Window A (Interviewer), click **"End & Generate Report"**.
  - Browser navigates to `/room/<sessionId>/report`.
- [ ] **Verify Report Page Contents:**
  - **AI Evaluation Score & Feedback:** Rubric breakdown and time/space complexity notes.
  - **Explainable "Why this score?" Panel:** Lists structured reasons (e.g., *Paste Burst: Large paste of X characters detected at HH:MM*), with advisory disclaimer: *"Advisory only, final decision is human."*
  - **Qualitative Cards:** Problem-Solving Approach & Communication/Collaboration notes.
  - **Key Interview Milestones Timeline:** Chronological markers of join, edit, run, and submission.
- [ ] **Print / PDF Export Test:**
  - Click **"Export Report"** button.
  - In browser print preview, confirm single/multi-page A4 layout formats cleanly with dark headers hidden and crisp borders.

---

### Phase 7: Replay Timeline & Timestamped Notes

- [ ] Navigate to the session playback view: `/room/<sessionId>/playback`.
- [ ] Play replay scrubber and pause at 01:30.
- [ ] Add an interviewer note: *"Good discussion on hash map collision handling."*
- [ ] Confirm a pin icon appears on the scrubber timeline at 01:30.
- [ ] Scrub to 03:00 and click the note tag in the sidebar: verify the scrubber immediately jumps to 01:30.

---

## 🛠️ Quick Debugging Reference

| Issue                                           | Likely Cause              | Fix                                                                                                                  |
| :---------------------------------------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------- |
| `ERR_CONNECTION_REFUSED` on port 5000         | Backend not running       | `cd server && npm start`                                                                                           |
| Sandbox shows `demo mode` instead of `real` | Python not in system PATH | Verify `python --version` in terminal. Check `server/routes/execute.js` getAvailableCompilers.                   |
| Excalidraw canvas blank on reload               | Session storage reset     | Normal on unmounted canvas; whiteboard sync relays active canvas elements.                                           |
| Report says "Report already exists"             | Seed report loaded        | Seeded sessions reuse pre-generated reports. Create a brand new session from `/dashboard` to test live generation. |
| Telemetry events not showing in report          | Empty events array        | Ensure `TELEMETRY_V2=true` in `server/.env`. Test paste with >150 characters to trigger threshold.               |

---

## 🎯 Viva 5-Minute Presentation Rehearsal Flow

1. **0:00 - 1:00:** Introduce CodeMeet AI (Problem: remote technical interview cheating & poor recording tools).
2. **1:00 - 2:00:** Candidate joins with consent banner -> starts coding Two Sum -> runs code on real Python sandbox.
3. **2:00 - 3:00:** Switch to Excalidraw Whiteboard -> sketch system architecture -> demonstrate live dual-window sync.
4. **3:00 - 4:00:** Paste external snippet -> anti-cheat telemetry captures burst rate & tab switches without keylogging characters.
5. **4:00 - 5:00:** End interview -> review Post-Interview Report -> highlight "Why this score?" explainability -> export PDF.

---

## 🌟 New Era Game-Changer Add-Ons (Implementation Roadmap)

### Add-On 1: Zero-Width Prompt Watermark Trap (Anti-LLM Steganography)

- **Concept:** When a candidate copies the problem description from the left panel, the clipboard handler silently injects invisible zero-width unicode characters (`\u200B`, `\u200C`, `\u200D`) into the text.
- **Detection:** When the candidate pastes code back into Monaco, the tracker checks for the presence of these watermark characters or matches the prompt structure.
- **Significance:** Detects ChatGPT/Claude usage without invading candidate privacy or requiring kernel-level spyware.

### Add-On 2: Cognitive Effort Heatmap on Replay Scrubber

- **Concept:** Transform the flat playback progress bar into a color-banded activity heatmap:
  - 🟢 **Green (Fluent Progress):** Consistent human typing cadence (80–250ms IKI).
  - 🟡 **Yellow (Cognitive Debugging):** Active corrections, backspace bursts, multi-line jumps.
  - 🔴 **Red (Anomaly Spikes):** 150+ character paste events or 3-minute tab-blur intervals.
- **Significance:** Allows technical hiring managers to evaluate 45-minute interviews in under 60 seconds by jumping directly to red markers.

### Add-On 3: Multimodal Gemini Vision System Design Grader

- **Concept:** In the Excalidraw Whiteboard tab, add an **"Analyze System Architecture"** button.
- **Pipeline:** Exports the canvas to PNG -> sends to Gemini 1.5 Flash Vision -> evaluates architectural robustness:
  - Identifies load balancers, caching layers (Redis), queues (Kafka), database replication.
  - Flags Single Points of Failure (SPOF) and un-sharded databases.
  - Returns a 3-point architectural feedback card in the sidebar.
- **Significance:** Expands CodeMeet AI beyond simple LeetCode algorithms into senior-level System Design engineering.

### Add-On 4: Autonomous "AI Co-Interviewer" Mode (Dynamic Voice Follow-ups)

- **Concept:** When no human interviewer is present, the AI acts as an autonomous screener:
  - Uses the Web Speech API (TTS) to verbally ask: *"I noticed your solution uses nested loops with O(N²) time complexity. How could you reduce this to linear time using extra space?"*
  - Captures candidate audio via Web Speech Recognition (STT) and evaluates their verbal conceptual understanding.
- **Significance:** Bridges the gap between passive code test platforms and autonomous AI technical screening.

---

## 🏢 Market-Required Enterprise Pages (Platform Expansion)

To make CodeMeet AI completely match and exceed enterprise leaders (HackerRank Enterprise, Karat, Byteboard, Codility), here are the 5 recommended pages to add:

### 1. Hiring Committee Debrief & Candidate Comparison Room (`/room/:id/debrief`)

- **Market Need:** In FAANG and top tech companies, hiring decisions are never made by one person. An interview ends in a **Debrief Committee** where 2–3 engineers compare candidates, review notes, and vote.
- **Page Features:**
  - Blind voting cards: `Strong Hire` | `Hire` | `Lean Hire` | `No Hire`.
  - Side-by-side radar chart comparing Algorithm Efficiency, Code Cleanliness, System Design, and Communication.
  - Consensus summary with final offer recommendation.

### 2. Candidate Practice & System Readiness Sandbox (`/practice`)

- **Market Need:** Top platforms give candidates a self-serve warmup area before the real interview.
- **Page Features:**
  - Hardware check: Microphone meter, webcam preview, browser compatibility check.
  - 3 practice warm-up algorithm questions with the Monaco editor and AI Mentor hints.
  - Demystifies the keystroke dynamics telemetry: shows candidates exactly what data is captured (timing only, zero character logging).

### 3. Visual Custom Rubric & Question Weighting Builder (`/rubrics`)

- **Market Need:** HR teams require custom evaluation rubrics tailored to different engineering seniority levels (Junior vs. Senior vs. Staff).
- **Page Features:**
  - Drag-and-drop criteria cards (e.g. *Concurrency Safety*, *Big-O Optimization*, *Error Handling*).
  - Weight percentage sliders (must total 100%).
  - Pre-built industry templates: *SDE-1 Algorithms*, *SDE-2 Distributed Systems*, *Frontend React Architecture*.

### 4. Enterprise Talent Pool & Candidate Leaderboard (`/candidates`)

- **Market Need:** Recruiters need a high-level candidate management table to filter hundreds of applicants across all interview rounds.
- **Page Features:**
  - Searchable, filterable candidate table with filters: Language, Overall Score, Integrity/Risk Status (`Verified Clean` vs `Flagged for Review`), Experience.
  - Quick action to export shortlist to CSV or simulate ATS webhook push (Greenhouse / Lever).

### 5. AI Fairness & Telemetry Audit Compliance Log (`/compliance`)

- **Market Need:** In 2026, the **EU AI Act** and NYC Local Law 144 mandate that automated employment decision tools maintain explainable, non-discriminatory audit logs.
- **Page Features:**
  - Compliance checklist badge: *Zero Biometric Storage*, *Advisory-Only Human-in-the-Loop*, *Non-Discrimination Cadence Analysis*.
  - An append-only audit log detailing every AI evaluation request, latency, model used, and reviewer sign-off.
  - This single page completely disarms examiner questions about AI bias and ethical liability!

### 6. SuperAdmin Command Center & Platform Governance (`/admin`)

- **Market Need:** Platform operators require master visibility across all tenant companies, server performance, security alerts, and system-wide telemetry.
- **Page Features:**
  - **Live Infrastructure Metrics:** Real-time server uptime, active WebSocket connection counters, MongoDB collection statistics, and local compiler sandbox process telemetry.
  - **Organization & Tenant Manager:** Overview of all registered organizations (e.g., *Meta Infrastructure*, *Google Cloud*), active candidate quotas, member seat counts, and plan tiers.
  - **Global Anti-Cheat Security Sentinel:** Platform-wide live event feed of every detected paste burst or cadence anomaly across all active company interview rooms.
  - **User Governance:** Central table of all users with search, role elevation (`candidate` ➔ `interviewer` ➔ `org_admin` ➔ `super_admin`), and account suspension toggles.

### 7. Take-Home Timed Coding Assessments Portal (`/assessments`)

- **Market Need:** In addition to synchronous live interviews, companies screen candidates asynchronously with take-home coding challenges before inviting them to a live call.
- **Page Features:**
  - **Timed Asynchronous Assessment Room:** 90-minute countdown timer with automatic solution submission upon timer expiry.
  - **Monaco Environment with Anti-Cheat Ingestion:** Evaluates typing cadence, burst metrics, and paste sizes even during solo take-home assessments.
  - **Hidden & Public Test Cases:** Evaluates student solutions against edge cases and calculates an algorithmic correctness score automatically.

---

## 🗺️ Tomorrow's Execution Phasing & Route Additions

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CODEMEET AI ROUTE MAP                           │
├─────────────────────────┬──────────────────────────┬───────────────────┤
│ CANDIDATE PORTAL        │ RECRUITER PORTAL         │ PLATFORM ADMIN    │
├─────────────────────────┼──────────────────────────┼───────────────────┤
│ /practice (Mock AI Prep)│ /dashboard (Sessions)    │ /admin (Command)  │
│ /assessments (Take-Home)│ /candidates (Talent CRM) │ /compliance (EU)  │
│ /room/:id (Live Studio) │ /rubrics (Rubric Studio) │                   │
│                         │ /debrief/:id (Voting)    │                   │
│                         │ /room/:id/report (Audit) │                   │
└─────────────────────────┴──────────────────────────┴───────────────────┘
```

### Tomorrow's Step-by-Step Implementation Flow:

1. **Morning Phase (Testing & Verification):**
   - Run the 7-phase checklist in this document (Dual-window test, Real compiler verification, Telemetry paste alert, Excalidraw sync).
2. **Midday Phase (Admin & Candidate Expansion):**
   - Build **The SuperAdmin Command Center (`/admin`)** with live health metrics and tenant overview.
   - Build **The Candidate Practice & Hardware Diagnostics Hub (`/practice`)** with Gemini AI mock interview.
3. **Afternoon Phase (Recruiter CRM & Debrief):**
   - Build **Candidate Talent CRM & Kanban Pipeline (`/candidates`)**.
   - Build **Hiring Committee Debrief & Blind Voting Room (`/debrief/:id`)**.
4. **Wrap-up Phase (Compliance & Take-Home):**
   - Build **AI Fairness & Telemetry Compliance Log (`/compliance`)**.
   - Build **Take-Home Coding Assessment View (`/assessments`)**.
