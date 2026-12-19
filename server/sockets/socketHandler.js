const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const Session = require('../models/Session');
const { getAuth } = require('../config/firebase');
const { isValidDocumentId } = require('../middleware/validateObjectId');

const updatePermissionSchema = z.object({
  targetSocketId: z.string().min(1, 'targetSocketId is required'),
  canEdit: z.boolean().optional(),
  role: z.enum(['interviewer', 'candidate', 'observer']).optional(),
  isMuted: z.boolean().optional()
});

const roomState = new Map();

function setupSockets(io) {
  // 1. Strict Socket Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const rawToken = socket.handshake.auth?.token || socket.handshake.headers?.authorization;
      if (!rawToken) {
        return next(new Error('Authentication error: Token required'));
      }

      const token = typeof rawToken === 'string' && rawToken.startsWith('Bearer ')
        ? rawToken.slice(7)
        : rawToken;

      let user = null;
      try {
        const decodedFirebase = await getAuth().verifyIdToken(token);
        if (decodedFirebase?.uid) {
          user = await User.findOne({ firebaseUid: decodedFirebase.uid }).select('-password');
          if (!user && decodedFirebase.email) {
            user = await User.findOne({ email: decodedFirebase.email }).select('-password');
          }
        }
      } catch {
        // Fallback to internal JWT
      }

      if (!user) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded || !decoded.id) {
          return next(new Error('Authentication error: Malformed token payload'));
        }
        user = await User.findById(decoded.id).select('-password');
      }

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || 'candidate'
      };

      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid or expired token'));
    }
  });

  // 2. Connection Handler with Once-Per-Socket Event Registration
  io.on('connection', (socket) => {
    // Handler for joining a room with server-side role resolution
    socket.on('join-room', async (data = {}) => {
      try {
        const roomId = data.roomId;
        if (!roomId || !isValidDocumentId(roomId)) {
          return socket.emit('room-error', { message: 'Invalid room ID' });
        }

        const session = await Session.findById(roomId);
        if (!session || session.isDeleted) {
          return socket.emit('room-error', { message: 'Session not found or has been deleted' });
        }

        // Clean up if socket was previously in a different room
        if (socket.data.roomId && socket.data.roomId !== roomId) {
          const prevRoomId = socket.data.roomId;
          socket.leave(prevRoomId);
          if (roomState.has(prevRoomId)) {
            const prevParticipants = roomState.get(prevRoomId);
            prevParticipants.delete(socket.id);
            if (prevParticipants.size === 0) {
              roomState.delete(prevRoomId);
            } else {
              io.to(prevRoomId).emit('participants-update', Array.from(prevParticipants.values()));
            }
            socket.to(prevRoomId).emit('user-left', socket.id);
          }
        }

        socket.join(roomId);
        socket.data.roomId = roomId;

        if (!roomState.has(roomId)) {
          roomState.set(roomId, new Map());
        }
        const participants = roomState.get(roomId);

        // Server-Side Role Derivation — NEVER trust client-supplied role
        let resolvedRole = 'observer';
        let canEdit = false;

        const isCreator = session.createdBy && session.createdBy.toString() === socket.user.id;
        const isSuperAdmin = socket.user.role === 'super_admin';
        const isCandidateEmail = session.candidateEmail && 
          session.candidateEmail.toLowerCase() === (socket.user.email || '').toLowerCase();

        if (isCreator || isSuperAdmin) {
          resolvedRole = 'interviewer';
          canEdit = true;
        } else if (isCandidateEmail) {
          resolvedRole = 'candidate';
          canEdit = true;
        } else if (session.mode === 'Collaboration') {
          resolvedRole = socket.user.role === 'interviewer' ? 'interviewer' : 'candidate';
          canEdit = true;
        } else {
          resolvedRole = 'observer';
          canEdit = false;
        }

        const participantInfo = {
          socketId: socket.id,
          id: socket.user.id,
          name: socket.user.name,
          email: socket.user.email,
          role: resolvedRole,
          canEdit,
          isMuted: false,
          isVideoOff: false,
          joinedAt: new Date().toISOString()
        };

        participants.set(socket.id, participantInfo);

        // Notify other room participants
        socket.to(roomId).emit('user-joined', { userId: socket.id, user: participantInfo });

        // Broadcast updated participants list to everyone in room
        io.to(roomId).emit('participants-update', Array.from(participants.values()));
      } catch (err) {
        console.error('Socket join-room error:', err.message);
        socket.emit('room-error', { message: 'Internal server error while joining room' });
      }
    });

    // Permission and role update event (Interviewer / Admin Only)
    socket.on('update-participant-permission', (payload = {}) => {
      const roomId = socket.data.roomId;
      if (!roomId || !roomState.has(roomId)) {
        return socket.emit('permission-error', { message: 'Not currently in an active room' });
      }

      const participants = roomState.get(roomId);
      const requester = participants.get(socket.id);

      if (!requester || (requester.role !== 'interviewer' && socket.user?.role !== 'super_admin')) {
        return socket.emit('permission-error', {
          message: 'Forbidden: only room interviewers or admins can update permissions'
        });
      }

      const validation = updatePermissionSchema.safeParse(payload);
      if (!validation.success) {
        return socket.emit('permission-error', {
          message: 'Invalid permission payload',
          issues: validation.error.issues
        });
      }

      const { targetSocketId, canEdit, role, isMuted } = validation.data;
      if (!participants.has(targetSocketId)) {
        return socket.emit('permission-error', { message: 'Target participant not found in room' });
      }

      const target = participants.get(targetSocketId);
      if (canEdit !== undefined) target.canEdit = canEdit;
      if (role !== undefined) target.role = role;
      if (isMuted !== undefined) target.isMuted = isMuted;
      participants.set(targetSocketId, target);

      io.to(roomId).emit('participants-update', Array.from(participants.values()));
      io.to(targetSocketId).emit('permission-changed', {
        canEdit: target.canEdit,
        role: target.role,
        isMuted: target.isMuted
      });
    });

    const canSocketEdit = () => {
      const roomId = socket.data.roomId;
      if (!roomId || !roomState.has(roomId)) return false;
      const participant = roomState.get(roomId).get(socket.id);
      return Boolean(participant && participant.canEdit && participant.role !== 'observer');
    };

    // Yjs sync event relay (enforces server-side edit permission)
    socket.on('yjs-update', (update) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      if (!canSocketEdit()) {
        return socket.emit('permission-error', {
          message: 'Forbidden: Read-only observer cannot modify editor state'
        });
      }
      socket.to(roomId).emit('yjs-update', update);
    });

    // Yjs awareness event relay
    socket.on('yjs-awareness', (update) => {
      const roomId = socket.data.roomId;
      if (roomId) {
        socket.to(roomId).emit('yjs-awareness', update);
      }
    });

    // Whiteboard scene sync relay (Excalidraw, enforces server-side room & edit permission)
    socket.on('whiteboard:update', (payload) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      if (!canSocketEdit()) {
        return socket.emit('permission-error', {
          message: 'Forbidden: Read-only observer cannot modify whiteboard state'
        });
      }
      socket.to(roomId).emit('whiteboard:update', payload);
    });

    // Candidate submission notification relay
    socket.on('candidate:submitted', (payload) => {
      const roomId = socket.data.roomId || payload?.sessionId;
      if (roomId) {
        socket.to(roomId).emit('candidate:submitted', payload);
      }
    });

    // Telemetry V2 batch event relay & persistence (defaults to enabled)
    socket.on('telemetry:batch', async (payload) => {
      if (process.env.TELEMETRY_V2 === 'false') return;
      try {
        const { validateTelemetryBatch } = require('../validators/telemetryValidator');
        const TelemetryEvent = require('../models/TelemetryEvent');

        const validation = validateTelemetryBatch(payload);
        if (!validation.success) {
          return socket.emit('telemetry:error', { error: 'Validation failed' });
        }

        const { sessionId, events } = validation.data;
        const roomId = socket.data.roomId || sessionId;
        const userId = socket.user?.id || 'anonymous';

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
        const largePaste = events.find((e) => e.type === 'paste' && (e.length || 0) >= 150);
        if (largePaste && roomId) {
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

    // Push question statement from Question Bank into a live room
    socket.on('push-question', (payload = {}) => {
      try {
        const roomId = payload.roomId || socket.data.roomId;
        if (!roomId || !payload.question) return;
        const senderRole = socket.data.roomRole || socket.user?.role;
        if (!['interviewer', 'super_admin'].includes(senderRole)) {
          return socket.emit('permission-error', { message: 'Only interviewers can push questions to a room' });
        }
        io.to(roomId).emit('question-pushed', payload.question);
      } catch (err) {
        console.error('Socket push-question error:', err.message);
      }
    });

    // Disconnect cleanup
    socket.on('disconnect', () => {
      const roomId = socket.data.roomId;
      if (roomId && roomState.has(roomId)) {
        const participants = roomState.get(roomId);
        participants.delete(socket.id);
        if (participants.size === 0) {
          roomState.delete(roomId);
        } else {
          io.to(roomId).emit('participants-update', Array.from(participants.values()));
        }
        socket.to(roomId).emit('user-left', socket.id);
      }
    });
  });
}

module.exports = {
  setupSockets,
  roomState,
  updatePermissionSchema
};
