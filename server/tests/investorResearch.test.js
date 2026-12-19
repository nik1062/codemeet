const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  computeCredentialSignature,
  verifyCredentialSignature,
  issueSignedCredential
} = require('../routes/credentials');
const { summarizeCalibration, submitCalibrationScore } = require('../routes/calibration');
const { computeFairnessMetrics } = require('../routes/fairness');

describe('Investor & Base-Paper Gap Features (Credentials, Double-Blind Calibration, Fairness)', () => {
  it('issues HMAC-signed credential and detects payload tampering', async () => {
    const cred = await issueSignedCredential({
      sessionId: 'sess-101',
      candidateName: 'Priya Nair',
      title: 'Two Sum Optimization',
      score: 89,
      complexity: 'Time: O(N)',
      riskLevel: 'low'
    });
    assert.equal(verifyCredentialSignature(cred), true);
    assert.equal(cred.organicVerified, true);

    const tampered = { ...cred, score: 100 };
    assert.equal(verifyCredentialSignature(tampered), false);
    assert.notEqual(computeCredentialSignature(tampered), cred.signature);
  });

  it('keeps double-blind calibration scores hidden until both reviewers submit, then computes spread', async () => {
    const sid = `cal-unit-${Date.now()}`;
    const afterFirst = await submitCalibrationScore(sid, {
      reviewerId: 'rev-1',
      reviewerName: 'Reviewer One',
      score: 82,
      notes: 'Good structure'
    });
    assert.equal(afterFirst.bothSubmitted, false);
    assert.equal(afterFirst.agreementStatus, 'Awaiting Second Reviewer');

    // Viewing as rev-2 before rev-2 submits should mask rev-1's score
    const maskedForRev2 = summarizeCalibration(
      { sessionId: sid, title: 'Test', candidateName: 'Cand', aiConsensusMedian: 80, submissions: afterFirst.submissions },
      'rev-2'
    );
    assert.equal(maskedForRev2.submissions[0].masked, true);
    assert.equal(maskedForRev2.submissions[0].score, null);

    const afterSecond = await submitCalibrationScore(sid, {
      reviewerId: 'rev-2',
      reviewerName: 'Reviewer Two',
      score: 90,
      notes: 'Strong solution'
    });
    assert.equal(afterSecond.bothSubmitted, true);
    assert.equal(afterSecond.spread, 8);
    assert.equal(afterSecond.humanMean, 86);
    assert.equal(afterSecond.agreementStatus, 'Aligned');
  });

  it('computes fairness metrics and adjusts effective flag rate after human false-positive override', () => {
    const reports = [
      { integrityRiskLevel: 'low' },
      { integrityRiskLevel: 'low' },
      { integrityRiskLevel: 'moderate', telemetrySummary: { mlClassification: { predictedClass: 'Slow-Typed AI' } } },
      { integrityRiskLevel: 'high' }
    ];
    const before = computeFairnessMetrics(reports, []);
    assert.equal(before.totalSessionsAudited, 4);
    assert.equal(before.advisoryFlagsRaised, 2);
    assert.equal(before.effectiveFlagRatePct, 50);

    const after = computeFairnessMetrics(reports, [{ decision: 'cleared_false_positive' }]);
    assert.equal(after.humanClearedOverrides, 1);
    assert.equal(after.effectiveFlagRatePct, 25);
  });
});
