const test = require('node:test');
const assert = require('node:assert');
const { analyze } = require('../utils/telemetryAnalyzer');

test('Behavioral Telemetry Analyzer (Pure Function)', async (t) => {
  await t.test('handles empty events gracefully', () => {
    const result = analyze([]);
    assert.strictEqual(result.analyzerVersion, 1);
    assert.strictEqual(result.metrics.interKeyInterval.medianMs, 0);
    assert.strictEqual(result.metrics.interKeyInterval.p90Ms, 0);
    assert.strictEqual(result.metrics.backspaceCorrection.ratio, 0);
    assert.strictEqual(result.metrics.pastes.count, 0);
    assert.strictEqual(result.flags.length, 0);
  });

  await t.test('does not mutate input array', () => {
    const input = [
      { type: 'key', action: 'down', category: 'letter', timestamp: 200 },
      { type: 'key', action: 'down', category: 'letter', timestamp: 100 }
    ];
    const clone = JSON.parse(JSON.stringify(input));
    analyze(input);
    assert.deepStrictEqual(input, clone);
  });

  await t.test('analyzes realistic human typing session', () => {
    const baseTime = 1700000000000;
    const events = [];

    // Simulate 60 human keystrokes with realistic IKI (100ms - 250ms), including 5 backspaces and 3 Enter keys
    let curr = baseTime;
    for (let i = 0; i < 60; i++) {
      const isBackspace = i % 12 === 0;
      const isEnter = i === 20 || i === 40;
      const category = isBackspace ? 'backspace' : (isEnter ? 'enter' : 'letter');
      events.push({ type: 'key', action: 'down', category, timestamp: curr });
      // IKI between 120ms and 220ms
      curr += 120 + ((i * 17) % 100);
    }

    // Add content changes with a jump to an earlier line
    events.push({ type: 'content_change', timestamp: curr + 50, insertLength: 1, deleteLength: 0, line: 15 });
    events.push({ type: 'content_change', timestamp: curr + 100, insertLength: 1, deleteLength: 0, line: 4 });

    const result = analyze(events);
    assert.strictEqual(result.analyzerVersion, 1);
    assert.ok(result.metrics.interKeyInterval.medianMs >= 100);
    assert.ok(result.metrics.interKeyInterval.p90Ms >= result.metrics.interKeyInterval.medianMs);
    assert.ok(result.metrics.backspaceCorrection.backspaceCount > 0);
    assert.strictEqual(result.metrics.lineRevisions.earlierLineJumps, 1);
    assert.strictEqual(result.metrics.pastes.count, 0);

    // Normal typing should NOT trigger large paste or rapid cadence flags
    const hasLargePaste = result.flags.some(f => f.id === 'SIGNAL_LARGE_PASTE');
    const hasRapidCadence = result.flags.some(f => f.id === 'SIGNAL_RAPID_CADENCE');
    assert.strictEqual(hasLargePaste, false);
    assert.strictEqual(hasRapidCadence, false);
  });

  await t.test('identifies large paste and generates review signal with exact numbers', () => {
    const pasteTime = 1700000000000;
    const events = [
      { type: 'paste', timestamp: pasteTime, length: 420 },
      { type: 'content_change', timestamp: pasteTime + 5, insertLength: 420, deleteLength: 0, line: 1 }
    ];

    const result = analyze(events);
    assert.strictEqual(result.metrics.pastes.count, 1);
    assert.strictEqual(result.metrics.pastes.totalPastedCharacters, 420);
    assert.strictEqual(result.metrics.pastes.largestSinglePaste, 420);

    const pasteFlag = result.flags.find(f => f.id === 'SIGNAL_LARGE_PASTE');
    assert.ok(pasteFlag, 'Expected SIGNAL_LARGE_PASTE');
    assert.strictEqual(pasteFlag.severity, 'warning');
    assert.ok(pasteFlag.reason.includes('420 characters inserted in one paste'));
    assert.ok(pasteFlag.reason.startsWith('Signal for review:'));
    assert.strictEqual(pasteFlag.reason.includes('cheating'), false);
    assert.strictEqual(pasteFlag.reason.includes('AI detected'), false);

    // Check unmodified insertion signal
    const unmodifiedFlag = result.flags.find(f => f.id === 'SIGNAL_UNMODIFIED_INSERTION');
    assert.ok(unmodifiedFlag, 'Expected SIGNAL_UNMODIFIED_INSERTION');
  });

  await t.test('detects rapid automated cadence and tab switches', () => {
    const baseTime = 1700000000000;
    const events = [];

    // Simulate 50 keystrokes at 10ms intervals (inhumanly rapid)
    for (let i = 0; i < 50; i++) {
      events.push({ type: 'key', action: 'down', category: 'letter', timestamp: baseTime + (i * 10) });
    }

    // Add 6 tab switch events
    for (let i = 0; i < 6; i++) {
      events.push({ type: 'visibility', timestamp: baseTime + 1000 + (i * 200), state: 'hidden' });
    }

    const result = analyze(events);
    assert.strictEqual(result.metrics.tabSwitches.count, 6);
    assert.ok(result.metrics.interKeyInterval.medianMs <= 15);

    const cadenceFlag = result.flags.find(f => f.id === 'SIGNAL_RAPID_CADENCE');
    assert.ok(cadenceFlag);
    assert.ok(cadenceFlag.reason.startsWith('Signal for review:'));

    const tabFlag = result.flags.find(f => f.id === 'SIGNAL_TAB_SWITCHES');
    assert.ok(tabFlag);
    assert.ok(tabFlag.reason.includes('6 tab or window switch events detected'));
  });
});
