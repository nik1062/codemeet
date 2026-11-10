const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');
const aiRoutes = require('../routes/ai');
const User = require('../models/User');
const Session = require('../models/Session');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRoutes);
  return app;
}

test('AI Copilot Availability & Interview-Mode Restriction Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  const user = await User.create({
    name: 'Candidate User',
    email: 'candidate@codemeet.ai',
    password: 'Password123!'
  });
  const token = jwt.sign({ id: user._id.toString() }, TEST_SECRET, { expiresIn: '15m' });

  const interviewSession = await Session.create({
    title: 'Formal Technical Interview',
    createdBy: user._id,
    mode: 'Interview'
  });

  const collabSession = await Session.create({
    title: 'Pair Programming Collaboration',
    createdBy: user._id,
    mode: 'Collaboration'
  });

  t.after(async () => {
    await disconnectTestDb();
  });

  await t.test('1. Rejects request without sessionId with 400', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ prompt: 'How do I optimize this?' });

    assert.strictEqual(res.status, 400);
    assert.match(res.body.message || res.body.error, /sessionId is required/i);
  });

  await t.test('2. Rejects demo sessionId in production mode (DEMO_MODE=false) with 400', async () => {
    process.env.DEMO_MODE = 'false';
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ sessionId: 'demo', prompt: 'Explain this error' });

    assert.strictEqual(res.status, 400);
    assert.match(res.body.message || res.body.error, /Valid session ObjectId is required/i);
  });

  await t.test('3. Allows demo sessionId when DEMO_MODE=true is explicitly set', async () => {
    process.env.DEMO_MODE = 'true';
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ sessionId: 'demo', prompt: 'Explain this error' });

    assert.strictEqual(res.status, 200);
    assert.ok(res.body.data?.reply || res.body.reply);
    process.env.DEMO_MODE = 'false';
  });

  await t.test('4. Blocks AI assistance in Interview mode with 403', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sessionId: interviewSession._id.toString(),
        prompt: 'Can you give me the solution?'
      });

    assert.strictEqual(res.status, 403);
    assert.match(res.body.message || res.body.error, /AI assistance is disabled during interview mode/i);
  });

  await t.test('5. Allows AI assistance in Collaboration mode with 200', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sessionId: collabSession._id.toString(),
        prompt: 'How can I refactor this helper function?'
      });

    assert.strictEqual(res.status, 200);
    assert.ok(res.body.data?.reply || res.body.reply);
  });
});
