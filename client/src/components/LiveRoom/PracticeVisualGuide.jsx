import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Layers,
  TrendingUp,
  Play,
  Pause,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

function buildComplexitySeries(bruteFn, optimalFn) {
  return [10, 50, 100, 250, 500].map((n) => ({
    n: String(n),
    bruteForce: Math.round(bruteFn(n)),
    optimal: Math.round(optimalFn(n))
  }));
}

function buildGuideForQuestion(question) {
  const title = question?.title || 'Coding Problem';
  const titleLower = title.toLowerCase();
  const categoryLower = (question?.category || '').toLowerCase();
  const descLower = (question?.description || '').toLowerCase();
  const combined = `${titleLower} ${categoryLower} ${descLower}`;

  if (titleLower.includes('lru')) {
    return {
      pattern: 'Hash Map + Doubly Linked List',
      intuition:
        'Combine a Hash Map for O(1) key-to-node lookup with a Doubly Linked List so recently used nodes move to Head and stale Tail nodes evict in O(1).',
      bruteLabel: 'Array Scan O(N)',
      optimalLabel: 'HashMap + DLL O(1)',
      timeBadge: 'Time: O(1) get/put',
      spaceBadge: 'Space: O(Capacity)',
      stateLabel: 'Cache Map',
      complexityData: buildComplexitySeries((n) => n, () => 1),
      edgeCases: ['Capacity = 1 (single-node head/tail)', 'Updating an existing key promotes it without eviction', 'get() on missing key returns -1'],
      steps: [
        { step: 1, title: 'Initialize Map + Sentinel Head/Tail', activeIdx: 0, cells: ['K1', 'K2', 'K3'], state: { K1: 'Node1', K2: 'Node2' }, note: 'Dummy Head and Tail eliminate null-pointer edge cases on insert/remove.' },
        { step: 2, title: 'Promote Accessed Key to Head', activeIdx: 1, cells: ['K2 (MRU)', 'K1', 'K3 (LRU)'], state: { K2: 'Head', K1: 'Mid', K3: 'Tail' }, note: 'On get(K2), unlink K2 from its middle slot and attach right after Head.' },
        { step: 3, title: 'Evict LRU Tail on Overflow', activeIdx: 2, matchIdx: 2, cells: ['K4 (New)', 'K2', 'K1'], state: { K4: 'Head', K2: 'Mid', K1: 'Tail' }, note: 'Capacity reached: pop Tail node K3 and delete K3 from the Hash Map.' }
      ]
    };
  }

  if (combined.includes('substring') || combined.includes('window') || combined.includes('subarray')) {
    return {
      pattern: 'Sliding Window + Set/Map',
      intuition:
        'Instead of checking every O(N²) substring, expand the right pointer R and shrink left pointer L whenever a duplicate/constraint violation occurs—each index moves at most twice.',
      bruteLabel: 'Brute Substrings O(N²)',
      optimalLabel: 'Sliding Window O(N)',
      timeBadge: 'Time: O(N)',
      spaceBadge: 'Space: O(min(N, Σ))',
      stateLabel: 'Window Set',
      complexityData: buildComplexitySeries((n) => n * n, (n) => 2 * n),
      edgeCases: ['Empty string returns 0', 'All identical characters (e.g. "bbbbb")', 'Duplicate appears before current left boundary L'],
      steps: [
        { step: 1, title: 'Expand Window R=0 ("a")', activeIdx: 0, cells: ['a', 'b', 'c', 'a', 'b'], state: { L: 0, R: 0, seen: '{a}', best: 1 }, note: 'Add "a" to active window set. Window size = 1.' },
        { step: 2, title: 'Expand R=2 ("c") — Valid Window', activeIdx: 2, cells: ['a', 'b', 'c', 'a', 'b'], state: { L: 0, R: 2, seen: '{a,b,c}', best: 3 }, note: 'No repeats yet. Best length updates to R - L + 1 = 3.' },
        { step: 3, title: 'Duplicate "a" at R=3 -> Advance L', activeIdx: 3, matchIdx: 0, cells: ['a', 'b', 'c', 'a', 'b'], state: { L: 1, R: 3, seen: '{b,c,a}', best: 3 }, note: 'Remove old "a" at L=0 and advance L to 1 in O(1) amortized time.' }
      ]
    };
  }

  if (combined.includes('binary search') || combined.includes('median') || combined.includes('sorted') || combined.includes('rotated')) {
    return {
      pattern: 'Binary Search / Partitioning',
      intuition:
        'Exploit sorted monotonicity to discard half of the search space on every comparison, cutting O(N) linear scans down to O(log N).',
      bruteLabel: 'Linear Scan O(N)',
      optimalLabel: 'Binary Search O(log N)',
      timeBadge: 'Time: O(log N)',
      spaceBadge: 'Space: O(1)',
      stateLabel: 'Search Bounds',
      complexityData: buildComplexitySeries((n) => n, (n) => Math.max(1, Math.ceil(Math.log2(n)))),
      edgeCases: ['Even vs odd total length', 'Target smaller than min or larger than max', 'Avoid (L + R) overflow: use L + Math.floor((R - L) / 2)'],
      steps: [
        { step: 1, title: 'Set L=0, R=4, Mid=2', activeIdx: 2, cells: [1, 3, 7, 11, 15], state: { L: 0, Mid: 2, R: 4, val: 7 }, note: 'Compare arr[Mid]=7 against target=11. 7 < 11, so discard left half.' },
        { step: 2, title: 'Narrow to Right Half: L=3, R=4', activeIdx: 3, cells: [1, 3, 7, 11, 15], state: { L: 3, Mid: 3, R: 4, val: 11 }, note: 'Recompute Mid=3. arr[3] === 11!' },
        { step: 3, title: 'Target Found at Index 3', activeIdx: 3, matchIdx: 3, cells: [1, 3, 7, 11, 15], state: { foundIndex: 3, comparisons: 2 }, note: 'Found in 2 steps instead of 4 linear checks.' }
      ]
    };
  }

  if (combined.includes('linked list') || combined.includes('add two numbers') || combined.includes('node')) {
    return {
      pattern: 'Linked List + Dummy Head + Carry',
      intuition:
        'Traverse nodes once with a sentinel dummy head and carry variable so head initialization and unequal list lengths require zero special-case branches.',
      bruteLabel: 'Convert BigInt O(N)',
      optimalLabel: 'Single Pass O(max(M,N))',
      timeBadge: 'Time: O(max(M, N))',
      spaceBadge: 'Space: O(max(M, N))',
      stateLabel: 'Pointer & Carry',
      complexityData: buildComplexitySeries((n) => n * 2, (n) => n),
      edgeCases: ['Lists of different lengths (pad missing with 0)', 'Final carry = 1 creates an extra tail node', 'Single-node zero lists [0] + [0]'],
      steps: [
        { step: 1, title: 'Dummy Head & Carry = 0', activeIdx: 0, cells: ['2 + 5', '4 + 6', '3 + 4'], state: { carry: 0, out: '[]' }, note: 'Start curr pointer at dummy node to build result cleanly.' },
        { step: 2, title: 'Digit 2: 4 + 6 = 10 -> Val 0, Carry 1', activeIdx: 1, cells: ['7', '0 (c=1)', '3 + 4'], state: { carry: 1, out: '[7, 0]' }, note: 'Append sum % 10 = 0 and propagate carry = Math.floor(10 / 10) = 1.' },
        { step: 3, title: 'Digit 3: 3 + 4 + 1 = 8', activeIdx: 2, matchIdx: 2, cells: ['7', '0', '8'], state: { carry: 0, out: '[7, 0, 8]' }, note: 'Done when both lists and carry reach null/0.' }
      ]
    };
  }

  if (combined.includes('dp') || combined.includes('dynamic') || combined.includes('climb') || combined.includes('coin') || combined.includes('knapsack')) {
    return {
      pattern: 'Dynamic Programming (Bottom-Up)',
      intuition:
        'Replace exponential O(2^N) overlapping recursive calls with an iterative DP table that computes each subproblem exactly once.',
      bruteLabel: 'Recursion O(2^N)',
      optimalLabel: 'Bottom-Up DP O(N)',
      timeBadge: 'Time: O(N)',
      spaceBadge: 'Space: O(N) / O(1)',
      stateLabel: 'DP Table',
      complexityData: buildComplexitySeries((n) => Math.min(1000000, Math.pow(2, Math.min(20, n / 15))), (n) => n),
      edgeCases: ['Base cases dp[0] and dp[1]', 'Unreachable states initialized to Infinity / -1', 'Space optimization using rolling variables'],
      steps: [
        { step: 1, title: 'Seed Base Cases dp[0], dp[1]', activeIdx: 1, cells: [1, 1, '?', '?', '?'], state: { dp0: 1, dp1: 1 }, note: 'Base states anchor the recurrence relation.' },
        { step: 2, title: 'Transition dp[2] = dp[1] + dp[0]', activeIdx: 2, cells: [1, 1, 2, '?', '?'], state: { dp2: 2 }, note: 'Reuse cached subproblems in O(1) per state.' },
        { step: 3, title: 'Complete Table dp[4] = 5', activeIdx: 4, matchIdx: 4, cells: [1, 1, 2, 3, 5], state: { answer: 5 }, note: 'Every subproblem solved once.' }
      ]
    };
  }

  if (titleLower.includes('two sum') || combined.includes('hash') || combined.includes('complement')) {
    return {
      pattern: 'Hash Map Complement Lookup',
      intuition:
        'Instead of scanning pairs in O(N²), trade O(N) memory with a Hash Map to check each complement in O(1).',
      bruteLabel: 'Brute O(N²)',
      optimalLabel: 'Optimal O(N)',
      timeBadge: 'Time: O(N)',
      spaceBadge: 'Space: O(N)',
      stateLabel: 'Hash Map',
      complexityData: buildComplexitySeries((n) => n * n, (n) => n),
      edgeCases: ['Duplicate values (e.g. [3, 3], target=6): check before inserting', 'Negative numbers and zero', 'Guaranteed single solution vs no solution'],
      steps: [
        { step: 1, title: 'Initialize Empty Hash Map', activeIdx: -1, cells: [2, 7, 11, 15], state: {}, note: 'Store seen values as { value: index } for O(1) complement lookup.' },
        { step: 2, title: 'Check i = 0 (num = 2)', activeIdx: 0, cells: [2, 7, 11, 15], state: { 2: 0 }, note: 'Complement = 9 - 2 = 7. Not in map yet -> store 2: 0.' },
        { step: 3, title: 'Check i = 1 (num = 7) -> Match!', activeIdx: 1, matchIdx: 0, cells: [2, 7, 11, 15], state: { 2: 0 }, note: 'Complement = 9 - 7 = 2. Found 2 at index 0! Return [0, 1].' }
      ]
    };
  }

  const firstTest = Array.isArray(question?.testCases) && question.testCases.length > 0 ? question.testCases[0] : null;
  const sampleInput = firstTest?.input || 'input = [example]';
  const sampleOutput = firstTest?.expectedOutput || 'expected output';

  return {
    pattern: `${question?.category || 'Algorithmic'} Decomposition`,
    intuition:
      `Break "${title}" into: (1) parse constraints & base cases, (2) eliminate nested O(N²) re-work via indexing/memoization, and (3) verify against edge cases.`,
    bruteLabel: 'Naive O(N²)',
    optimalLabel: 'Optimized O(N)',
    timeBadge: 'Target: O(N) / O(N log N)',
    spaceBadge: 'Space: O(N)',
    stateLabel: 'Trace State',
    complexityData: buildComplexitySeries((n) => n * n, (n) => n),
    edgeCases: [
      'Empty or minimum-size input',
      'Duplicate / negative / boundary values',
      `${Array.isArray(question?.testCases) ? question.testCases.length : 0} configured test case(s) in workspace`
    ],
    steps: [
      { step: 1, title: '1. Parse Input & Constraints', activeIdx: 0, cells: ['Input', 'Process', 'Output'], state: { input: sampleInput }, note: 'Validate input bounds and handle trivial base cases first.' },
      { step: 2, title: '2. Core State Transition', activeIdx: 1, cells: ['Input', 'Process', 'Output'], state: { difficulty: question?.difficulty || 'Medium', category: question?.category || 'General' }, note: 'Maintain invariant state cleanly in a single pass or divide-and-conquer step.' },
      { step: 3, title: '3. Return Verified Output', activeIdx: 2, matchIdx: 2, cells: ['Input', 'Process', 'Output'], state: { expected: sampleOutput }, note: 'Confirm output formatting and types match the test suite contract.' }
    ]
  };
}

