const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { runInjectionBenchmark, ATTACK_CATEGORIES, SEED } = require('../../ml/injection_benchmark');

const ROOT = path.resolve(__dirname, '..', '..');

describe('Benchmark Rigor & Reproducibility Suite', () => {
  it('injection benchmark runs 8 categories (96 attacks) deterministically with fixed seed', () => {
    assert.equal(ATTACK_CATEGORIES.length, 8);
    const r1 = runInjectionBenchmark(SEED);
    const r2 = runInjectionBenchmark(SEED);
    assert.equal(r1.totalAttacks, 96);
    assert.deepEqual(r1, r2);
    assert.equal(r1.perCategory.length, 8);
    assert.ok(r1.overallHardenedBlockRatePct > r1.overallUnhardenedBlockRatePct);
  });

  it('Python dataset generator is deterministic with fixed seed', () => {
    const out = execFileSync('python', [
      '-c',
      'import sys; sys.path.insert(0, "ml"); from train_and_benchmark import generate_dataset; ' +
      'X1, y1, g1 = generate_dataset("overlapping", seed=43); ' +
      'X2, y2, g2 = generate_dataset("overlapping", seed=43); ' +
      'assert (X1 == X2).all() and (y1 == y2).all() and (g1 == g2).all(); ' +
      'print("GEN_DETERMINISTIC_OK", len(y1), len(set(g1)))'
    ], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(out.includes('GEN_DETERMINISTIC_OK 750 75'));
  });

  it('doc-number consistency check passes against benchmark_metrics.json', () => {
    const out = execFileSync('python', ['scripts/check_doc_numbers.py'], { cwd: ROOT, encoding: 'utf8' });
    assert.ok(out.includes('DOC_NUMBER_CHECK_OK'));
  });
});
