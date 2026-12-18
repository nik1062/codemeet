const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');
const { protect } = require('../middleware/authMiddleware');
const authRoutes = require('../routes/auth');
const User = require('../models/User');
const { migrateUserRoles } = require('../../scripts/migrate-user-roles');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
const TEST_REFRESH_SECRET = 'a_very_secure_test_jwt_refresh_secret_at_least_32';

process.env.JWT_SECRET = TEST_SECRET;
process.env.JWT_REFRESH_SECRET = TEST_REFRESH_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.get('/api/test-protected', protect, (req, res) => {
    res.json({ message: 'Access granted', userId: req.user._id });
  });
  return app;
}

test('Auth System — Characterization & Hardening Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  let testUserToken = null;
  let testRefreshToken = null;
  let testUserId = null;

  await t.test('1. Characterization: registers a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Auth Test User',
        email: 'authtest@codemeet.ai',
        password: 'Password123!'
      });

    assert.equal(res.status, 201);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    assert.equal(res.body.data.user.email, 'authtest@codemeet.ai');
    testUserId = res.body.data.user._id;
  });

  await t.test('2. Characterization: authenticates with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'authtest@codemeet.ai',
        password: 'Password123!'
      });

    assert.equal(res.status, 200);
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
    testUserToken = res.body.data.accessToken;
    testRefreshToken = res.body.data.refreshToken;
  });

  await t.test('3. Characterization: refreshes expired access token using refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: testRefreshToken });

    assert.equal(res.status, 200);
    assert.ok(res.body.data.accessToken);
  });

  await t.test('4. Characterization: access protected endpoint with valid Bearer token', async () => {
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', `Bearer ${testUserToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Access granted');
    assert.equal(String(res.body.userId), String(testUserId));
  });

  await t.test('5. Bug Regression: handles empty Bearer token without double headers (ERR_HTTP_HEADERS_SENT)', async () => {
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', 'Bearer ');

    assert.equal(res.status, 401);
    assert.ok(res.body.message);
  });

  await t.test('6. Bug Regression: returns 401 when token user does not exist in database', async () => {
    const fakeToken = jwt.sign({ id: '60c72b2f9b1d8b2bad5e0123' }, TEST_SECRET, { expiresIn: '15m' });
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', `Bearer ${fakeToken}`);

    assert.equal(res.status, 401);
    assert.match(res.body.message, /not found/i);
  });

  await t.test('7. Security: rejects request with no authorization header', async () => {
    const res = await request(app).get('/api/test-protected');
    assert.equal(res.status, 401);
  });

  await t.test('8. Security: rejects tampered or malformed JWT token', async () => {
    const res = await request(app)
      .get('/api/test-protected')
      .set('Authorization', 'Bearer invalid.tampered.token');

    assert.equal(res.status, 401);
  });

  await t.test('9. Role Security: registration defaults to candidate even if interviewer role requested without invite token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Spoofed Interviewer',
        email: 'spoofed@codemeet.ai',
        password: 'Password123!',
        role: 'interviewer'
      });

    assert.equal(res.status, 201);
    const user = res.body.data?.user || res.body.user;
    assert.equal(user.role, 'candidate');
  });

  await t.test('10. Role Security: registration accepts interviewer role when valid admin invite token is provided', async () => {
    process.env.ADMIN_INVITE_TOKEN = 'secret_admin_invite_token_2026';
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Authorized Interviewer',
        email: 'auth_interviewer@codemeet.ai',
        password: 'Password123!',
        role: 'interviewer',
        adminInviteToken: 'secret_admin_invite_token_2026'
      });

    assert.equal(res.status, 201);
    const user = res.body.data?.user || res.body.user;
    assert.equal(user.role, 'interviewer');
  });

  await t.test('11. Idempotent Migration: migrateUserRoles updates legacy users and is idempotent', async () => {
    const legacyUserId = new mongoose.Types.ObjectId();
    await User.collection.insertOne({
      _id: legacyUserId,
      name: 'Legacy User',
      email: 'legacy@codemeet.ai',
      password: 'HashedPassword123'
    });

    const result1 = await migrateUserRoles();
    assert.ok(result1.updatedCount >= 1);

    const migratedUser = await User.findById(legacyUserId);
    assert.equal(migratedUser.role, 'candidate');

    // Run a second time to verify idempotence
    const result2 = await migrateUserRoles();
    assert.equal(result2.updatedCount, 0);
  });

  await clearTestDb();
  await disconnectTestDb();
});
