const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const executeRoutes = require('../routes/execute');
const User = require('../models/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/execute', executeRoutes);
  return app;
}

test('Execute Sandbox — Security, Isolation & Containment Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  const user = await User.create({
    name: 'Exec Tester',
    email: 'exectest@codemeet.ai',
    password: 'Password123!'
  });
  const token = jwt.sign({ id: user._id }, TEST_SECRET, { expiresIn: '15m' });

  await t.test('1. Security: rejects unauthenticated code execution with 401', async () => {
    const res = await request(app)
      .post('/api/execute')
      .send({ source_code: 'print(1)', language_id: 'python' });
    assert.equal(res.status, 401);
  });

  await t.test('2. Validation: rejects invalid language enum with 400', async () => {
    const res = await request(app)
      .post('/api/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({ source_code: 'print(1)', language_id: 'ruby' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /invalid execution parameters/i);
  });

  await t.test('3. Validation: rejects oversized source code (>64KB) with 400', async () => {
    const hugeCode = '# ' + 'x'.repeat(65 * 1024);
    const res = await request(app)
      .post('/api/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({ source_code: hugeCode, language_id: 'python' });
    assert.equal(res.status, 400);
  });

  await t.test('4. Status: returns sandbox status and honesty badge', async () => {
    const res = await request(app).get('/api/execute/status');
    assert.equal(res.status, 200);
    assert.ok(res.body.sandboxMode);
    assert.ok(res.body.badgeText);
    assert.ok(Array.isArray(res.body.availableCompilers));
  });

  // Enable SANDBOX_MODE=real for containment verification tests
  const originalMode = process.env.SANDBOX_MODE;
  process.env.SANDBOX_MODE = 'real';

  await t.test('5. Isolation: child environment does NOT inherit server JWT secrets or database URI', async () => {
    const checkSecretsCode = `
import os
jwt = os.environ.get('JWT_SECRET', '')
mongo = os.environ.get('MONGO_URI', '')
print(f"SECRET_CHECK:jwt={jwt},mongo={mongo}")
`;
    const res = await request(app)
      .post('/api/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({ source_code: checkSecretsCode, language_id: 'python' });

    assert.equal(res.status, 200);
    assert.match(res.body.stdout, /SECRET_CHECK:jwt=,mongo=/);
  });

  await t.test('6. Containment: Time Limit Exceeded terminates infinite loops cleanly', async () => {
    const infiniteLoopCode = `
import time
while True:
    time.sleep(0.1)
`;
    const res = await request(app)
      .post('/api/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({ source_code: infiniteLoopCode, language_id: 'python' });

    assert.equal(res.status, 200);
    assert.equal(res.body.status.id, 5); // TLE
    assert.match(res.body.stderr, /Time Limit Exceeded/);
  });

  await t.test('7. Containment: massive stdout output is capped at 512KB and truncated', async () => {
    const hugeOutputCode = `
print("A" * 600000)
`;
    const res = await request(app)
      .post('/api/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({ source_code: hugeOutputCode, language_id: 'python' });

    assert.equal(res.status, 200);
    const stdoutLength = (res.body.stdout || '').length;
    assert.ok(stdoutLength <= 512 * 1024 + 100);
  });

  process.env.SANDBOX_MODE = originalMode;

  await clearTestDb();
  await disconnectTestDb();
});
