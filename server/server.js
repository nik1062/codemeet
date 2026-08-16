const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const sessionRoutes = require('./routes/sessions');
const videoRoutes = require('./routes/video');
const executeRoutes = require('./routes/execute');
const gitRoutes = require('./routes/git');
const telemetryRoutes = require('./routes/telemetry');
const reportRoutes = require('./routes/reports');
const aiRoutes = require('./routes/ai');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // In production, replace with your frontend URL
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/codemeet_ai')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/sessions', telemetryRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/execute', executeRoutes);
app.use('/api/git', gitRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
  res.send('CodeMeet AI API is running');
});

// Room State Management
const roomState = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, user }) => {
    socket.join(roomId);
    
    if (!roomState.has(roomId)) {
      roomState.set(roomId, new Map());
    }
    const participants = roomState.get(roomId);
    // Store user details with their socket id
    participants.set(socket.id, user || { id: socket.id });
    
    // Notify others
    socket.to(roomId).emit('user-joined', { userId: socket.id, user });
    
    // Send updated list of active participants to all in room
    io.to(roomId).emit('participants-update', Array.from(participants.entries()));

    // Yjs sync event relay
    socket.on('yjs-update', (update) => {
      socket.to(roomId).emit('yjs-update', update);
    });
    
    // Yjs awareness event relay
    socket.on('yjs-awareness', (update) => {
      socket.to(roomId).emit('yjs-awareness', update);
    });

    socket.on('disconnect', () => {
      participants.delete(socket.id);
      if (participants.size === 0) {
        roomState.delete(roomId);
      } else {
        io.to(roomId).emit('participants-update', Array.from(participants.entries()));
      }
      socket.to(roomId).emit('user-left', socket.id);
      console.log('User disconnected:', socket.id, 'from room:', roomId);
    });
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
