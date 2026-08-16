# CodeMeet AI 🚀

CodeMeet AI is an enterprise-grade, real-time technical interview and practice platform. It combines collaborative coding, low-latency video conferencing, advanced AI-driven grading, and strict anti-cheat telemetry to create the ultimate sandbox for software engineering assessments.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen)

## ✨ Core Features

* **Real-Time Collaboration**: Conflict-free, multi-cursor typing powered by Yjs, WebSockets, and the Monaco Editor.
* **WebRTC Video Calling**: Integrated floating audio and video widgets powered by LiveKit.
* **Collaborative Whiteboard**: Seamlessly toggle between the Code Editor and an Excalidraw canvas for System Design rounds.
* **AI Copilot & Grading**: In-editor AI suggestions during practice mode. Automated code quality grading and LLM feedback when a session ends.
* **Anti-Cheat Telemetry**: Hidden tracking for pasting massive code blocks, tab switching, and typing cadence anomalies.
* **DVR Session Replay**: A time-travel engine that allows interviewers to playback a candidate's exact keystrokes synced to a timeline.
* **Public Verified Profiles**: Candidates receive a public resume featuring Radar Charts (Recharts) mapping their system design and algorithmic skills.

## 🛠️ Tech Stack

* **Frontend**: React (Vite), Zustand (State), React Router DOM, Tailwind/Vanilla CSS.
* **Backend**: Node.js, Express v5, MongoDB (Mongoose).
* **Real-time / Video**: Socket.io, Yjs, LiveKit Server SDK.
* **Security**: Zod (Payload Validation), JWT (Authentication), Express Rate Limiter.

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/nik1062/codemeet.git
cd codemeet
```

### 2. Install Dependencies
You need to install dependencies for both the frontend and backend.
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 3. Environment Variables
Create a `.env` file in the `server` directory with the following variables:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/codemeet_ai
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
LIVEKIT_API_KEY=your_livekit_key
LIVEKIT_API_SECRET=your_livekit_secret
```

### 4. Run the Application
Start both servers simultaneously:

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

The application will be running at `http://localhost:5173`.

## 📈 Upcoming Expansion (Phases C, D, E)
Check out `EXPANSION_PLAN.md` to see the roadmap for the upcoming AI Plagiarism Detector, Custom Grading Rubrics, and Google Calendar integrations!
