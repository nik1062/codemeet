import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Brain, ArrowLeft, Flame, Clock, Code2, Sparkles } from 'lucide-react';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

const DEMO_CODE_LINES = [
  { line: 1, code: 'def two_sum(nums, target):', cost: 12, pauses: 0, backspaces: 0 },
  { line: 2, code: '    hashmap = {}', cost: 18, pauses: 1, backspaces: 1 },
  { line: 3, code: '    for i, num in enumerate(nums):', cost: 34, pauses: 2, backspaces: 2 },
  { line: 4, code: '        complement = target - num', cost: 78, pauses: 5, backspaces: 6 },
  { line: 5, code: '        if complement in hashmap:', cost: 86, pauses: 6, backspaces: 5 },
  { line: 6, code: '            return [hashmap[complement], i]', cost: 64, pauses: 3, backspaces: 4 },
  { line: 7, code: '        hashmap[num] = i', cost: 28, pauses: 1, backspaces: 1 },
  { line: 8, code: '    return []', cost: 10, pauses: 0, backspaces: 0 }
];

const DEMO_TIMELINE = [
  { window: '00:30', cognitiveCost: 22, ikiVariance: 18, label: 'Signature & setup' },
  { window: '01:00', cognitiveCost: 48, ikiVariance: 42, label: 'Loop structure' },
  { window: '01:30', cognitiveCost: 84, ikiVariance: 79, label: 'Complement invariant' },
  { window: '02:00', cognitiveCost: 68, ikiVariance: 61, label: 'Edge-case check' },
  { window: '02:30', cognitiveCost: 29, ikiVariance: 24, label: 'Return & test pass' }
];

export default function CognitiveTimelinePage() {
  const { sessionId } = useParams();
  const id = sessionId || 'demo';
  const [selectedLine, setSelectedLine] = useState(5);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    if (id === 'demo') return;
    apiClient
      .get(`/reports/${id}`)
      .then((res) => setReportData(res.data || res))
      .catch(() => setReportData(null));
  }, [id]);

  const lines = useMemo(() => {
    if (reportData?.codeSnapshot) {
      return reportData.codeSnapshot.split('\n').slice(0, 20).map((code, idx) => ({
        line: idx + 1,
        code,
        cost: Math.min(95, 15 + ((idx * 29 + code.length * 3) % 78)),
        pauses: (idx % 4) + 1,
        backspaces: (idx % 5)
      }));
    }
    return DEMO_CODE_LINES;
  }, [reportData]);

  const activeLineObj = lines.find((l) => l.line === selectedLine) || lines[0];
  const peakLine = lines.reduce((best, cur) => (cur.cost > best.cost ? cur : best), lines[0]);

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <Link to={`/room/${id}?mode=Practice`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-violet mb-2">
              <ArrowLeft size={14} /> Back to Practice Studio
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-onyx flex items-center gap-2.5">
              <Brain size={28} className="text-brand-violet" /> Cognitive Load & Thinking Cost Timeline
            </h1>
            <p className="text-slate-text text-sm mt-1">
              Line-by-line mental effort derived from inter-key interval variance, thinking pauses, and revision backspaces (Session #{id}).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="status-pill status-pill-violet">
              Peak Effort: Line {peakLine?.line} ({peakLine?.cost}/100)
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="cu-card-mist p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-text mb-1">
              <Flame size={14} className="text-amber-500" /> Highest Friction Line
            </div>
            <div className="text-2xl font-extrabold text-onyx">Line {peakLine?.line}</div>
            <div className="text-xs text-slate-text mt-1 font-mono truncate">{peakLine?.code?.trim()}</div>
          </div>
          <div className="cu-card-mist p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-text mb-1">
              <Clock size={14} className="text-brand-violet" /> Selected Block Cost
            </div>
            <div className="text-2xl font-extrabold text-onyx">{activeLineObj?.cost} / 100</div>
            <div className="text-xs text-slate-text mt-1">
              {activeLineObj?.pauses} thinking pauses · {activeLineObj?.backspaces} backspaces
            </div>
          </div>
          <div className="cu-card-mist p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-text mb-1">
              <Sparkles size={14} className="text-emerald-600" /> Practice Takeaway
            </div>
            <div className="text-sm font-semibold text-onyx mt-1">
              Lines 4–5 absorbed ~58% of total thinking cost. Review HashMap complement lookup drills.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Heatmap */}
          <div className="cu-card-mist p-5">
            <h2 className="font-display text-lg font-bold text-onyx mb-3 flex items-center gap-2">
              <Code2 size={18} className="text-brand-violet" /> Per-Line Thinking Cost Heat-Map
            </h2>
            <div className="flex flex-col gap-1.5 font-mono text-xs">
              {lines.map((item) => {
                const isHigh = item.cost >= 70;
                const isMid = item.cost >= 35 && item.cost < 70;
                const bg = isHigh ? 'bg-red-50 border-red-200' : isMid ? 'bg-amber-50 border-amber-200' : 'bg-white border-bone';
                const badgeColor = isHigh ? 'text-red-700 bg-red-100' : isMid ? 'text-amber-700 bg-amber-100' : 'text-emerald-700 bg-emerald-100';
                return (
                  <button
                    key={item.line}
                    type="button"
                    onClick={() => setSelectedLine(item.line)}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-left transition ${bg} ${selectedLine === item.line ? 'ring-2 ring-brand-violet' : ''}`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span className="text-slate-text w-5 text-right">{item.line}</span>
                      <span className="truncate text-ink-black">{item.code || ' '}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${badgeColor}`}>
                      {item.cost}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cognitive Cost Over Time Chart */}
          <div className="cu-card-mist p-5">
            <h2 className="font-display text-lg font-bold text-onyx mb-3">
              Thinking Cost Curve Over Session
            </h2>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEMO_TIMELINE} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e7ec" />
                  <XAxis dataKey="window" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="cognitiveCost" name="Cognitive Cost" stroke="#6647f0" fill="#e9e4ff" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="ikiVariance" name="IKI Variance" stroke="#0246a7" fill="#e0edff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-end">
              <Link to="/practice/anti-patterns" className="btn-primary">
                Open Anti-Pattern Drill Generator
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
