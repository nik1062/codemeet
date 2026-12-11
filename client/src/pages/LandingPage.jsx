import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  ShieldCheck,
  FileText,
  Play,
  Layers,
  Video,
  Edit3,
  Clock,
  Database,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Check,
  Mic,
  MicOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import GlareHover from '../components/Motion/GlareHover/GlareHover';
import BorderGlow from '../components/Motion/BorderGlow/BorderGlow';
import BlurText from '../components/Motion/BlurText/BlurText';
import GradientText from '../components/Motion/GradientText/GradientText';
import CountUp from '../components/Motion/CountUp/CountUp';
import ClickSpark from '../components/Motion/ClickSpark/ClickSpark';
import Magnet from '../components/Motion/Magnet/Magnet';
import LogoLoop from '../components/Motion/LogoLoop/LogoLoop';
import AnimatedContent from '../components/Motion/AnimatedContent/AnimatedContent';
import SpringSlidingTabs from '../components/Motion/SpringSlidingTabs';
import BentoShowcase from '../components/Landing/BentoShowcase';
import './LandingPage.css';

const DVR_FRAMES = [
  { time: '00:00', label: 'Starter stub', code: `def two_sum(nums, target):\n    # Planning O(n) hash map\n    pass` },
  { time: '08:45', label: 'Brute force draft', code: `def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]` },
  { time: '19:20', label: 'Hash map refactor', code: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i` },
  { time: '34:10', label: 'Verified & typed', code: `def two_sum(nums: list[int], target: int) -> list[int]:\n    hashmap = {} # O(1) lookup\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in hashmap:\n            return [hashmap[comp], i]\n        hashmap[num] = i\n    return []` },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFeaturePill, setActiveFeaturePill] = useState('Live IDE');
  const [previewTestsRan, setPreviewTestsRan] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [selectedNode, setSelectedNode] = useState('Yjs CRDT Sync');
  const [dvrStep, setDvrStep] = useState(3);

  // Interactive Anti-Cheat Demo State
  const [demoText, setDemoText] = useState(
`// Paste any snippet into this candidate scratchpad to test live telemetry
function solveTwoSum(nums, target) {
  // Try pasting a block of code from anywhere...
}`
  );
  const [demoIntegrityScore, setDemoIntegrityScore] = useState(100);
  const [demoPasteLogs, setDemoPasteLogs] = useState([]);
  const [demoKeystrokes, setDemoKeystrokes] = useState(74);
  const [snapshotDomain, setSnapshotDomain] = useState('DSA');
  const [activeStep, setActiveStep] = useState('01');

  const SNAPSHOT_DATA = {
    DSA: [
      { label: 'Time Complexity', value: 'O(n) Optimal', color: '#6ee7b7' },
      { label: 'Code Modularity', value: '9.2 / 10', color: '#ffffff' },
      { label: 'Behavioral Integrity', value: '96% Clean', color: '#0091ff' }
    ],
    'System Design': [
      { label: 'Partition Tolerance', value: 'CRDT Eventual', color: '#6ee7b7' },
      { label: 'Scalability Depth', value: '9.5 / 10', color: '#ffffff' },
      { label: 'Diagram Coverage', value: '4/4 Services', color: '#0091ff' }
    ],
    Backend: [
      { label: 'Query Efficiency', value: 'Indexed O(1)', color: '#6ee7b7' },
      { label: 'Auth & Validation', value: '9.4 / 10', color: '#ffffff' },
      { label: 'Sandbox Tests', value: '12/12 Passing', color: '#0091ff' }
    ]
  };

  const simulatePasteBurst = () => {
    const burst = `function solveTwoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) return [map.get(diff), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`;
    setDemoText(burst);
    setDemoIntegrityScore((prev) => Math.max(42, prev - 32));
    setDemoPasteLogs((prev) => [
      {
        id: Date.now(),
        chars: burst.length,
        lines: burst.split('\n').length,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      },
      ...prev.slice(0, 4)
    ]);
    toast.error(`LLM Paste Burst detected: ${burst.length} chars (+9 lines).`);
  };

  const simulateHumanTyping = () => {
    setDemoIntegrityScore(100);
    setDemoPasteLogs([]);
    setDemoKeystrokes((k) => k + 28);
    setDemoText(`function solveTwoSum(nums, target) {\n  const seen = {}; // typed organically at 310 CPM\n  for (let i = 0; i < nums.length; i++) {\n    if (seen[target - nums[i]] !== undefined) return [seen[target - nums[i]], i];\n    seen[nums[i]] = i;\n  }\n}`);
    toast.success('Organic typing cadence verified (310 CPM • 100% Integrity)');
  };

  const handleDemoPaste = (e) => {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    const charCount = pastedText.length;
    const lines = pastedText.split('\n').length;

    if (charCount > 5) {
      const penalty = Math.min(35, Math.max(10, Math.round(charCount / 4)));
      setDemoIntegrityScore((prev) => Math.max(25, prev - penalty));

      const newLog = {
        id: Date.now(),
        chars: charCount,
        lines,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      setDemoPasteLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      toast.error(`Paste detected: ${charCount} chars (+${lines} lines). Integrity score updated.`);
    }
  };

  const resetDemo = () => {
    setDemoIntegrityScore(100);
    setDemoPasteLogs([]);
    setDemoKeystrokes(74);
    setDemoText(
`// Paste any snippet into this candidate scratchpad to test live telemetry
function solveTwoSum(nums, target) {
  // Try pasting a block of code from anywhere...
}`
    );
    toast.success('Anti-cheat demo sandbox reset to 100%');
  };

  const featureTags = ['Live IDE', 'WebRTC Video', 'Whiteboard', 'Telemetry', 'DVR Replay'];

  const trustLogos = [
    { node: <span className="trust-logo-item"><Code2 size={16} /> Monaco Engine</span>, title: 'Monaco Engine' },
    { node: <span className="trust-logo-item"><Cpu size={16} /> Yjs CRDT</span>, title: 'Yjs CRDT' },
    { node: <span className="trust-logo-item"><Video size={16} /> LiveKit SFU</span>, title: 'LiveKit SFU' },
    { node: <span className="trust-logo-item"><Edit3 size={16} /> Excalidraw</span>, title: 'Excalidraw' },
    { node: <span className="trust-logo-item"><Database size={16} /> MongoDB</span>, title: 'MongoDB' },
    { node: <span className="trust-logo-item"><ShieldCheck size={16} /> Zod Validation</span>, title: 'Zod Validation' }
  ];

  return (
    <ClickSpark sparkColor={['#6647f0', '#0091ff', '#16c0a4']} sparkSize={12} sparkRadius={22} sparkCount={8}>
      <div className="landing-wrapper">
      {/* ========================================================
          1. NAVBAR
      ======================================================== */}
      <header className="landing-nav" role="banner">
        <div className="landing-nav-inner">
          <Link to="/" className="nav-brand-group" aria-label="CodeMeet AI Home">
            <div className="brand-badge">
              <Code2 size={18} />
            </div>
            <span>CodeMeet AI</span>
          </Link>

          <nav className="nav-links-desktop" aria-label="Primary Navigation">
            <a href="#preview" className="nav-link-item">Live Room</a>
            <a href="#problems" className="nav-link-item">Why CodeMeet</a>
            <a href="#features" className="nav-link-item">Features</a>
            <a href="#demo" className="nav-link-item">Anti-Cheat Demo</a>
            <a href="#how-it-works" className="nav-link-item">How It Works</a>
            <a href="#tech" className="nav-link-item">Architecture</a>
          </nav>

          <div className="nav-actions-group">
            <Link to="/login" className="nav-pill-login">Login</Link>
            <Link to="/signup" className="nav-pill-signup">Sign Up</Link>
          </div>

          <button
            className="mobile-hamburger-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" role="navigation" aria-label="Mobile Navigation">
          <a href="#preview" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Live Room</a>
          <a href="#problems" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Why CodeMeet</a>
          <a href="#features" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#demo" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Anti-Cheat Demo</a>
          <a href="#how-it-works" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
          <a href="#tech" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Architecture</a>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <Link to="/login" className="nav-pill-login" style={{ flex: 1, textAlign: 'center' }}>Login</Link>
            <Link to="/signup" className="nav-pill-signup" style={{ flex: 1, textAlign: 'center' }}>Sign Up</Link>
          </div>
        </div>
      )}

      {/* ========================================================
          2. HERO SPLIT SECTION
      ======================================================== */}
      <section className="hero-section hero-marble-grid" id="hero">
        <div className="hero-split-grid">
          <div>
            <div className="hero-eyebrow-pill">
              <span className="hero-eyebrow-tag">AI Viva</span>
              <span className="hero-eyebrow-text">CRDT Sync + Passive Behavioral Telemetry</span>
            </div>

            <h1 className="hero-headline">
              <BlurText
                text="Interviews you can"
                delay={70}
                animateBy="words"
                direction="top"
                trigger="mount"
                className="block"
              />
              <GradientText
                colors={['#0091ff', '#6647f0', '#fa18e3', '#0091ff']}
                animationSpeed={5}
                className="inline-block"
              >
                actually trust.
              </GradientText>
            </h1>

            <p className="hero-subtext">
              One unified technical assessment workspace combining sub-50ms CRDT code sync, LiveKit WebRTC video, keystroke DVR replay, and automated AI rubric evaluation.
            </p>

            <ul className="hero-checklist">
              <li className="hero-checklist-item">
                <Check size={18} color="#0091ff" strokeWidth={2.5} />
                <span><strong>Save time.</strong> One link for code, video, whiteboard, and scoring.</span>
              </li>
              <li className="hero-checklist-item">
                <Check size={18} color="#0091ff" strokeWidth={2.5} />
                <span><strong>Verify authenticity.</strong> Passive cadence &amp; paste burst telemetry.</span>
              </li>
              <li className="hero-checklist-item">
                <Check size={18} color="#0091ff" strokeWidth={2.5} />
                <span><strong>Audit every decision.</strong> Deterministic DVR replay &amp; AI rubrics.</span>
              </li>
            </ul>

            <div className="hero-cta-group">
              <Magnet padding={50} magnetStrength={3}>
                <Link to="/sessions/create" className="btn-hero-primary">
                  Create a Session
                  <ArrowRight size={16} />
                </Link>
              </Magnet>
              <Magnet padding={50} magnetStrength={3}>
                <div className="conic-border-pill">
                  <Link to="/room/demo" className="conic-border-pill-inner">
                    <Play size={14} color="#0091ff" />
                    View Demo Room
                  </Link>
                </div>
              </Magnet>
            </div>

            <div className="hero-feature-pills">
              <SpringSlidingTabs
                items={featureTags}
                activeItem={activeFeaturePill}
                onChange={setActiveFeaturePill}
              />
            </div>
          </div>

          {/* Right Column: Dense Product UI Screenshot Card */}
          <AnimatedContent direction="vertical" distance={24} duration={0.7} trigger="mount">
            <div className="preview-browser-frame" id="preview">
            <div className="preview-top-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>
                  Session #204 — SDE-2 Algorithms
                </span>
                <span className="status-pill status-pill-done">LIVE</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: '#646464', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-sometype-mono)' }}>
                  <Clock size={13} color="#0091ff" /> 42:15
                </span>
                <span className="status-pill status-pill-progress">IN PROGRESS</span>
              </div>
            </div>

            <div className="preview-studio-body">
              <div className="preview-left-dock">
                <div className="preview-participant-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono-meta-label">Participants</span>
                    <div className="avatar-cluster">
                      <span className="avatar-circle" style={{ background: '#6647f0' }}>SL</span>
                      <span className="avatar-circle" style={{ background: '#0091ff' }}>AK</span>
                      <span className="avatar-circle" style={{ background: '#202020' }}>AI</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#202020' }}>Sarah &amp; Alex</div>
                </div>

                <div className="preview-participant-card">
                  <span className="mono-meta-label">Telemetry</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ color: '#646464' }}>Cadence</span>
                    <span style={{ color: '#00c07a', fontWeight: 700 }}>310 CPM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ color: '#646464' }}>Integrity</span>
                    <span style={{ color: '#6647f0', fontWeight: 700 }}>96%</span>
                  </div>
                </div>

                <div className="preview-participant-card">
                  <span className="mono-meta-label">Rubric</span>
                  <span className="status-pill status-pill-violet" style={{ width: 'fit-content' }}>Big-O Optimal</span>
                  <span className="status-pill status-pill-teal" style={{ width: 'fit-content' }}>3/3 Tests Pass</span>
                </div>
              </div>

              <div className="preview-editor-view">
                <div className="preview-editor-header">
                  <span>
                    {activeFeaturePill === 'Live IDE' && 'solution.py'}
                    {activeFeaturePill === 'WebRTC Video' && 'LiveKit SFU • 3 Tracks'}
                    {activeFeaturePill === 'Whiteboard' && 'system_design.excalidraw'}
                    {activeFeaturePill === 'Telemetry' && 'sentinel_v2.stream'}
                    {activeFeaturePill === 'DVR Replay' && `dvr_timeline.json • ${DVR_FRAMES[dvrStep].time}`}
                  </span>
                  <span>{activeFeaturePill}</span>
                </div>

                {activeFeaturePill === 'Live IDE' && (
                  <>
                    <pre className="preview-code-content" style={{ fontSize: '11.5px' }}>
{`def two_sum(nums, target):
    hashmap = {} # O(1) lookup
    for i, num in enumerate(nums):
        comp = target - num
        if comp in hashmap:
            return [hashmap[comp], i]
        hashmap[num] = i
    return []`}
                    </pre>
                    <div className="preview-terminal-dock">
                      <span>
                        {previewTestsRan ? (
                          <><strong style={{ color: '#00c07a' }}>PASS</strong> 3/3 unit tests (12ms)</>
                        ) : (
                          <span style={{ color: '#646464' }}>Ready to execute in isolated sandbox</span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewTestsRan(true);
                          toast.success('Sandbox tests passed: 3/3 (12ms)');
                        }}
                        className="btn-primary"
                        style={{ padding: '5px 12px', fontSize: '11.5px' }}
                      >
                        <Play size={11} /> {previewTestsRan ? 'Re-run' : 'Run Tests'}
                      </button>
                    </div>
                  </>
                )}

                {activeFeaturePill === 'WebRTC Video' && (
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'space-between' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div style={{ background: '#f8f9fa', border: '1px solid #e8e8e8', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '9999px', background: '#6647f0', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>SL</div>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#090c1d' }}>Sarah Lin</div>
                        <span className="status-pill status-pill-violet" style={{ width: 'fit-content' }}>Host • Speaking</span>
                      </div>
                      <div style={{ background: '#f8f9fa', border: '1px solid #e8e8e8', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '9999px', background: '#0091ff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>AK</div>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#090c1d' }}>Alex Kim</div>
                        <span className="status-pill status-pill-done" style={{ width: 'fit-content' }}>Candidate • Coder</span>
                      </div>
                    </div>
                    <div className="preview-terminal-dock" style={{ borderRadius: '10px', border: '1px solid #e8e8e8' }}>
                      <span style={{ fontSize: '12px', color: '#646464' }}>SFU Bitrate: 1.4 Mbps • 18ms RTT</span>
                      <button
                        type="button"
                        onClick={() => setMicMuted((m) => !m)}
                        className="btn-ghost"
                        style={{ padding: '4px 12px', fontSize: '11.5px' }}
                      >
                        {micMuted ? <MicOff size={12} color="#dc2626" /> : <Mic size={12} color="#00c07a" />}
                        {micMuted ? 'Unmute' : 'Mic Live'}
                      </button>
                    </div>
                  </div>
                )}

                {activeFeaturePill === 'Whiteboard' && (
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'center', padding: '24px 12px', background: '#f8f9fa', borderRadius: '10px', border: '1px dashed #d4d4d4' }}>
                      {['API Gateway', 'Yjs CRDT Sync', 'LiveKit SFU', 'MongoDB'].map((node) => (
                        <button
                          key={node}
                          type="button"
                          onClick={() => setSelectedNode(node)}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '10px',
                            border: selectedNode === node ? '1.5px solid #0091ff' : '1px solid #e8e8e8',
                            background: selectedNode === node ? '#ffffff' : '#f8f9fa',
                            color: '#090c1d',
                            fontWeight: 700,
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          {node}
                        </button>
                      ))}
                    </div>
                    <div className="preview-terminal-dock" style={{ borderRadius: '10px', border: '1px solid #e8e8e8' }}>
                      <span>Selected node: <strong>{selectedNode}</strong></span>
                      <span className="status-pill status-pill-progress">Excalidraw Sync</span>
                    </div>
                  </div>
                )}

                {activeFeaturePill === 'Telemetry' && (
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {[
                        { label: 'Typing Cadence', value: '310 CPM', pill: 'Organic' },
                        { label: 'Window Focus Stability', value: '100%', pill: 'No Blur' },
                        { label: 'Large Paste Bursts', value: '0 Events', pill: 'Verified' }
                      ].map((row) => (
                        <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8f9fa', border: '1px solid #e8e8e8', borderRadius: '10px', fontSize: '12.5px' }}>
                          <span style={{ color: '#646464' }}>{row.label}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong style={{ color: '#090c1d', fontFamily: 'var(--font-sometype-mono)' }}>{row.value}</strong>
                            <span className="status-pill status-pill-done">{row.pill}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="preview-terminal-dock" style={{ borderRadius: '10px', border: '1px solid #e8e8e8' }}>
                      <span>Passive Telemetry V2</span>
                      <span className="status-pill status-pill-violet">IEEE IJCB 2024</span>
                    </div>
                  </div>
                )}

                {activeFeaturePill === 'DVR Replay' && (
                  <>
                    <pre className="preview-code-content" style={{ minHeight: '150px' }}>
                      {DVR_FRAMES[dvrStep].code}
                    </pre>
                    <div className="preview-terminal-dock" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}>
                      <input
                        type="range"
                        min={0}
                        max={DVR_FRAMES.length - 1}
                        value={dvrStep}
                        onChange={(e) => setDvrStep(Number(e.target.value))}
                        aria-label="DVR Replay Timeline Scrubber"
                        style={{ width: '100%', accentColor: '#202020', cursor: 'pointer' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
                        <span>Snapshot: <strong>{DVR_FRAMES[dvrStep].label}</strong></span>
                        <span className="status-pill status-pill-neutral">{DVR_FRAMES[dvrStep].time}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* ========================================================
          3. TRUST BADGE STRIP (CONTINUOUS MARQUEE)
      ======================================================== */}
      <section className="trust-strip-section" aria-label="Architecture & Standards">
        <div className="trust-strip-label">POWERED BY PROVEN OPEN STANDARDS</div>
        <div style={{ maxWidth: '900px', margin: '0 auto', overflow: 'hidden' }}>
          <LogoLoop
            logos={trustLogos}
            speed={55}
            direction="left"
            gap={44}
            pauseOnHover
            fadeOut
            fadeOutColor="#ffffff"
            ariaLabel="Open standards and technologies"
          />
        </div>
      </section>

      {/* ========================================================
          4. PROBLEM SECTION (PLASTER BAND)
      ======================================================== */}
      <section className="band-plaster" id="problems">
        <div className="section-container">
          <div className="section-title-wrap">
            <div className="section-eyebrow">The Hiring Dilemma</div>
            <h2 className="section-heading-h2">Why technical recruitment is broken</h2>
            <p className="section-sub-desc">
              Post-LLM technical evaluation requires authentic cognitive visibility, not static pass/fail quizzes.
            </p>
          </div>

          <div className="problem-cards-grid">
            {[
              {
                icon: <Layers size={20} />,
                tag: '4 Apps → 1 Room',
                tagClass: 'status-pill-progress',
                title: 'Tool Fragmentation',
                desc: 'Interviewers juggle separate tools for video, code, whiteboarding, and spreadsheets. Context switching introduces fatigue and fragmented records.'
              },
              {
                icon: <AlertTriangle size={20} />,
                tag: 'Burst Paste Caught',
                tagClass: 'status-pill-violet',
                title: 'AI-Assisted Malpractice',
                desc: 'Candidates can prompt LLMs on secondary screens and paste full solutions in seconds. Static code checks miss unauthorized generation.'
              },
              {
                icon: <FileText size={20} />,
                tag: '100% Auditable',
                tagClass: 'status-pill-done',
                title: 'Subjective & Unauditable',
                desc: 'Manual scorecards vary wildly across interviewers. Hiring committees lack a granular record of how code actually evolved.'
              }
            ].map((item, idx) => (
              <AnimatedContent key={item.title} distance={24} duration={0.55} delay={idx * 0.08}>
                <BorderGlow
                  backgroundColor="#ffffff"
                  borderRadius={16}
                  glowColor="252 85 60"
                  colors={['#6647f0', '#0091ff', '#16c0a4']}
                  fillOpacity={0.22}
                  glowRadius={28}
                  className="border border-bone h-full"
                >
                  <div className="p-6 h-full flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="problem-icon-wrap !mb-0">{item.icon}</div>
                        <span className={`status-pill ${item.tagClass}`}>{item.tag}</span>
                      </div>
                      <h3 className="font-display text-[18px] font-bold tracking-[-0.02em] text-onyx mb-2">{item.title}</h3>
                      <p className="text-[14px] leading-[1.55] text-slate-text m-0">{item.desc}</p>
                    </div>
                  </div>
                </BorderGlow>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          5. FEATURE BENTO GRID (ASYMMETRIC INTERACTIVE SHOWCASE)
      ======================================================== */}
      <section className="band-white" id="features">
        <div className="section-container">
          <div className="section-title-wrap">
            <div className="section-eyebrow">Enterprise Core</div>
            <h2 className="section-heading-h2">Engineered from first principles</h2>
            <p className="section-sub-desc">
              Every layer of CodeMeet AI was constructed to guarantee concurrency, security, and objective assessment.
            </p>
          </div>

          <BentoShowcase />
        </div>
      </section>

      {/* ========================================================
          6. STATS & DARK FEATURE PANEL
      ======================================================== */}
      <section className="band-plaster">
        <div className="section-container">
          <div className="stats-grid">
            {[
              { to: 50, prefix: '<', suffix: 'ms', caption: 'CRDT character synchronization latency across rooms' },
              { to: 80, prefix: '~', suffix: 'KB', caption: 'Compressed keystroke DVR footprint per 1-hour viva' },
              { to: 100, prefix: '', suffix: '%', caption: 'Role-sanitized, auditable interview evaluation records' }
            ].map((stat) => (
              <GlareHover
                key={stat.caption}
                width="100%"
                height="auto"
                background="#ffffff"
                borderRadius="12px"
                borderColor="#e8e8e8"
                glareColor="#6647f0"
                glareOpacity={0.14}
                blendMode="multiply"
                className="w-full"
              >
                <div className="p-6 w-full text-left">
                  <div className="stat-callout-number">
                    <CountUp to={stat.to} prefix={stat.prefix} suffix={stat.suffix} duration={1.6} />
                  </div>
                  <div className="stat-callout-caption">{stat.caption}</div>
                </div>
              </GlareHover>
            ))}
          </div>

          <div className="dark-showcase-card">
            <div>
              <div className="section-eyebrow" style={{ color: '#6ee7b7' }}>AI Viva Assistant</div>
              <h2>Automated rubrics meet human judgment.</h2>
              <p>
                Generate structured complexity analysis, follow-up viva questions, and integrity summaries without leaving the interview room.
              </p>
              <div className="conic-border-pill">
                <Link
                  to="/room/demo"
                  className="conic-border-pill-inner"
                  style={{ color: '#0091ff' }}
                >
                  <Sparkles size={15} color="#6647f0" />
                  Launch Interactive Demo
                </Link>
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-sometype-mono)', fontSize: '11px', color: '#b3b3b3', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Evaluation Snapshot
                </span>
                <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.08)', padding: '3px', borderRadius: '9999px' }}>
                  {['DSA', 'System Design', 'Backend'].map((dom) => (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setSnapshotDomain(dom)}
                      style={{
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: snapshotDomain === dom ? '#ffffff' : 'transparent',
                        color: snapshotDomain === dom ? '#202020' : '#b3b3b3'
                      }}
                    >
                      {dom}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                {SNAPSHOT_DATA[snapshotDomain].map((row) => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', color: '#ffffff' }}>
                    <span style={{ color: '#b3b3b3' }}>{row.label}</span>
                    <span style={{ fontFamily: 'var(--font-sometype-mono)', color: row.color }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          7. INTERACTIVE ANTI-CHEAT DEMO
      ======================================================== */}
      <section className="band-white" id="demo">
        <div className="section-container">
          <div className="section-title-wrap section-title-center">
            <div className="section-eyebrow">Interactive Telemetry Sandbox</div>
            <h2 className="section-heading-h2">Test the anti-cheat engine live</h2>
            <p className="section-sub-desc">
              Copy code from another tab and paste it into the scratchpad below. Watch the passive sentinel detect the payload and update the integrity score.
            </p>
          </div>

          <div className="demo-sandbox-card">
            <div className="demo-metrics-bar">
              <div className="demo-metric-box">
                <div className="demo-metric-title">Integrity Score</div>
                <div
                  className="demo-metric-value"
                  style={{ color: demoIntegrityScore >= 80 ? '#00c07a' : demoIntegrityScore >= 60 ? '#f59e0b' : '#ef4444' }}
                >
                  {demoIntegrityScore}%
                </div>
              </div>

              <div className="demo-metric-box">
                <div className="demo-metric-title">Paste Events Flagged</div>
                <div
                  className="demo-metric-value"
                  style={{ color: demoPasteLogs.length > 0 ? '#f59e0b' : '#00c07a' }}
                >
                  {demoPasteLogs.length} Events
                </div>
              </div>

              <div className="demo-metric-box">
                <div className="demo-metric-title">Interaction Keystrokes</div>
                <div className="demo-metric-value" style={{ color: '#0091ff' }}>
                  {demoKeystrokes} Keys
                </div>
              </div>
            </div>

            {demoPasteLogs.length > 0 ? (
              <div className="demo-alert-banner warning">
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={16} />
                  <span><strong>Assistive Flag:</strong> Paste detected: {demoPasteLogs[0].chars} chars (+{demoPasteLogs[0].lines} lines) at {demoPasteLogs[0].time}</span>
                </span>
                <span className="status-pill status-pill-neutral">Telemetry V2</span>
              </div>
            ) : (
              <div className="demo-alert-banner clean">
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="#00c07a" />
                  <span>Normal typing cadence active. No unauthorized burst injections detected.</span>
                </span>
                <span className="status-pill status-pill-done">Clean Signal</span>
              </div>
            )}

            <textarea
              className="demo-code-textarea"
              value={demoText}
              onChange={(e) => {
                setDemoText(e.target.value);
                setDemoKeystrokes((k) => k + 1);
              }}
              onPaste={handleDemoPaste}
              spellCheck="false"
              aria-label="Interactive Candidate Code Scratchpad"
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '12.5px', color: '#838383' }}>
                *Assistive Telemetry Signal — Does not constitute an automated final verdict.
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button onClick={simulateHumanTyping} className="btn-ghost" type="button" style={{ fontSize: '12.5px', padding: '7px 14px' }}>
                  Simulate Normal Typing
                </button>
                <button onClick={simulatePasteBurst} className="btn-ghost btn-ghost-blue" type="button" style={{ fontSize: '12.5px', padding: '7px 14px' }}>
                  Simulate LLM Paste Burst
                </button>
                <button onClick={resetDemo} className="btn-ghost" type="button" style={{ fontSize: '12.5px', padding: '7px 14px' }}>
                  <RotateCcw size={13} /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          8. HOW IT WORKS & TECH STACK
      ======================================================== */}
      <section className="band-plaster" id="how-it-works">
        <div className="section-container">
          <div className="section-title-wrap">
            <div className="section-eyebrow">Interview Lifecycle</div>
            <h2 className="section-heading-h2">From schedule to scorecard in 4 steps</h2>
            <p className="section-sub-desc">
              A frictionless single-page flow designed for high-velocity engineering recruitment.
            </p>
          </div>

          <div className="relative mb-16">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-8 left-12 right-12 h-[2px] bg-cloud z-0"
            />
            <div className="how-steps-row relative z-10">
              {[
                { step: '01', pill: 'Template Ready', title: 'Create Session', desc: 'Select role templates and configure weighted evaluation rubrics in seconds.' },
                { step: '02', pill: 'Zero Install', title: 'Zero-Install Join', desc: 'Join via browser link with dual-token authentication and LiveKit WebRTC video.' },
                { step: '03', pill: '<50ms CRDT', title: 'Collaborative Code', desc: 'Pair-program in Monaco with sub-50ms CRDT sync, sandbox execution, and whiteboards.' },
                { step: '04', pill: 'AI + DVR', title: 'Report & Replay', desc: 'Review AI rubric scorecards, plagiarism analysis, and keystroke DVR time-travel replay.' }
              ].map((item, idx) => (
                <AnimatedContent key={item.step} distance={20} duration={0.5} delay={idx * 0.08}>
                  <GlareHover
                    width="100%"
                    height="100%"
                    background="#ffffff"
                    borderRadius="12px"
                    borderColor={activeStep === item.step ? '#0091ff' : '#e8e8e8'}
                    glareColor="#0091ff"
                    glareOpacity={0.14}
                    blendMode="multiply"
                    className="w-full h-full cursor-pointer"
                  >
                    <div
                      onClick={() => setActiveStep(item.step)}
                      className="p-6 w-full h-full text-left"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="step-num-badge !mb-0">{item.step}</div>
                        <span className="status-pill status-pill-neutral">{item.pill}</span>
                      </div>
                      <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-onyx mb-1.5">{item.title}</h3>
                      <p className="text-[14px] leading-[1.5] text-slate-text m-0">{item.desc}</p>
                    </div>
                  </GlareHover>
                </AnimatedContent>
              ))}
            </div>
          </div>

          <div id="tech" style={{ textAlign: 'center' }}>
            <div className="trust-strip-label" style={{ marginBottom: '16px' }}>BUILT ON MODERN DISTRIBUTED INFRASTRUCTURE</div>
            <div className="tech-chips-grid">
              <div className="tech-chip"><Cpu size={14} color="#6647f0" /><span>Yjs CRDT</span></div>
              <div className="tech-chip"><Video size={14} color="#0091ff" /><span>LiveKit WebRTC</span></div>
              <div className="tech-chip"><Code2 size={14} color="#202020" /><span>Monaco Editor</span></div>
              <div className="tech-chip"><Edit3 size={14} color="#00c07a" /><span>Excalidraw</span></div>
              <div className="tech-chip"><Database size={14} color="#646464" /><span>MongoDB Atlas</span></div>
              <div className="tech-chip"><ShieldCheck size={14} color="#6647f0" /><span>Zod Validation</span></div>
              <div className="tech-chip"><Layers size={14} color="#0091ff" /><span>Socket.io</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          9. FINAL CTA & FOOTER
      ======================================================== */}
      <section className="band-white">
        <div className="section-container">
          <div className="final-cta-box">
            <h2>Ready to elevate your engineering hiring?</h2>
            <p>
              Conduct tamper-evident technical interviews with collaborative real-time code synchronization and automated AI evaluation.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/sessions/create" className="btn-hero-primary">
                Create a Session
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn-ghost">
                Sign In to Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer" role="contentinfo">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-meta">
              <div className="nav-brand-group">
                <div className="brand-badge">
                  <Code2 size={16} />
                </div>
                <span>CodeMeet AI</span>
              </div>
              <p>Enterprise collaborative interview and assessment platform with anti-cheat telemetry and keystroke DVR replay.</p>
            </div>

            <div className="footer-links-row">
              <div className="footer-col">
                <h4>Platform</h4>
                <Link to="/sessions/create">Create Session</Link>
                <Link to="/room/demo">Demo Room</Link>
                <Link to="/questions">Question Bank</Link>
              </div>
              <div className="footer-col">
                <h4>Organization</h4>
                <Link to="/org">Team Management</Link>
                <Link to="/analytics">Analytics Dashboard</Link>
                <Link to="/login">Workspace Login</Link>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; 2026 CodeMeet AI. All rights reserved. Final Year Project Capstone.</span>
            <span className="mono-meta-label">Plus Jakarta Sans • Inter • Sometype Mono</span>
          </div>
        </div>
      </footer>
      </div>
    </ClickSpark>
  );
}
