const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');
const videoRoutes = require('../routes/video');
const User = require('../models/User');
const Session = require('../models/Session');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/video', videoRoutes);
  return app;
}

test('Video Token Endpoint — Security & Server-Side Role Derivation Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  const interviewer = await User.create({
    name: 'Lead Interviewer',
    email: 'interviewer@codemeet.ai',
    password: 'Password123!'
  });

  const candidate = await User.create({
    name: 'Test Candidate',
    email: 'candidate@codemeet.ai',
    password: 'Password123!'
  });

  const observer = await User.create({
    name: 'Unrelated Observer',
    email: 'observer@external.com',
    password: 'Password123!'
  });

  const interviewerToken = jwt.sign({ id: interviewer._id.toString() }, TEST_SECRET, { expiresIn: '15m' });
  const candidateToken = jwt.sign({ id: candidate._id.toString() }, TEST_SECRET, { expiresIn: '15m' });
  const observerToken = jwt.sign({ id: observer._id.toString() }, TEST_SECRET, { expiresIn: '15m' });

  const session = await Session.create({
    title: 'Distributed Systems Round',
    createdBy: interviewer._id,
    candidateEmail: candidate.email,
    mode: 'Interview'
  });

  t.after(async () => {
    await disconnectTestDb();
  });

  await t.test('1. Rejects unauthenticated request with 401', async () => {
    const res = await request(app)
      .get(`/api/video/token?room=${session._id.toString()}`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('2. Rejects request with invalid room ID with 400', async () => {
    const res = await request(app)
      .get('/api/video/token?room=invalid-room-id')
      .set('Authorization', `Bearer ${interviewerToken}`);
    assert.strictEqual(res.status, 400);
    assert.match(res.body.error, /Valid room ObjectId is required/i);
  });

  await t.test('3. Rejects request for non-existent session with 404', async () => {
    const res = await request(app)
      .get('/api/video/token?room=60c72b2f9b1d8b2bad5e0123')
      .set('Authorization', `Bearer ${interviewerToken}`);
    assert.strictEqual(res.status, 404);
    assert.match(res.body.error, /Session not found/i);
  });

  await t.test('4. Derives interviewer role for creator, ignoring spoofed ?role=candidate', async () => {
    const res = await request(app)
      .get(`/api/video/token?room=${session._id.toString()}&role=candidate`)
      .set('Authorization', `Bearer ${interviewerToken}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.role, 'interviewer');
    assert.ok(res.body.token);
  });

  await t.test('5. Derives candidate role for candidate user, ignoring spoofed ?role=interviewer', async () => {
    const res = await request(app)
      .get(`/api/video/token?room=${session._id.toString()}&role=interviewer`)
      .set('Authorization', `Bearer ${candidateToken}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.role, 'candidate');
    assert.ok(res.body.token);
  });

  await t.test('6. Derives observer role for unrelated user', async () => {
    const res = await request(app)
      .get(`/api/video/token?room=${session._id.toString()}`)
      .set('Authorization', `Bearer ${observerToken}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.role, 'observer');
    assert.ok(res.body.token);
  });
});
