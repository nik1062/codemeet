const { describe, it } = require('node:test');
const assert = require('node:assert');
const { calculateSimilarityScore, detectPlagiarism } = require('../utils/plagiarism');

describe('Plagiarism Detection Engine', () => {
  it('returns 0 for empty or null code', async () => {
    const res = await detectPlagiarism({ code: '' });
    assert.strictEqual(res.overallSimilarity, 0);
    assert.strictEqual(res.riskLevel, 'low');
    assert.strictEqual(res.flaggedSections.length, 0);
  });

  it('detects high similarity against known LeetCode reference solutions', async () => {
    const twoSumCopy = `
      def two_sum(nums, target):
          hashmap = {}
          for i, num in enumerate(nums):
              complement = target - num
              if complement in hashmap:
                  return [hashmap[complement], i]
              hashmap[num] = i
          return []
    `;
    const res = await detectPlagiarism({ code: twoSumCopy });
    assert.ok(res.overallSimilarity >= 80, `Expected similarity >= 80, got ${res.overallSimilarity}`);
    assert.strictEqual(res.riskLevel, 'high');
    assert.ok(res.flaggedSections.length > 0, 'Expected flagged sections');
    assert.ok(res.flaggedSections[0].source.includes('Two Sum'));
  });

  it('assigns low risk to original novel code', async () => {
    const novelCode = `
      function computeGeometricMean(arr) {
        if (!arr || arr.length === 0) return 0;
        const logSum = arr.reduce((acc, val) => acc + Math.log(val), 0);
        return Math.exp(logSum / arr.length);
      }
    `;
    const res = await detectPlagiarism({ code: novelCode });
    assert.ok(res.overallSimilarity < 40, `Expected similarity < 40, got ${res.overallSimilarity}`);
    assert.strictEqual(res.riskLevel, 'low');
  });

  it('maintains backwards compatibility with calculateSimilarityScore', () => {
    const score = calculateSimilarityScore('def two_sum(nums, target): return []');
    assert.ok(typeof score === 'number');
    assert.ok(score >= 0 && score <= 100);
  });
});
