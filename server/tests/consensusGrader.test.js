const test = require('node:test');
const assert = require('node:assert');
const { evaluateWithConsensus } = require('../services/consensusGrader');

test('Grader Consensus Service (CodEv IEEE BigData 2024)', async (t) => {
  const originalEnv = process.env.GRADER_CONSENSUS;

  t.afterEach(() => {
    process.env.GRADER_CONSENSUS = originalEnv;
  });

  await t.test('flag OFF defaults to single evaluation without graderConsensus metadata', async () => {
    process.env.GRADER_CONSENSUS = 'false';
    const result = await evaluateWithConsensus({
      code: 'def solution(): pass',
      language: 'python'
    });

    assert.ok(result);
    assert.strictEqual(typeof result.score, 'number');
    assert.strictEqual(result.graderConsensus, undefined);
  });

  await t.test('flag ON runs multiple evaluations and returns median score', async () => {
    process.env.GRADER_CONSENSUS = 'true';
    const result = await evaluateWithConsensus({
      code: 'def two_sum(nums, target): hashmap = {}; return []',
      language: 'python'
    });

    assert.ok(result);
    assert.strictEqual(typeof result.score, 'number');
    assert.ok(result.graderConsensus, 'Expected graderConsensus property when flag is ON');
    assert.strictEqual(result.graderConsensus.runs, 3);
    assert.strictEqual(Array.isArray(result.graderConsensus.scores), true);
    assert.strictEqual(result.graderConsensus.scores.length, 3);
    assert.strictEqual(result.score, result.graderConsensus.medianScore);
  });
});
