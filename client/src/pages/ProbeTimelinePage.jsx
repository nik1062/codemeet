import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageSquarePlus, ArrowLeft, Clock, Code2, Sparkles } from 'lucide-react';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

const DEMO_PROBES = [
  {
    id: 'probe_1',
    timeSec: 185,
    category: 'clarification',
    text: 'Asked candidate to clarify duplicate-element handling in nums.',
    author: 'Lead Interviewer',
    lineCount: 4,
    codeSnapshot: 'def two_sum(nums, target):\n    hashmap = {}'
  },
  {
    id: 'probe_2',
    timeSec: 420,
    category: 'complexity',
    text: 'Probed why lookup happens before insertion (O(N) single pass).',
    author: 'Lead Interviewer',
    lineCount: 7,
    codeSnapshot: '        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]'
  },
  {
    id: 'probe_3',
    timeSec: 690,
    category: 'edge_case',
    text: 'Requested dry run on negative numbers and empty array [].',
    author: 'Lead Interviewer',
    lineCount: 8,
    codeSnapshot: '    return []'
  }
];

function formatSec(sec) {
  const m = Math.floor((sec || 0) / 60).toString().padStart(2, '0');
  const s = ((sec || 0) % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function ProbeTimelinePage() {
  const { sessionId } = useParams();
  const id = sessionId || 'demo';
  const [probes, setProbes] = useState(DEMO_PROBES);

  useEffect(() => {
    const localKey = `codemeet_probes_${id}`;
    let localList = [];
    try {
      localList = JSON.parse(localStorage.getItem(localKey) || '[]');
    } catch {
      localList = [];
    }

    if (id === 'demo') {
      if (localList.length > 0) setProbes(localList);
      return;
    }

    apiClient
      .get(`/sessions/${id}/probes`)
      .then((res) => {
        const data = res.data || res;
        if (Array.isArray(data) && data.length > 0) {
          setProbes(data);
        } else if (localList.length > 0) {
          setProbes(localList);
        }
      })
      .catch(() => {
        if (localList.length > 0) setProbes(localList);
      });
  }, [id]);

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <Link to={`/room/${id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-violet mb-2">
              <ArrowLeft size={14} /> Back to Live Studio
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-onyx flex items-center gap-2.5">
              <MessageSquarePlus size={28} className="text-brand-violet" /> Structured Probe Path Timeline
            </h1>
            <p className="text-slate-text text-sm mt-1">
              Interviewer questions and hints temporally linked to exact code snapshots (Session #{id}).
            </p>
          </div>
          <Link to={`/room/${id}/report`} className="btn-primary">
            <Sparkles size={15} /> Open Session Report
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          {probes.map((p, idx) => (
            <div key={p.id || idx} className="cu-card-mist p-6">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="status-pill status-pill-violet inline-flex items-center gap-1">
                    <Clock size={12} /> {formatSec(p.timeSec)}
                  </span>
                  <span className="status-pill status-pill-neutral uppercase">{p.category}</span>
                </div>
                <span className="text-xs text-slate-text font-medium">
                  Stamped by {p.author || 'Interviewer'} · {p.lineCount || 0} lines
                </span>
              </div>
              <p className="font-display text-base font-bold text-onyx mb-3">{p.text}</p>
              {p.codeSnapshot && (
                <div className="bg-white border border-bone rounded-lg p-3 font-mono text-xs text-ink-black overflow-x-auto">
                  <div className="text-[11px] font-bold text-slate-text mb-1 flex items-center gap-1">
                    <Code2 size={12} /> Captured Code Snapshot
                  </div>
                  <pre className="m-0 whitespace-pre-wrap">{p.codeSnapshot}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
