const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const ioClient = require(path.resolve(__dirname, '../../client/node_modules/socket.io-client'));
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');
const { setupSockets, roomState } = require('../sockets/socketHandler');
const User = require('../models/User');
const Session = require('../models/Session');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

test('Socket.io Security & Lifecycle Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();

  let httpServer;
  let ioServer;
  let port;
  let testCreator;
  let testCandidate;
  let testSession;
  let creatorToken;
  let candidateToken;

  // Setup test users & session
  testCreator = await User.create({
    name: 'Lead Interviewer',
    email: 'interviewer@codemeet.ai',
    password: 'Password123!'
  });

  testCandidate = await User.create({
    name: 'Jane Candidate',
    email: 'candidate@codemeet.ai',
    password: 'Password123!'
  });

  creatorToken = jwt.sign({ id: testCreator._id.toString() }, TEST_SECRET, { expiresIn: '1h' });
  candidateToken = jwt.sign({ id: testCandidate._id.toString() }, TEST_SECRET, { expiresIn: '1h' });

  testSession = await Session.create({
    title: 'Technical Interview Room',
    createdBy: testCreator._id,
    candidateEmail: testCandidate.email,
    mode: 'Interview'
  });

  // Start test socket server on an ephemeral port
  httpServer = http.createServer();
  ioServer = new Server(httpServer, {
    cors: { origin: '*' }
  });
  setupSockets(ioServer);

  await new Promise((resolve) => {
    httpServer.listen(0, () => {
      port = httpServer.address().port;
      resolve();
    });
  });

  t.after(async () => {
    if (ioServer) ioServer.close();
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await disconnectTestDb();
  });

  await t.test('1. Connection rejected if no token is provided in handshake', async () => {
    await assert.rejects(
      () =>
        new Promise((resolve, reject) => {
          const client = ioClient(`http://localhost:${port}`, {
            transports: ['websocket'],
            timeout: 2000
          });
          client.on('connect', () => {
            client.disconnect();
            resolve('connected');
          });
          client.on('connect_error', (err) => {
            client.disconnect();
            reject(err);
          });
        }),
      /Authentication error/
    );
  });

  await t.test('2. Connection rejected if token is invalid or tampered', async () => {
    await assert.rejects(
      () =>
        new Promise((resolve, reject) => {
          const client = ioClient(`http://localhost:${port}`, {
            auth: { token: 'invalid.tampered.token' },
            transports: ['websocket'],
            timeout: 2000
          });
          client.on('connect', () => {
            client.disconnect();
            resolve('connected');
          });
          client.on('connect_error', (err) => {
            client.disconnect();
            reject(err);
          });
        }),
      /Authentication error/
    );
  });

  await t.test('3. Connection succeeds with valid JWT token', async () => {
    const client = ioClient(`http://localhost:${port}`, {
      auth: { token: creatorToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      client.on('connect', () => {
        assert.ok(client.connected);
        client.disconnect();
        resolve();
      });
      client.on('connect_error', (err) => {
        client.disconnect();
        reject(err);
      });
    });
  });

  await t.test('4. Server derives interviewer role for session creator, ignoring spoofed client role', async () => {
    const client = ioClient(`http://localhost:${port}`, {
      auth: { token: creatorToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      client.on('connect', () => {
        // Deliberately try to spoof role as 'candidate'
        client.emit('join-room', {
          roomId: testSession._id.toString(),
          user: { role: 'candidate' }
        });
      });

      client.on('participants-update', (participants) => {
        try {
          assert.ok(Array.isArray(participants));
          const me = participants.find((p) => p.id === testCreator._id.toString());
          assert.ok(me, 'Creator must be present in participants');
          assert.strictEqual(me.role, 'interviewer', 'Must derive interviewer role server-side');
          assert.strictEqual(me.canEdit, true);
          client.disconnect();
          resolve();
        } catch (err) {
          client.disconnect();
          reject(err);
        }
      });

      client.on('room-error', (err) => {
        client.disconnect();
        reject(new Error(err.message));
      });
    });
  });

  await t.test('5. Server derives candidate role for candidate user, ignoring spoofed interviewer role', async () => {
    const client = ioClient(`http://localhost:${port}`, {
      auth: { token: candidateToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      client.on('connect', () => {
        // Deliberately try to spoof role as 'interviewer'
        client.emit('join-room', {
          roomId: testSession._id.toString(),
          user: { role: 'interviewer' }
        });
      });

      client.on('participants-update', (participants) => {
        try {
          const me = participants.find((p) => p.id === testCandidate._id.toString());
          assert.ok(me, 'Candidate must be present in participants');
          assert.strictEqual(me.role, 'candidate', 'Must derive candidate role server-side');
          assert.strictEqual(me.canEdit, true);
          client.disconnect();
          resolve();
        } catch (err) {
          client.disconnect();
          reject(err);
        }
      });

      client.on('room-error', (err) => {
        client.disconnect();
        reject(new Error(err.message));
      });
    });
  });

  await t.test('6. join-room rejects invalid roomId or non-existent session', async () => {
    const client = ioClient(`http://localhost:${port}`, {
      auth: { token: candidateToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      client.on('connect', () => {
        client.emit('join-room', { roomId: 'non-existent-id' });
      });

      client.on('room-error', (err) => {
        try {
          assert.strictEqual(err.message, 'Invalid room ID');
          client.disconnect();
          resolve();
        } catch (e) {
          client.disconnect();
          reject(e);
        }
      });
    });
  });

  await t.test('7. Candidate cannot update participant permissions (forbidden)', async () => {
    const creatorClient = ioClient(`http://localhost:${port}`, {
      auth: { token: creatorToken },
      transports: ['websocket']
    });
    const candidateClient = ioClient(`http://localhost:${port}`, {
      auth: { token: candidateToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      let creatorSocketId;

      creatorClient.on('connect', () => {
        creatorSocketId = creatorClient.id;
        creatorClient.emit('join-room', { roomId: testSession._id.toString() });
      });

      candidateClient.on('connect', () => {
        candidateClient.emit('join-room', { roomId: testSession._id.toString() });
      });

      candidateClient.on('participants-update', (list) => {
        if (list.length >= 2) {
          // Candidate tries to demote interviewer to observer
          candidateClient.emit('update-participant-permission', {
            targetSocketId: creatorSocketId,
            canEdit: false,
            role: 'observer'
          });
        }
      });

      candidateClient.on('permission-error', (err) => {
        try {
          assert.match(err.message, /Forbidden/i);
          creatorClient.disconnect();
          candidateClient.disconnect();
          resolve();
        } catch (e) {
          creatorClient.disconnect();
          candidateClient.disconnect();
          reject(e);
        }
      });
    });
  });

  await t.test('8. Interviewer can update candidate permissions with Zod-validated payload', async () => {
    const creatorClient = ioClient(`http://localhost:${port}`, {
      auth: { token: creatorToken },
      transports: ['websocket']
    });
    const candidateClient = ioClient(`http://localhost:${port}`, {
      auth: { token: candidateToken },
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      let candidateSocketId;

      creatorClient.on('connect', () => {
        creatorClient.emit('join-room', { roomId: testSession._id.toString() });
      });

      candidateClient.on('connect', () => {
        candidateSocketId = candidateClient.id;
        candidateClient.emit('join-room', { roomId: testSession._id.toString() });
      });

      creatorClient.on('participants-update', (list) => {
        const candidateInList = list.find((p) => p.socketId === candidateSocketId);
        if (candidateInList && candidateInList.canEdit === true) {
          // Interviewer mutes candidate's edit permission
          creatorClient.emit('update-participant-permission', {
            targetSocketId: candidateSocketId,
            canEdit: false
          });
        }
      });

      candidateClient.on('permission-changed', (change) => {
        try {
          assert.strictEqual(change.canEdit, false);
          creatorClient.disconnect();
          candidateClient.disconnect();
          resolve();
        } catch (e) {
          creatorClient.disconnect();
          candidateClient.disconnect();
          reject(e);
        }
      });
    });
  });
});
