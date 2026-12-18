import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Target, Play, CheckCircle2, Layers } from 'lucide-react';
import AppNavbar from '../components/Layout/AppNavbar';

const MISTAKE_SIGNATURES = [
  {
    id: 'sig-off-by-one',
    name: 'Off-by-One & Inclusive Bound Drift',
    frequency: 7,
    severity: 'High',
    pattern: 'Binary Search / Sliding Window',
    description: 'Loop condition uses `left < right` instead of `left <= right`, skipping single-element midpoints.',
    recommendedQuestionId: '4',
    recommendedTitle: 'Median of Two Sorted Arrays'
  },
  {
    id: 'sig-duplicate-self',
    name: 'Self-Complement Reuse in Hash Map',
    frequency: 5,
    severity: 'Medium',
    pattern: 'Hash Map Lookup',
    description: 'Inserting element into the map before checking `target - num`, allowing index `i` to match itself.',
    recommendedQuestionId: '1',
    recommendedTitle: 'Two Sum'
  },
  {
    id: 'sig-window-reset',
    name: 'Left Pointer Regression in Sliding Window',
    frequency: 4,
    severity: 'Medium',
    pattern: 'Two Pointers / String',
    description: 'Updating `left = lastSeen[ch] + 1` without `Math.max(left, ...)` moves the left boundary backwards.',
    recommendedQuestionId: '3',
    recommendedTitle: 'Longest Substring Without Repeating Characters'
  },
  {
    id: 'sig-tail-carry',
    name: 'Missing Final Carry Node in Linked Lists',
    frequency: 3,
    severity: 'Low',
    pattern: 'Linked List Traversal',
    description: 'Terminating traversal when both list pointers become null while `carry === 1` remains.',
    recommendedQuestionId: '2',
    recommendedTitle: 'Add Two Numbers'
  }
];

export default function AntiPatternsPage() {
  const [selectedPattern, setSelectedPattern] = useState('All');

  const patterns = ['All', ...new Set(MISTAKE_SIGNATURES.map((s) => s.pattern))];
  const filtered = selectedPattern === 'All'
    ? MISTAKE_SIGNATURES
    : MISTAKE_SIGNATURES.filter((s) => s.pattern === selectedPattern);

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="mono-meta-label block">Personalized Learning Loop</span>
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1 flex items-center gap-2.5">
              <Target size={30} className="text-brand-violet" /> Mistake Signature Library
            </h1>
            <p className="text-slate-text text-sm mt-1">
              Recurring failure modes clustered from your test runs, paired with 1-click Practice Studio micro-drills.
            </p>
          </div>
          <Link to="/practice/cognitive-timeline/demo" className="btn-secondary">
            <Layers size={15} /> View Cognitive Load Timeline
          </Link>
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-6">
          {patterns.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPattern(p)}
              className={selectedPattern === p ? 'btn-primary' : 'btn-secondary'}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((sig) => (
            <div key={sig.id} className="cu-card-mist p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="status-pill status-pill-neutral">{sig.pattern}</span>
                  <span className={`status-pill ${sig.severity === 'High' ? 'status-pill-violet' : sig.severity === 'Medium' ? 'status-pill-progress' : 'status-pill-done'}`}>
                    {sig.severity} · {sig.frequency} occurrences
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-onyx flex items-center gap-2 mb-1.5">
                  <AlertTriangle size={17} className="text-amber-500 shrink-0" />
                  {sig.name}
                </h2>
                <p className="text-sm text-slate-text leading-relaxed">{sig.description}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-bone">
                <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 size={14} /> Target Drill: {sig.recommendedTitle}
                </span>
                <Link
                  to={`/room/demo?questionId=${sig.recommendedQuestionId}&mode=Practice`}
                  className="btn-primary"
                >
                  <Play size={14} /> Launch Drill
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
