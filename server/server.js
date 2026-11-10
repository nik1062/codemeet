const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Enforce minimum security requirements at startup (Batch 1 safety guard)
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('FATAL: JWT_SECRET environment variable is missing or shorter than 32 characters.');
  process.exit(1);
}
if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.length < 32) {
  console.error('FATAL: JWT_REFRESH_SECRET environment variable is missing or shorter than 32 characters.');
  process.exit(1);
}

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const notificationRoutes = require('./routes/notifications');
const sessionRoutes = require('./routes/sessions');
const videoRoutes = require('./routes/video');
const executeRoutes = require('./routes/execute');
const gitRoutes = require('./routes/git');
const telemetryRoutes = require('./routes/telemetry');
const reportRoutes = require('./routes/reports');
const aiRoutes = require('./routes/ai');
const questionsRoutes = require('./routes/questions');
const orgRoutes = require('./routes/organizations');

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));
app.use(express.json());

// Rate Limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 requests per windowMs
  message: 'Too many requests from this IP, please try again after a minute'
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codemeet_ai')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/sessions', telemetryRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/execute', executeRoutes);
app.use('/api/git', gitRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/organizations', orgRoutes);

const { successResponse } = require('./utils/response');

// Health Check Probe (M11)
app.get(['/health', '/api/health'], (req, res) => {
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const dbStatus = dbStateMap[mongoose.connection.readyState] || 'unknown';

  return successResponse(res, {
    status: 'healthy',
    uptime: `${Math.floor(process.uptime())}s`,
    database: {
      status: dbStatus,
      readyState: mongoose.connection.readyState
    },
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/', (req, res) => {
  res.send('CodeMeet AI API is running');
});

// Room State Management
const roomState = new Map();

// Secure Socket.io Connection
io.use((socket, next) => {
  if (socket.handshake.auth && socket.handshake.auth.token) {
    jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        socket.user = { id: socket.id, name: 'Guest Candidate', role: 'candidate' };
        return next();
      }
      socket.user = decoded;
      next();
    });
  } else {
    socket.user = { id: socket.id, name: 'Guest Candidate', role: 'candidate' };
    next();
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, user }) => {
    socket.join(roomId);
    
    if (!roomState.has(roomId)) {
      roomState.set(roomId, new Map());
    }
    const participants = roomState.get(roomId);
    // Store user details with their socket id
    const participantInfo = {
      socketId: socket.id,
      id: user?.id || user?._id || socket.id,
      name: user?.name || socket.user?.name || `Participant ${participants.size + 1}`,
      role: user?.role || (participants.size === 0 ? 'interviewer' : 'candidate'),
      canEdit: (user?.role || '') !== 'observer',
      isMuted: false,
      isVideoOff: false,
      joinedAt: new Date().toISOString()
    };
    participants.set(socket.id, participantInfo);
    
    // Notify others
    socket.to(roomId).emit('user-joined', { userId: socket.id, user: participantInfo });
    
    // Send updated list of active participants to all in room
    io.to(roomId).emit('participants-update', Array.from(participants.values()));

    // Permission and role update event
    socket.on('update-participant-permission', ({ targetSocketId, canEdit, role, isMuted }) => {
      if (participants.has(targetSocketId)) {
        const p = participants.get(targetSocketId);
        if (canEdit !== undefined) p.canEdit = canEdit;
        if (role !== undefined) p.role = role;
        if (isMuted !== undefined) p.isMuted = isMuted;
        participants.set(targetSocketId, p);

        io.to(roomId).emit('participants-update', Array.from(participants.values()));
        io.to(targetSocketId).emit('permission-changed', { canEdit: p.canEdit, role: p.role, isMuted: p.isMuted });
      }
    });

    // Yjs sync event relay
    socket.on('yjs-update', (update) => {
      socket.to(roomId).emit('yjs-update', update);
    });
    
    // Yjs awareness event relay
    socket.on('yjs-awareness', (update) => {
      socket.to(roomId).emit('yjs-awareness', update);
    });

    // Whiteboard scene sync relay (Excalidraw)
    socket.on('whiteboard:update', (payload) => {
      socket.to(roomId).emit('whiteboard:update', payload);
    });

    // Telemetry V2 batch event relay & persistence (defaults to enabled)
    socket.on('telemetry:batch', async (payload) => {
      if (process.env.TELEMETRY_V2 === 'false') return;
      try {
        const { validateTelemetryBatch } = require('./validators/telemetryValidator');
        const TelemetryEvent = require('./models/TelemetryEvent');

        const validation = validateTelemetryBatch(payload);
        if (!validation.success) {
          return socket.emit('telemetry:error', { error: 'Validation failed' });
        }

        const { sessionId, events } = validation.data;
        const userId = socket.user?.id || socket.user?._id || 'anonymous';

        await TelemetryEvent.findOneAndUpdate(
          { sessionId },
          {
            $setOnInsert: { sessionId, userId },
            $push: { events: { $each: events } },
            $inc: { eventCount: events.length }
          },
          { upsert: true, new: true }
        );

        // Broadcast real-time review signals to interviewers in the room
        const largePaste = events.find(e => e.type === 'paste' && (e.length || 0) >= 150);
        if (largePaste) {
          socket.to(roomId).emit('telemetry:signal', {
            type: 'paste_burst',
            length: largePaste.length,
            timestamp: largePaste.timestamp,
            message: `Large paste burst of ${largePaste.length} characters detected`
          });
        }
      } catch (err) {
        console.error('Socket telemetry ingestion error:', err.message);
      }
    });

    socket.on('disconnect', () => {
      participants.delete(socket.id);
      if (participants.size === 0) {
        roomState.delete(roomId);
      } else {
        io.to(roomId).emit('participants-update', Array.from(participants.values()));
      }
      socket.to(roomId).emit('user-left', socket.id);
      console.log('User disconnected:', socket.id, 'from room:', roomId);
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
