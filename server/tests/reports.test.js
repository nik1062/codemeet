const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./testHelper');
const reportRoutes = require('../routes/reports');
const User = require('../models/User');
const Session = require('../models/Session');
const Report = require('../models/Report');

const TEST_SECRET = 'a_very_secure_test_jwt_secret_of_at_least_32_characters';
process.env.JWT_SECRET = TEST_SECRET;

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/reports', reportRoutes);
  return app;
}

test('Reports System — Security, Role Authorization & Sanitization Suite', async (t) => {
  await connectTestDb();
  await clearTestDb();
  const app = createApp();

  const interviewer = await User.create({
    name: 'Lead Interviewer',
    email: 'interviewer@codemeet.ai',
    password: 'Password123!'
  });

  const candidate = await User.create({
    name: 'Jane Candidate',
    email: 'candidate@codemeet.ai',
    password: 'Password123!'
  });

  const unrelatedUser = await User.create({
    name: 'Unrelated User',
    email: 'unrelated@external.com',
    password: 'Password123!'
  });

  const interviewerToken = jwt.sign({ id: interviewer._id.toString() }, TEST_SECRET, { expiresIn: '15m' });
  const candidateToken = jwt.sign({ id: candidate._id.toString() }, TEST_SECRET, { expiresIn: '15m' });
  const unrelatedToken = jwt.sign({ id: unrelatedUser._id.toString() }, TEST_SECRET, { expiresIn: '15m' });

  const session = await Session.create({
    title: 'Distributed Systems Interview',
    createdBy: interviewer._id,
    candidateEmail: candidate.email,
    mode: 'Interview'
  });

  const testReport = await Report.create({
    sessionId: session._id,
    telemetry: [{ type: 'keydown', key: 'a', timestamp: 100 }],
    evaluation: {
      score: 90,
      feedback: 'Excellent problem solving ability.',
      rubricBreakdown: [
        { criteria: 'Correctness', weight: 50, score: 95, weightedScore: 47.5, feedback: 'All tests pass' }
      ],
      metrics: { timeComplexity: 'O(N)', spaceComplexity: 'O(1)' }
    },
    plagiarism: {
      overallSimilarity: 15,
      riskLevel: 'low',
      sourcesChecked: 10,
      flaggedSections: [
        { source: 'Reference A', similarity: 80, explanation: 'Internal flag' }
      ]
    },
    behaviorSignals: {
      riskScore: 8,
      riskLevel: 'low',
      reasons: []
    },
    data: {
      biometrics: {
        riskScore: 8,
        pasteEvents: '0 Pastes'
      },
      codeSubmitted: 'def solve(): pass',
      plagiarism: {
        overallSimilarity: 15,
        flaggedSections: [{ source: 'Reference A' }]
      }
    },
    notes: {
      approach: 'Strong grasp of data structures.',
      communication: 'Very clear thought process.'
    },
    summary: 'Strong performance throughout.'
  });

  t.after(async () => {
    await disconnectTestDb();
  });

  await t.test('1. Rejects unauthenticated request to /api/reports/:sessionId with 401', async () => {
    const res = await request(app)
      .get(`/api/reports/${session._id.toString()}`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('2. Rejects unrelated authenticated user with 403 Forbidden', async () => {
    const res = await request(app)
      .get(`/api/reports/${session._id.toString()}`)
      .set('Authorization', `Bearer ${unrelatedToken}`);
    assert.strictEqual(res.status, 403);
    assert.match(res.body.message || res.body.error, /Forbidden/i);
  });

  await t.test('3. Returns 404 for non-existent session report request', async () => {
    const res = await request(app)
      .get('/api/reports/60c72b2f9b1d8b2bad5e0123')
      .set('Authorization', `Bearer ${interviewerToken}`);
    assert.strictEqual(res.status, 404);
  });

  await t.test('4. Interviewer / Creator receives complete unsanitized report', async () => {
    const res = await request(app)
      .get(`/api/reports/${session._id.toString()}`)
      .set('Authorization', `Bearer ${interviewerToken}`);
    assert.strictEqual(res.status, 200);
    const data = res.body.data || res.body;
    assert.ok(data.notes, 'Interviewer must receive notes');
    assert.strictEqual(data.notes.approach, 'Strong grasp of data structures.');
    assert.ok(data.behaviorSignals, 'Interviewer must receive behaviorSignals');
    assert.ok(data.plagiarism.flaggedSections, 'Interviewer must receive flaggedSections');
  });

  await t.test('5. Candidate receives sanitized report with internal notes and telemetry stripped', async () => {
    const res = await request(app)
      .get(`/api/reports/${session._id.toString()}`)
      .set('Authorization', `Bearer ${candidateToken}`);
    assert.strictEqual(res.status, 200);
    const data = res.body.data || res.body;

    // Stripped fields
    assert.strictEqual(data.notes, undefined, 'Candidate must not receive internal notes');
    assert.strictEqual(data.behaviorSignals, undefined, 'Candidate must not receive raw behaviorSignals');
    assert.strictEqual(data.telemetry, undefined, 'Candidate must not receive raw telemetry events');
    assert.strictEqual(data.plagiarism?.flaggedSections, undefined, 'Candidate must not receive fraud flags');
    assert.strictEqual(data.data?.biometrics, undefined, 'Candidate must not receive internal biometrics');

    // Preserved fields
    assert.strictEqual(data.isCandidateView, true, 'isCandidateView flag must be set');
    assert.ok(data.evaluation, 'Candidate must receive educational evaluation');
    assert.strictEqual(data.evaluation.feedback, 'Excellent problem solving ability.');
    assert.ok(Array.isArray(data.evaluation.rubricBreakdown));
  });
});