export default function PracticeVisualGuide({ question }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const guide = useMemo(() => buildGuideForQuestion(question), [question]);
  const steps = guide.steps;

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [question?.title, question?.id, question?._id]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const current = steps[Math.min(stepIdx, steps.length - 1)];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 1. Core Intuition Card */}
      <div style={{ background: '#f0f5ff', border: '1px solid #c8daf8', borderRadius: '10px', padding: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontWeight: 700, fontSize: '12.5px', color: '#0246a7', marginBottom: '6px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Lightbulb size={15} /> {guide.pattern}
          </span>
          <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#475569' }}>{question?.title || 'Problem'}</span>
        </div>
        <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: '#0e111a' }}>
          {guide.intuition}
        </p>
        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: '#ecfdf5', color: '#047857' }}>
            {guide.timeBadge}
          </span>
          <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: '#e3ecf8', color: '#0246a7' }}>
            {guide.spaceBadge}
          </span>
        </div>
      </div>

      {/* 2. Interactive Step-by-Step Dry Run */}
      <div style={{ background: '#ffffff', border: '1px solid #e4e7ec', borderRadius: '10px', padding: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700, color: '#0e111a' }}>
            <Layers size={14} color="#0246a7" /> Step {current.step}/{steps.length}: {current.title}
          </span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause dry run' : 'Auto-play dry run'}
              title={isPlaying ? 'Pause' : 'Auto-play'}
              style={{ border: '1px solid #c8daf8', background: '#f0f5ff', color: '#0246a7', borderRadius: '6px', padding: '3px 7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              type="button"
              onClick={() => { setIsPlaying(false); setStepIdx(0); }}
              aria-label="Reset dry run"
              title="Reset"
              style={{ border: '1px solid #e4e7ec', background: '#f8fafc', borderRadius: '6px', padding: '3px 6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
            >
              <RotateCcw size={13} />
            </button>
            <button
              type="button"
              onClick={() => { setIsPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}
              disabled={stepIdx === 0}
              aria-label="Previous step"
              style={{ border: '1px solid #e4e7ec', background: '#f8fafc', borderRadius: '6px', padding: '3px 6px', cursor: stepIdx === 0 ? 'not-allowed' : 'pointer' }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => { setIsPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }}
              disabled={stepIdx === steps.length - 1}
              aria-label="Next step"
              style={{ border: '1px solid #e4e7ec', background: '#f8fafc', borderRadius: '6px', padding: '3px 6px', cursor: stepIdx === steps.length - 1 ? 'not-allowed' : 'pointer' }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
          {current.cells.map((val, idx) => {
            const isActive = idx === current.activeIdx;
            const isMatch = idx === current.matchIdx;
            return (
              <div
                key={idx}
                style={{
                  minWidth: '46px',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: isMatch ? '2px solid #059669' : isActive ? '2px solid #0246a7' : '1px solid #e4e7ec',
                  background: isMatch ? '#ecfdf5' : isActive ? '#e3ecf8' : '#f8fafc',
                  color: '#0e111a'
                }}
              >
                <div>{val}</div>
                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 500 }}>idx={idx}</div>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: '11.5px', fontFamily: 'monospace', background: '#f8fafc', border: '1px solid #e4e7ec', borderRadius: '6px', padding: '6px 8px', marginBottom: '8px', color: '#0e111a', overflowX: 'auto' }}>
          <strong>{guide.stateLabel}:</strong> {JSON.stringify(current.state)}
        </div>
        <p style={{ margin: 0, fontSize: '12px', color: '#4b5060', lineHeight: 1.45 }}>
          {current.note}
        </p>
      </div>

      {/* 3. Big-O Operations Growth Chart */}
      <div style={{ background: '#ffffff', border: '1px solid #e4e7ec', borderRadius: '10px', padding: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#0e111a', marginBottom: '8px' }}>
          <TrendingUp size={14} color="#0246a7" /> Complexity Growth: {guide.bruteLabel} vs. {guide.optimalLabel}
        </div>
        <div style={{ width: '100%', height: 165 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={guide.complexityData} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e7ec" />
              <XAxis dataKey="n" tick={{ fontSize: 10, fill: '#606473' }} />
              <YAxis tick={{ fontSize: 10, fill: '#606473' }} />
              <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
              <Legend wrapperStyle={{ fontSize: '10.5px' }} />
              <Line type="monotone" dataKey="bruteForce" name={guide.bruteLabel} stroke="#ef4444" strokeWidth={2} dot={{ r: 2.5 }} />
              <Line type="monotone" dataKey="optimal" name={guide.optimalLabel} stroke="#0246a7" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Edge Cases Checklist */}
      <div style={{ background: '#ffffff', border: '1px solid #e4e7ec', borderRadius: '10px', padding: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#0e111a', marginBottom: '6px' }}>
          <ShieldCheck size={14} color="#047857" /> Edge Cases to Verify
        </div>
        <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11.5px', color: '#4b5060', lineHeight: 1.55 }}>
          {guide.edgeCases.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
