# Changelog

## Phase 1 - Demo-breaking bugs

### Changed
- `client/src/App.jsx`:
  - Added routes: `<Route path="/room/:id" element={<LiveRoomPage />} />`, `<Route path="/room/:id/lobby" element={<LiveRoomPage />} />`, and `<Route path="/room/:id/report" element={<ReportPage />} />` while preserving existing `/room/demo` routes.
- `client/src/pages/LiveRoomPage.jsx`:
  - Extracted dynamic `id` from `useParams()` (`sessionId = id || 'demo'`).
  - Replaced hardcoded session ID `'204'` in room title banner, behavior telemetry tracker, code editor room prop, and report generation request.
  - Added real-time Socket.io connection with room join (`socket.emit('join-room', { roomId: sessionId, user })`) and connection status synchronization with Zustand store.
- `client/src/pages/ReportPage.jsx`:
  - Updated session ID resolution from route params (`id || sessionId || '204'`) so reports load correctly for real session IDs.
- `client/src/components/LiveRoom/CodeEditor.jsx`:
  - Added dynamic `roomId` prop to replace hardcoded `'codemeet-room-204'` room name.
- `client/src/pages/DashboardPage.jsx`:
  - Fixed "Copy Link" button to use `window.location.origin` dynamically instead of hardcoded port `:3000`, with toast notification.
- `server/package.json`:
  - Added `"start": "node server.js"` and `"dev": "nodemon server.js"` scripts.
- `server/server.js`:
  - Replaced CORS `origin: '*'` with `CLIENT_URL` env variable (default `http://localhost:5173`) for both Express CORS middleware and Socket.io server.
  - Made MongoDB connection URI use `process.env.MONGO_URI`.
  - Added graceful guest fallback in Socket.io JWT authentication to prevent unhandled disconnects for public/guest links.
- `server/.env`:
  - Added `CLIENT_URL=http://localhost:5173`.
- `server/.env.example`:
  - Created `.env.example` with placeholder secrets and configuration keys.
- `client/.env.example`:
  - Created `.env.example` with `VITE_API_URL=http://localhost:5000/api`.
