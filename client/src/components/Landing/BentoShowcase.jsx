import React, { useState } from 'react';
import { Code2, Video, Edit3, Activity, Clock, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import SpotlightCard from '../Motion/SpotlightCard/SpotlightCard';
import TiltedCard from '../Motion/TiltedCard/TiltedCard';
import BorderGlow from '../Motion/BorderGlow/BorderGlow';
import GlareHover from '../Motion/GlareHover/GlareHover';
import AnimatedContent from '../Motion/AnimatedContent/AnimatedContent';

const DVR_MINI_STEPS = [
  { time: '00:00', label: 'Stub initialized' },
  { time: '09:15', label: 'HashMap declared' },
  { time: '18:40', label: 'O(n) loop verified' },
  { time: '34:10', label: '3/3 Tests Passed' }
];

export default function BentoShowcase() {
  const [peerSynced, setPeerSynced] = useState(false);
  const [activeNode, setActiveNode] = useState('Yjs CRDT');
  const [dvrIndex, setDvrIndex] = useState(2);

  return (
    <div className="grid grid-cols-12 gap-5">
      {/* 1. Real-Time CRDT Sync (Span 7) */}
      <AnimatedContent className="col-span-12 lg:col-span-7" distance={24} duration={0.6}>
        <SpotlightCard
          theme="light"
          spotlightColor="#6647f0"
          intensity={0.12}
          spotlightSize={260}
          className="!rounded-[16px] !p-6 !border !border-bone !bg-mist !shadow-none h-full flex flex-col justify-between gap-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bento-icon-badge !mb-0 !w-9 !h-9">
                  <Code2 size={18} />
                </span>
                <span className="status-pill status-pill-violet">Yjs CRDT • &lt;42ms</span>
              </div>
              <h3 className="font-display text-[19px] font-bold tracking-[-0.02em] text-onyx m-0">
                Real-Time CRDT Sync
              </h3>
              <p className="text-[14px] text-slate-text mt-1 mb-0">
                Conflict-free Lamport-timestamped editing across Monaco instances with zero merge locks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPeerSynced((s) => !s)}
              className="btn-ghost text-[12px] py-1.5 px-3 bg-signal-white whitespace-nowrap"
            >
              {peerSynced ? 'Reset Peer' : 'Simulate Peer Edit'}
            </button>
          </div>

          <div className="bg-signal-white border border-bone rounded-[12px] p-4 font-mono text-[12px] leading-relaxed text-onyx">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-bone text-[11px] text-ash">
              <span>two_sum.py</span>
              <div className="flex items-center gap-2">
                <span className="status-pill status-pill-violet">Sarah (L3)</span>
                <span className="status-pill status-pill-progress">Alex (L4)</span>
              </div>
            </div>
            <div>
              <span className="text-ash mr-3">1</span>
              <span>def two_sum(nums, target):</span>
            </div>
            <div>
              <span className="text-ash mr-3">2</span>
              <span>{'    '}seen = {'{}'} </span>
              <span className="px-1.5 py-0.5 rounded bg-brand-violet/10 text-brand-violet text-[11px]">| Sarah</span>
            </div>
            <div>
              <span className="text-ash mr-3">3</span>
              <span>
                {peerSynced
                  ? '    return [seen[target - n], i]  # Synced!'
                  : '    for i, n in enumerate(nums):'}
              </span>
              <span className="ml-2 px-1.5 py-0.5 rounded bg-signal-blue/10 text-signal-blue text-[11px]">| Alex</span>
            </div>
          </div>
        </SpotlightCard>
      </AnimatedContent>

      {/* 2. LiveKit WebRTC Video (Span 5) — 3D TiltedCard */}
      <AnimatedContent className="col-span-12 lg:col-span-5" distance={24} duration={0.6} delay={0.08}>
        <TiltedCard
          containerHeight="100%"
          containerWidth="100%"
          rotateAmplitude={7}
          scaleOnHover={1.02}
          glare={0.18}
          glareColor="#0091ff"
          shadow={0.12}
          radius={16}
          flipOnClick={false}
          showTooltip={false}
        >
          <div className="bg-signal-white border border-bone rounded-[16px] p-6 h-full flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="bento-icon-badge !mb-0 !w-9 !h-9">
                  <Video size={18} />
                </span>
                <span className="status-pill status-pill-done">SFU • 18ms RTT</span>
              </div>
              <h3 className="font-display text-[19px] font-bold tracking-[-0.02em] text-onyx m-0">
                LiveKit WebRTC Video
              </h3>
              <p className="text-[14px] text-slate-text mt-1 mb-0">
                Multi-track SFU video &amp; audio keeping upload bandwidth flat for every participant.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-mist border border-bone rounded-[10px] p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-pill bg-brand-violet text-signal-white text-[10px] font-bold flex items-center justify-center">
                    SL
                  </span>
                  <span className="text-[12px] font-bold text-onyx">Sarah</span>
                </div>
                <div className="flex items-end gap-1 h-4">
                  <span className="w-1 bg-brand-violet rounded-pill h-2 animate-pulse" />
                  <span className="w-1 bg-brand-violet rounded-pill h-4 animate-pulse" />
                  <span className="w-1 bg-brand-violet rounded-pill h-3 animate-pulse" />
                  <span className="w-1 bg-brand-violet rounded-pill h-2 animate-pulse" />
                </div>
              </div>
              <div className="bg-mist border border-bone rounded-[10px] p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-pill bg-signal-blue text-signal-white text-[10px] font-bold flex items-center justify-center">
                    AK
                  </span>
                  <span className="text-[12px] font-bold text-onyx">Alex</span>
                </div>
                <div className="flex items-end gap-1 h-4">
                  <span className="w-1 bg-emerald-accent rounded-pill h-1.5" />
                  <span className="w-1 bg-emerald-accent rounded-pill h-2.5" />
                  <span className="w-1 bg-emerald-accent rounded-pill h-1.5" />
                  <span className="w-1 bg-emerald-accent rounded-pill h-3" />
                </div>
              </div>
            </div>
          </div>
        </TiltedCard>
      </AnimatedContent>

      {/* 3. System Design Whiteboard (Span 4) */}
      <AnimatedContent className="col-span-12 md:col-span-4" distance={24} duration={0.6} delay={0.1}>
        <SpotlightCard
          theme="light"
          spotlightColor="#00c07a"
          intensity={0.12}
          spotlightSize={200}
          className="!rounded-[16px] !p-6 !border !border-bone !bg-mist !shadow-none h-full flex flex-col justify-between gap-4"
        >
          <div>
            <span className="bento-icon-badge !w-9 !h-9 mb-3">
              <Edit3 size={18} />
            </span>
            <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-onyx m-0">
              System Design Whiteboard
            </h3>
            <p className="text-[13.5px] text-slate-text mt-1 mb-0">
              Synchronized Excalidraw canvas for distributed architecture diagrams.
            </p>
          </div>
          <div className="flex items-center justify-between gap-1.5 bg-signal-white border border-dashed border-cloud rounded-[10px] p-2.5">
            {['Gateway', 'Yjs CRDT', 'Mongo'].map((node) => (
              <button
                key={node}
                type="button"
                onClick={() => setActiveNode(node)}
                className={`px-2.5 py-1 rounded-[8px] text-[11px] font-bold cursor-pointer transition-all ${
                  activeNode === node
                    ? 'bg-ink-black text-signal-white border border-ink-black'
                    : 'bg-mist text-carbon border border-bone'
                }`}
              >
                {node}
              </button>
            ))}
          </div>
        </SpotlightCard>
      </AnimatedContent>

      {/* 4. Anti-Cheat Telemetry (Span 4) */}
      <AnimatedContent className="col-span-12 md:col-span-4" distance={24} duration={0.6} delay={0.16}>
        <BorderGlow
          backgroundColor="#ffffff"
          borderRadius={16}
          glowColor="210 95 55"
          colors={['#0091ff', '#6647f0', '#00c07a']}
          fillOpacity={0.18}
          glowRadius={26}
          className="border border-bone h-full"
        >
          <div className="p-6 h-full flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bento-icon-badge !mb-0 !w-9 !h-9">
                  <Activity size={18} />
                </span>
                <span className="status-pill status-pill-done">310 CPM</span>
              </div>
              <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-onyx m-0">
                Anti-Cheat Telemetry
              </h3>
              <p className="text-[13.5px] text-slate-text mt-1 mb-0">
                Passive cadence velocity, paste burst, and window focus tracking.
              </p>
            </div>
            <svg viewBox="0 0 200 42" className="w-full h-10 bg-mist rounded-[8px] border border-bone p-1">
              <polyline
                fill="none"
                stroke="#0091ff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="4,30 28,24 52,27 76,15 100,20 124,12 148,18 172,10 196,14"
              />
            </svg>
          </div>
        </BorderGlow>
      </AnimatedContent>

      {/* 5. Keystroke DVR Replay (Span 4) */}
      <AnimatedContent className="col-span-12 md:col-span-4" distance={24} duration={0.6} delay={0.22}>
        <GlareHover
          width="100%"
          height="100%"
          background="#f8f9fa"
          borderRadius="16px"
          borderColor="#e8e8e8"
          glareColor="#6647f0"
          glareOpacity={0.14}
          blendMode="multiply"
          className="w-full h-full"
        >
          <div className="p-6 w-full h-full flex flex-col justify-between gap-4 text-left">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bento-icon-badge !mb-0 !w-9 !h-9">
                  <Clock size={18} />
                </span>
                <span className="status-pill status-pill-neutral">{DVR_MINI_STEPS[dvrIndex].time}</span>
              </div>
              <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-onyx m-0">
                Keystroke DVR Replay
              </h3>
              <p className="text-[13.5px] text-slate-text mt-1 mb-0">
                {DVR_MINI_STEPS[dvrIndex].label} — scrub 0.5x to 5x.
              </p>
            </div>
            <div className="bg-signal-white border border-bone rounded-[10px] p-2.5 flex items-center justify-between gap-1">
              {DVR_MINI_STEPS.map((step, i) => (
                <button
                  key={step.time}
                  type="button"
                  onClick={() => setDvrIndex(i)}
                  className={`flex-1 py-1 rounded-pill text-[10.5px] font-mono font-bold cursor-pointer border-0 transition-colors ${
                    dvrIndex === i
                      ? 'bg-ink-black text-signal-white'
                      : 'bg-mist text-slate-text hover:text-ink-black'
                  }`}
                >
                  {step.time}
                </button>
              ))}
            </div>
          </div>
        </GlareHover>
      </AnimatedContent>

      {/* 6. Full-Width Bottom Split Card: AI Rubrics & Plagiarism (Span 12) */}
      <AnimatedContent className="col-span-12" distance={24} duration={0.6} delay={0.26}>
        <SpotlightCard
          theme="light"
          spotlightColor="#6647f0"
          intensity={0.1}
          spotlightSize={320}
          className="!rounded-[16px] !p-6 !border !border-bone !bg-signal-white !shadow-none"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="bento-icon-badge !mb-0 !w-9 !h-9">
                  <ShieldCheck size={18} />
                </span>
                <span className="status-pill status-pill-teal">
                  <Sparkles size={11} /> Automated Scoring
                </span>
              </div>
              <h3 className="font-display text-[20px] font-bold tracking-[-0.02em] text-onyx m-0">
                AI Rubrics &amp; Plagiarism Audit
              </h3>
              <p className="text-[14px] text-slate-text mt-1.5 mb-0">
                Evaluate submissions against weighted interviewer rubrics (Correctness, Modularity, Big-O) alongside 3-line structural sliding-window plagiarism detection.
              </p>
            </div>
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Correctness', score: '96%', color: '#00c07a' },
                { label: 'Modularity', score: '92%', color: '#0091ff' },
                { label: 'Similarity Risk', score: '0%', color: '#6647f0' }
              ].map((bar) => (
                <div key={bar.label} className="bg-mist border border-bone rounded-[12px] p-3.5">
                  <div className="mono-meta-label mb-1">{bar.label}</div>
                  <div className="font-display text-[24px] font-extrabold text-onyx flex items-center gap-1.5">
                    {bar.score}
                    <CheckCircle2 size={15} color={bar.color} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </AnimatedContent>
    </div>
  );
}
