import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Code2, 
  Activity, 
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
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import './LandingPage.css';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  // SVG Pipeline Animation Refs
  const pipelineRef = useRef(null);
  const nodeEditorRef = useRef(null);
  const nodeTelemetryRef = useRef(null);
  const nodeReportRef = useRef(null);
  const beamGlowRef = useRef(null);
  const beamCoreRef = useRef(null);
  const gradientRef = useRef(null);

  // Pipeline Beam Animation via requestAnimationFrame
  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animFrame;
    let startTime = performance.now();

    const updatePath = () => {
      if (!pipelineRef.current || !nodeEditorRef.current || !nodeTelemetryRef.current || !nodeReportRef.current) return;
      const pRect = pipelineRef.current.getBoundingClientRect();
      const n1 = nodeEditorRef.current.getBoundingClientRect();
      const n2 = nodeTelemetryRef.current.getBoundingClientRect();
      const n3 = nodeReportRef.current.getBoundingClientRect();

      const x1 = n1.left + n1.width / 2 - pRect.left;
      const y1 = n1.top + n1.height / 2 - pRect.top;
      const x2 = n2.left + n2.width / 2 - pRect.left;
      const y2 = n2.top + n2.height / 2 - pRect.top;
      const x3 = n3.left + n3.width / 2 - pRect.left;
      const y3 = n3.top + n3.height / 2 - pRect.top;

      const pathData = `M ${x1},${y1} L ${x2},${y2} L ${x3},${y3}`;
      if (beamGlowRef.current) beamGlowRef.current.setAttribute('d', pathData);
      if (beamCoreRef.current) beamCoreRef.current.setAttribute('d', pathData);
    };

    updatePath();
    window.addEventListener('resize', updatePath);

    const animateBeam = (now) => {
      const elapsed = (now - startTime) % 2400; // 2.4s cycle
      const progress = elapsed / 2400; // 0 to 1

      if (gradientRef.current) {
        const center = progress * 100;
        gradientRef.current.setAttribute('x1', `${Math.max(0, center - 15)}%`);
        gradientRef.current.setAttribute('x2', `${Math.min(100, center + 15)}%`);
      }

      // Highlight active node depending on beam position
      if (progress < 0.33) {
        nodeEditorRef.current?.classList.add('active');
        nodeTelemetryRef.current?.classList.remove('active');
        nodeReportRef.current?.classList.remove('active');
      } else if (progress < 0.66) {
        nodeEditorRef.current?.classList.remove('active');
        nodeTelemetryRef.current?.classList.add('active');
        nodeReportRef.current?.classList.remove('active');
      } else {
        nodeEditorRef.current?.classList.remove('active');
        nodeTelemetryRef.current?.classList.remove('active');
        nodeReportRef.current?.classList.add('active');
      }

      animFrame = requestAnimationFrame(animateBeam);
    };

    animFrame = requestAnimationFrame(animateBeam);

    return () => {
      window.removeEventListener('resize', updatePath);
      cancelAnimationFrame(animFrame);
    };
  }, []);

  // Handle Demo Paste
  const handleDemoPaste = (e) => {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    const charCount = pastedText.length;
    const lines = pastedText.split('\n').length;

    if (charCount > 5) {
      const penalty = Math.min(35, Math.max(10, Math.round(charCount / 4)));
      setDemoIntegrityScore(prev => Math.max(25, prev - penalty));
      
      const newLog = {
        id: Date.now(),
        chars: charCount,
        lines,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      setDemoPasteLogs(prev => [newLog, ...prev.slice(0, 4)]);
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

  return (
    <div className="landing-wrapper">
      {/* ========================================================
          1. NAVBAR
      ======================================================== */}
      <header className="landing-nav" role="banner">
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
          <Link to="/login" className="nav-pill-login">Sign In</Link>
          <Link to="/signup" className="nav-pill-signup">Get Started</Link>
        </div>

        <button 
          className="mobile-hamburger-btn" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" role="navigation" aria-label="Mobile Navigation">
          <a href="#preview" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Live Room</a>
          <a href="#problems" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Why CodeMeet</a>
          <a href="#features" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#demo" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Anti-Cheat Demo</a>
          <a href="#how-it-works" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
          <a href="#tech" className="nav-link-item" onClick={() => setMobileMenuOpen(false)}>Architecture</a>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <Link to="/login" className="nav-pill-login" style={{ flex: 1, textAlign: 'center' }}>Sign In</Link>
            <Link to="/signup" className="nav-pill-signup" style={{ flex: 1, textAlign: 'center' }}>Get Started</Link>
          </div>
        </div>
      )}

      {/* ========================================================
          2. HERO SECTION
      ======================================================== */}
      <section className="hero-section" id="hero">
        <div className="hero-ambient-grid" aria-hidden="true" />
        <div className="hero-gradient-arc" aria-hidden="true" />

        <div className="hero-pill-badge">
          <Sparkles size={14} color="#6366F1" />
          <span>Real-Time Concurrency + Passive Behavioral Telemetry</span>
        </div>

        <h1 className="hero-headline">
          Interviews you can <span>actually trust</span>
        </h1>

        <p className="hero-subtext">
          Enterprise technical assessment environment pairing sub-50ms CRDT code synchronization and LiveKit WebRTC video with deterministic keystroke DVR replay and automated AI rubric evaluation.
        </p>

        <div className="hero-cta-group">
          <Link to="/sessions/create" className="btn-hero-primary">
            Create a Session
            <ArrowRight size={16} />
          </Link>
          <Link to="/room/demo" className="btn-hero-secondary">
            <Play size={15} />
            View Demo Room
          </Link>
        </div>

        {/* Animated Pipeline (Editor → Telemetry → Report) */}
        <div className="pipeline-container" ref={pipelineRef} aria-label="Assessment Pipeline Architecture">
          <svg className="pipeline-svg-canvas" aria-hidden="true">
            <defs>
              <linearGradient id="beam-gradient" gradientUnits="userSpaceOnUse" ref={gradientRef}>
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0" />
                <stop offset="50%" stopColor="#06B6D4" stopOpacity="1" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
              <filter id="beam-glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path ref={beamGlowRef} stroke="url(#beam-gradient)" strokeWidth="3" filter="url(#beam-glow)" fill="none" opacity="0.8" />
            <path ref={beamCoreRef} stroke="#FFFFFF" strokeWidth="1" fill="none" opacity="0.9" />
          </svg>

          <div className="pipeline-node" ref={nodeEditorRef}>
            <div className="pipeline-node-icon">
              <Code2 size={22} color="#6366F1" />
            </div>
            <span className="pipeline-node-label">CRDT Editor</span>
          </div>

          <div className="pipeline-node" ref={nodeTelemetryRef}>
            <div className="pipeline-node-icon">
              <Activity size={22} color="#06B6D4" />
            </div>
            <span className="pipeline-node-label">Telemetry Sentinel</span>
          </div>

          <div className="pipeline-node" ref={nodeReportRef}>
            <div className="pipeline-node-icon">
              <ShieldCheck size={22} color="#10B981" />
            </div>
            <span className="pipeline-node-label">Integrity Report</span>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. PRODUCT PREVIEW (LIVE ROOM MOCK)
      ======================================================== */}
      <section className="preview-section" id="preview">
        <div className="preview-browser-frame">
          {/* Header Toolbar */}
          <div className="preview-top-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f1f5f9' }}>
                Session #204 — SDE-2 Algorithms
              </span>
              <span style={{ fontSize: '0.7rem', color: '#10b981', background: 'rgba(16,185,129,0.12)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                Interview Mode
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} color="#6366f1" /> 42:15 remaining
              </span>
              <span style={{ fontSize: '0.72rem', color: '#06b6d4', background: 'rgba(6,182,212,0.1)', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                ● Connected (WS)
              </span>
            </div>
          </div>

          {/* Studio Body */}
          <div className="preview-studio-body">
            {/* Left Dock: Video & Telemetry */}
            <div className="preview-left-dock">
              {/* Interviewer Tile */}
              <div className="preview-video-tile">
                <span style={{ fontSize: '0.72rem', color: '#f8fafc', fontWeight: 600 }}>Sarah (Lead Interviewer)</span>
                <span style={{ position: 'absolute', bottom: '6px', left: '6px', fontSize: '0.62rem', background: 'rgba(99,102,241,0.2)', color: '#6366f1', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>
                  Host
                </span>
              </div>

              {/* Candidate Tile */}
              <div className="preview-video-tile">
                <span style={{ fontSize: '0.72rem', color: '#f8fafc', fontWeight: 600 }}>Alex (Candidate)</span>
                <span style={{ position: 'absolute', bottom: '6px', left: '6px', fontSize: '0.62rem', background: 'rgba(16,185,129,0.2)', color: '#10b981', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>
                  Coder
                </span>
              </div>

              {/* Telemetry Indicator */}
              <div style={{ background: '#111422', borderRadius: '8px', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Cadence</span>
                  <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 600 }}>310 CPM</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Integrity Score</span>
                  <span style={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 700 }}>96%</span>
                </div>
              </div>
            </div>

            {/* Main Editor View */}
            <div className="preview-editor-view">
              <div className="preview-editor-header">
                <span>solution.py</span>
                <span>Python 3.10 • UTF-8</span>
              </div>

              <pre className="preview-code-content">
{`def two_sum(nums: list[int], target: int) -> list[int]:
    hashmap = {} # O(1) average lookup
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []

# Unit test execution
print(two_sum([2, 7, 11, 15], 9)) # Expected: [0, 1]`}
              </pre>

              <div className="preview-terminal-dock">
                <span style={{ color: '#10b981', fontWeight: 600 }}>[Sandbox stdout]</span> Execution successful. Tests passed: 3/3 (12ms)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          4. PROBLEM SECTION (3 CARDS)
      ======================================================== */}
      <section className="problem-section" id="problems">
        <div className="section-title-wrap">
          <div className="section-eyebrow">The Hiring Dilemma</div>
          <h2 className="section-heading-h2">Why technical recruitment is broken</h2>
          <p className="section-sub-desc">
            Post-ChatGPT technical evaluation requires authentic cognitive visibility, not static pass/fail quizzes.
          </p>
        </div>

        <div className="problem-cards-grid">
          <div className="problem-card">
            <div className="problem-icon-wrap">
              <Layers size={22} />
            </div>
            <h3>Tool Fragmentation</h3>
            <p>
              Interviewers juggle Zoom for video, CoderPad for code, Miro for whiteboarding, and spreadsheets for scoring. Context switching introduces fatigue and fragmented assessment records.
            </p>
          </div>

          <div className="problem-card">
            <div className="problem-icon-wrap">
              <AlertTriangle size={22} />
            </div>
            <h3>AI-Assisted Malpractice</h3>
            <p>
              Candidates can prompt LLMs on secondary screens and paste full working solutions in seconds. Traditional platforms only evaluate static code outcomes, missing unauthorized generation.
            </p>
          </div>

          <div className="problem-card">
            <div className="problem-icon-wrap">
              <FileText size={22} />
            </div>
            <h3>Subjective & Unauditable</h3>
            <p>
              Manual scorecards vary wildly across interviewers due to personal bias and interviewer fatigue. Once an interview ends, hiring committees lack any granular record of how code actually formulated.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. FEATURE BENTO GRID (6 CARDS)
      ======================================================== */}
      <section className="bento-section" id="features">
        <div className="section-title-wrap">
          <div className="section-eyebrow">Enterprise Core</div>
          <h2 className="section-heading-h2">Engineered from first principles</h2>
          <p className="section-sub-desc">
            Every layer of CodeMeet AI was constructed to guarantee concurrency, security, and objective assessment.
          </p>
        </div>

        <div className="bento-grid">
          {/* Card 1 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <Code2 size={22} />
            </div>
            <h3>Real-Time CRDT Sync</h3>
            <p>
              Monaco Editor bound to Yjs Conflict-free Replicated Data Types. Every character operation carries Lamport timestamps, mathematically guaranteeing convergence with sub-50ms latency.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <Video size={22} />
            </div>
            <h3>LiveKit WebRTC Video</h3>
            <p>
              Native multi-track video and audio calling powered by LiveKit Selective Forwarding Units (SFU). Keeps client upload bandwidth flat regardless of room participant count.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <Edit3 size={22} />
            </div>
            <h3>System Design Whiteboard</h3>
            <p>
              Synchronized vector diagramming canvas via Excalidraw. Sketch distributed microservices, database schemas, and load-balancer topologies alongside the code editor.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <Activity size={22} />
            </div>
            <h3>Anti-Cheat Telemetry</h3>
            <p>
              Passive interaction analysis (Kundu et al., IEEE IJCB 2024). Monitors typing cadence velocity anomalies (&gt;800 CPM), paste payload bursts, and window blur switches with zero invasive spyware.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <Clock size={22} />
            </div>
            <h3>Keystroke DVR Replay</h3>
            <p>
              Character delta time-travel engine. Compresses a 1-hour interview into ~80 KB of JSON deltas, allowing timeline scrubbing at 0.5x to 5x synchronized with candidate video.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bento-card">
            <div className="bento-icon-badge">
              <ShieldCheck size={22} />
            </div>
            <h3>AI Rubrics & Plagiarism</h3>
            <p>
              Automated evaluation against custom weighted interviewer rubrics (Correctness, Modularity, Big-O) alongside 3-line structural sliding window plagiarism scanning.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================
          6. INTERACTIVE ANTI-CHEAT DEMO
      ======================================================== */}
      <section className="anticheat-demo-section" id="demo">
        <div className="section-title-wrap">
          <div className="section-eyebrow">Interactive Telemetry Sandbox</div>
          <h2 className="section-heading-h2">Test the anti-cheat engine live</h2>
          <p className="section-sub-desc">
            Copy code from another tab and paste it into the sandbox below. Watch the passive sentinel detect the payload and adjust the integrity score in real time.
          </p>
        </div>

        <div className="demo-sandbox-card">
          {/* Metrics bar */}
          <div className="demo-metrics-bar">
            <div className="demo-metric-box">
              <div className="demo-metric-title">Integrity Score</div>
              <div className="demo-metric-value" style={{ color: demoIntegrityScore >= 80 ? '#10b981' : demoIntegrityScore >= 60 ? '#f59e0b' : '#ef4444' }}>
                {demoIntegrityScore}%
              </div>
            </div>

            <div className="demo-metric-box">
              <div className="demo-metric-title">Paste Events Flagged</div>
              <div className="demo-metric-value" style={{ color: demoPasteLogs.length > 0 ? '#f59e0b' : '#10b981' }}>
                {demoPasteLogs.length} Events
              </div>
            </div>

            <div className="demo-metric-box">
              <div className="demo-metric-title">Interaction Keystrokes</div>
              <div className="demo-metric-value" style={{ color: '#06b6d4' }}>
                {demoKeystrokes} Keys
              </div>
            </div>
          </div>

          {/* Live Alert Banner */}
          {demoPasteLogs.length > 0 ? (
            <div className="demo-alert-banner warning">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={15} />
                <span><strong>Assistive Flag:</strong> Paste detected: {demoPasteLogs[0].chars} chars (+{demoPasteLogs[0].lines} lines) at {demoPasteLogs[0].time}</span>
              </span>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Telemetry V2</span>
            </div>
          ) : (
            <div className="demo-alert-banner clean">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={15} />
                <span>Normal typing cadence active. No unauthorized burst injections detected.</span>
              </span>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Clean Signal</span>
            </div>
          )}

          {/* Textarea */}
          <div className="demo-textarea-container">
            <textarea
              className="demo-code-textarea"
              value={demoText}
              onChange={(e) => {
                setDemoText(e.target.value);
                setDemoKeystrokes(k => k + 1);
              }}
              onPaste={handleDemoPaste}
              spellCheck="false"
              aria-label="Interactive Candidate Code Scratchpad"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              *Assistive Telemetry Signal — Does not constitute an automated final verdict.
            </span>
            <button 
              onClick={resetDemo} 
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '6px 14px', borderRadius: '6px', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={13} /> Reset Sandbox
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================
          7. HOW IT WORKS (4 STEPS)
      ======================================================== */}
      <section className="how-section" id="how-it-works">
        <div className="section-title-wrap">
          <div className="section-eyebrow">Interview Lifecycle</div>
          <h2 className="section-heading-h2">From schedule to scorecard in 4 steps</h2>
          <p className="section-sub-desc">
            A frictionless single-page flow designed for high-velocity engineering recruitment.
          </p>
        </div>

        <div className="how-steps-row">
          <div className="how-step-card">
            <div className="step-num-badge">01</div>
            <h3>Create Session</h3>
            <p>Select role templates (DSA, Frontend, Backend) and configure weighted evaluation rubrics in seconds.</p>
          </div>

          <div className="how-step-card">
            <div className="step-num-badge">02</div>
            <h3>Zero-Install Join</h3>
            <p>Candidate and interviewers join via browser link with dual-token authentication and LiveKit WebRTC video.</p>
          </div>

          <div className="how-step-card">
            <div className="step-num-badge">03</div>
            <h3>Collaborative Code</h3>
            <p>Pair-program in Monaco editor with sub-50ms CRDT sync, sandboxed code execution, and Excalidraw whiteboards.</p>
          </div>

          <div className="how-step-card">
            <div className="step-num-badge">04</div>
            <h3>Report & Replay</h3>
            <p>Receive AI rubric scorecards, token-based plagiarism analysis, and keystroke-by-keystroke DVR time-travel replay.</p>
          </div>
        </div>
      </section>

      {/* ========================================================
          8. TECH STACK ROW
      ======================================================== */}
      <section className="techstack-section" id="tech">
        <div className="section-title-wrap">
          <div className="section-eyebrow">Engineering Under the Hood</div>
          <h2 className="section-heading-h2">Built on modern distributed infrastructure</h2>
          <p className="section-sub-desc">
            Zero proprietary lock-in. Powered by proven open-source concurrency and multimedia libraries.
          </p>
        </div>

        <div className="tech-chips-grid">
          <div className="tech-chip">
            <Cpu size={14} color="#6366f1" />
            <span>Yjs (CRDT Concurrency)</span>
          </div>
          <div className="tech-chip">
            <Video size={14} color="#06B6D4" />
            <span>LiveKit (WebRTC SFU)</span>
          </div>
          <div className="tech-chip">
            <Code2 size={14} color="#3b82f6" />
            <span>Monaco Editor (VS Code Engine)</span>
          </div>
          <div className="tech-chip">
            <Edit3 size={14} color="#10b981" />
            <span>Excalidraw (Vector Canvas)</span>
          </div>
          <div className="tech-chip">
            <Database size={14} color="#f59e0b" />
            <span>MongoDB Atlas</span>
          </div>
          <div className="tech-chip">
            <ShieldCheck size={14} color="#ef4444" />
            <span>Zod Schema Validation</span>
          </div>
          <div className="tech-chip">
            <Layers size={14} color="#8b5cf6" />
            <span>Socket.io Real-Time Signaling</span>
          </div>
        </div>
      </section>

      {/* ========================================================
          9. FINAL CTA & FOOTER
      ======================================================== */}
      <section className="final-cta-section">
        <div className="final-cta-box">
          <h2>Ready to elevate your engineering hiring?</h2>
          <p>
            Conduct tamper-evident technical interviews with collaborative real-time code synchronization and automated AI evaluation.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/sessions/create" className="btn-hero-primary">
              Create a Session
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-hero-secondary">
              Sign In to Workspace
            </Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer" role="contentinfo">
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
          <span>Linear Obsidian Slate • JetBrains Mono</span>
        </div>
      </footer>
    </div>
  );
}
