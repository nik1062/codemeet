const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { analyze } = require('../utils/telemetryAnalyzer');

describe('Cognitive Telemetry Analyzer — Zero-Paste Slow-Typed AI Detection', () => {
  it('flags monotonic zero-paste transcription with uniform IKI and high linearity', () => {
    const events = [];
    let ts = 1700000000000;
    for (let i = 0; i < 80; i++) {
      ts += 180 + (i % 3) * 10; // steady ~190ms IKI -> low CV
      events.push({ type: 'key', action: 'down', category: 'letter', timestamp: ts });
      events.push({ type: 'content_change', timestamp: ts, line: Math.floor(i / 8) + 1, insertLength: 1, deleteLength: 0 });
    }
    const result = analyze(events);
    assert.equal(result.metrics.pastes.count, 0);
    assert.equal(result.metrics.cognitiveProfile.zeroPasteTranscriptionSignal, true);
    assert.equal(result.metrics.cognitiveProfile.mlClassification.predictedClass, 'Slow-Typed AI');
    assert.ok(result.metrics.cognitiveProfile.mlClassification.confidence > 70);
    assert.ok(result.riskScore >= 40);
  });

  it('does not flag organic human coding with thinking pauses, backspaces, and line jumps', () => {
    const events = [];
    let ts = 1700000000000;
    for (let i = 0; i < 80; i++) {
      const pause = i % 10 === 0 ? 1800 : 90 + (i % 5) * 65; // irregular bursty IKI
      ts += pause;
      const isBackspace = i % 9 === 0;
      events.push({ type: 'key', action: 'down', category: isBackspace ? 'backspace' : 'letter', timestamp: ts });
      const line = i % 12 === 0 ? 2 : Math.floor(i / 6) + 1; // jumps back to earlier lines
      events.push({ type: 'content_change', timestamp: ts, line, insertLength: isBackspace ? 0 : 1, deleteLength: isBackspace ? 1 : 0 });
    }
    const result = analyze(events);
    assert.equal(result.metrics.cognitiveProfile.zeroPasteTranscriptionSignal, false);
    assert.equal(result.metrics.cognitiveProfile.mlClassification.predictedClass, 'Human Organic');
    assert.equal(result.riskLevel, 'low');
  });
});
