const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const gitRoutes = require('../routes/git');
const User = require('../models/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/git', gitRoutes);
  return app;
}

test('Git Diff Endpoint — Security Hardening', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  const normalUser = await User.create({
    name: 'Normal Candidate',
    email: 'normal@codemeet.ai',
    password: 'Password123!'
  });
  const normalToken = jwt.sign({ id: normalUser._id }, TEST_SECRET, { expiresIn: '15m' });

  await t.test('rejects unauthenticated request to /api/git/diff with 401', async () => {
    const res = await request(app).get('/api/git/diff');
    assert.equal(res.status, 401);
  });

  await t.test('rejects non-admin authenticated request with 403', async () => {
    const res = await request(app)
      .get('/api/git/diff')
      .set('Authorization', `Bearer ${normalToken}`);
    assert.equal(res.status, 403);
  });

  await clearTestDb();
  await disconnectTestDb();
});
