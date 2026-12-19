const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const { initFirebase, getDb } = require('./config/firebase');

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
const analyticsDPRoutes = require('./routes/analyticsDP');
const credentialsRoutes = require('./routes/credentials');
const calibrationRoutes = require('./routes/calibration');
const fairnessRoutes = require('./routes/fairness');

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

// Initialize Firebase Admin (Firestore + Auth)
try {
  initFirebase();
  console.log('Firebase Admin initialized (Firestore + Auth)');
} catch (err) {
  console.error('Firebase initialization error:', err.message);
}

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
app.use('/api/org/:orgId/analytics', analyticsDPRoutes);
app.use('/api/credentials', credentialsRoutes);
app.use('/api/calibration', calibrationRoutes);
app.use('/api/org/:orgId/fairness', fairnessRoutes);

const { successResponse } = require('./utils/response');

// Health Check Probe (M11)
app.get(['/health', '/api/health'], (req, res) => {
  let dbStatus = 'disconnected';
  try {
    getDb();
    dbStatus = process.env.FIRESTORE_EMULATOR_HOST ? 'connected (emulator)' : 'connected (firestore)';
  } catch {
    dbStatus = 'error';
  }

  return successResponse(res, {
    status: 'healthy',
    uptime: `${Math.floor(process.uptime())}s`,
    database: {
      provider: 'firebase-firestore',
      status: dbStatus
    },
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/', (req, res) => {
  res.send('CodeMeet AI API is running');
});

// Setup Secure Realtime Sockets
const { setupSockets } = require('./sockets/socketHandler');
setupSockets(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
