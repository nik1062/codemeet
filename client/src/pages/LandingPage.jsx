import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  ShieldCheck,
  Play,
  Terminal,
  Cpu,
  Video,
  Layers,
  Check,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  Activity,
  FileText,
  GitBranch,
  Users,
  Calendar,
  Mail,
  Database,
  Lock,
  MousePointer2,
  Quote
} from 'lucide-react';
import './LandingPage.css';

const FEATURE_TABS = [
  {
    id: 'ide',
    title: 'Real-Time CRDT IDE',
    desc: 'Multiplayer Monaco editor synced via Yjs WebSockets with sub-20ms cursor presence and Excalidraw whiteboard.',
    badge: 'Yjs CRDT + Monaco',
    windowTitle: 'two_sum.py — Live Room #204',
    code: [
      'def two_sum(nums: list[int], target: int) -> list[int]:',
      '    seen = {}  # O(n) hash complement',
      '    for i, num in enumerate(nums):',
      '        diff = target - num',
      '        if diff in seen:',
      '            return [seen[diff], i]',
      '        seen[num] = i',
      '    return []'
    ],
    overlayTitle: 'Live Collaboration',
    overlayMetric: '2 active cursors · 18ms sync',
    overlayTag: 'Synced'
  },
  {
    id: 'telemetry',
    title: 'Strict Anti-Cheat Telemetry',
    desc: 'IEEE-inspired keystroke cadence (IKI), paste-burst detection, and tab-switch tracking with server-side AI blocking.',
    badge: 'Assistive Signal',
    windowTitle: 'Integrity Monitor — Interview Mode',
    code: [
      '[02:14] Typing cadence: 312 CPM (Organic rhythm)',
      '[06:40] Line boundary pause: 1.8s (Normal recall)',
      '[09:12] Paste burst detected: +28 lines (Flagged)',
      '[09:14] Strict Mode: POST /api/ai/chat -> 403 Blocked'
    ],
    overlayTitle: 'Behavioral Integrity',
    overlayMetric: '96% Organic · 1 Paste Flag',
    overlayTag: '403 Enforced'
  },
  {
    id: 'sandbox',
    title: 'Multi-Language Execution',
    desc: 'Run Python, Node.js, C, and C++ directly from the live room with bounded stdout, stderr, and execution timing.',
    badge: 'Sandboxed Runner',
    windowTitle: 'Console Output — Python 3.11',
    code: [
      '$ python3 two_sum.py',
      'Test Case 1: [0, 1]  -> PASS (14ms)',
      'Test Case 2: [1, 2]  -> PASS (11ms)',
      'Test Case 3: [0, 2]  -> PASS (12ms)',
      'Memory: 14.2 MB | Exit Code: 0'
    ],
    overlayTitle: 'Execution Engine',
    overlayMetric: '3 / 3 Cases Passed',
    overlayTag: '14ms avg'
  },
  {
    id: 'grading',
    title: 'Weighted AI Rubric Grading',
    desc: 'Automated LLM evaluation scored against your custom weighted rubrics, plus plagiarism n-gram checks and PDF export.',
    badge: 'Explainable AI',
    windowTitle: 'Candidate Evaluation Report',
    code: [
      'Algorithmic Correctness (40%):  9.5 / 10',
      'Code Clarity & Modularity (30%): 9.0 / 10',
      'Edge Case Handling (30%):       8.8 / 10',
      'Plagiarism Similarity:          4% (Low Risk)'
    ],
    overlayTitle: 'Final Weighted Score',
    overlayMetric: '9.1 / 10 · Strong Hire',
    overlayTag: 'PDF Ready'
  },
  {
    id: 'playback',
    title: 'DVR Keystroke & Video Replay',
    desc: 'Scrub through every keystroke snapshot, paste event, and LiveKit video moment with timestamped interviewer notes.',
    badge: 'Observer & DVR',
    windowTitle: 'Session Playback — 34:10 Timeline',
    code: [
      '00:00  Starter stub loaded',
      '08:45  Brute-force O(n^2) draft',
      '19:20  Refactored to O(n) hash map',
      '34:10  All test cases verified & submitted'
    ],
    overlayTitle: 'DVR Snapshot',
    overlayMetric: 'Frame 19:20 · Hash Refactor',
    overlayTag: 'Immutable'
  }
];

const PILLAR_CARDS = [
  {
    tag: 'Live Interviewing',
    metric: '18ms CRDT Sync',
    title: 'Replace fragmented Zoom + Doc + IDE tabs with one live room',
    excerpt: 'Run multiplayer Monaco editing, LiveKit HD video, Excalidraw architecture diagrams, and code execution in a single tab.',
    author: 'Sarah Miller',
    role: 'Lead Interviewer · Infrastructure',
    to: '/room/demo'
  },
  {
    tag: 'Assessment Integrity',
    metric: '98% Signal Clarity',
    title: 'Spot AI-pasted solutions without false-positive guesswork',
    excerpt: 'Combine IKI keystroke dynamics, paste-burst timestamps, plagiarism n-grams, and keystroke DVR playback into an auditable trail.',
    author: 'Jordan Chen',
    role: 'Engineering Manager · Platform',
    to: '/playback/demo'
  },
  {
    tag: 'Hiring Calibration',
    metric: 'Custom Rubrics',
    title: 'Standardize feedback across interviewers and organizations',
    excerpt: 'Score every session with weighted rubrics, invite read-only observers, and export clean PDF reports in one click.',
    author: 'Arjun Mehta',
    role: 'Staff Engineer · Hiring Committee',
    to: '/room/demo/report'
  }
];

const INTEGRATION_COLS = [
  [
    { name: 'Monaco IDE', icon: Code2 },
    { name: 'Yjs CRDT', icon: Layers },
    { name: 'LiveKit', icon: Video },
    { name: 'Firebase', icon: Database }
  ],
  [
    { name: 'Gemini AI', icon: Sparkles },
    { name: 'GitHub OAuth', icon: GitBranch },
    { name: 'Google Auth', icon: ShieldCheck },
    { name: 'Python / C++', icon: Terminal }
  ],
  [
    { name: 'Google Cal', icon: Calendar },
    { name: 'Resend Mail', icon: Mail },
    { name: 'Telemetry v2', icon: Activity },
    { name: 'PDF Export', icon: FileText }
  ],
  [
    { name: 'Excalidraw', icon: Cpu },
    { name: 'Org RBAC', icon: Users },
    { name: 'Strict Mode', icon: Lock },
    { name: 'DVR Replay', icon: Play }
  ]
];

const COBALT_TESTIMONIALS = [
  {
    pill: 'Switched from HackerRank',
    quote: 'Having Yjs live code, Excalidraw system design, and keystroke DVR replay in one room cut our interview setup overhead in half.',
    name: 'Priya Nair',
    role: 'Principal Engineer, CloudCore'
  },
  {
    pill: 'Strict Mode Verified',
    quote: 'Candidates cannot bypass AI restrictions because Strict Mode is enforced server-side with 403s, not just a hidden sidebar.',
    name: 'Daniel Brooks',
    role: 'VP Engineering, FinStack'
  },
  {
    pill: 'DVR Playback',
    quote: 'Instead of guessing whether a candidate pasted a solution, our hiring panel scrubs the exact 19:20 keystroke timeline together.',
    name: 'Ananya Rao',
    role: 'Staff Backend Lead, ScaleGrid'
  },
  {
    pill: 'Weighted Rubrics',
    quote: 'Custom rubric weights and instant PDF exports made our post-interview calibration meetings 3x faster and far more objective.',
    name: 'Marcus Vance',
    role: 'Director of Talent Tech'
  },
  {
    pill: 'Observer Role',
    quote: 'Shadowing interviewers as a read-only observer without risking accidental code edits made onboarding new panelists effortless.',
    name: 'Elena Rostova',
    role: 'Engineering Manager, DataPulse'
  }
];

const FAQS = [
  {
    q: 'How does Strict Interview Mode prevent AI cheating?',
    a: 'Strict Mode is stored on the session in Firestore and enforced on the Express backend. Any request to /api/ai/chat or /api/ai/review during an Interview-mode session returns HTTP 403, and the Copilot UI is hidden.'
  },
  {
    q: 'Does CodeMeet AI work if a candidate denies camera or microphone access?',
    a: 'Yes. VideoConference gracefully falls back to Code-Only Mode with a clear status banner, so coding, whiteboard, and execution continue without freezing the room.'
  },
  {
    q: 'What languages are supported in the code execution console?',
    a: 'The sandbox currently supports Python, JavaScript / Node.js, C, and C++ with per-user rate limiting, isolated temporary directories, and output caps.'
  },
  {
    q: 'Can we use Google or GitHub to sign in without creating a separate password?',
    a: 'Yes. CodeMeet AI uses Firebase Authentication for Email/Password, Google OAuth, and GitHub OAuth, verified server-side via Firebase Admin SDK.'
  },
  {
    q: 'How does keystroke DVR playback work?',
    a: 'Code snapshots, paste-bursts, and tab-visibility events are captured with timestamps during the live session so interviewers and observers can scrub the full timeline afterward.'
  }
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [progress, setProgress] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const carouselRef = useRef(null);

  // Automatic seamless infinite scroll for Cobalt Testimonial Carousel
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || carouselPaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let rafId;
    const step = () => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft += 0.7;
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [carouselPaused]);

  // OneSuite-style 5000ms auto-advancing FeatureTabs via requestAnimationFrame
  useEffect(() => {
    if (!autoAdvance) {
      setProgress(1);
      return;
    }

    let rafId;
    const duration = 5000;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(elapsed / duration, 1);
      setProgress(pct);
      if (pct >= 1) {
        setActiveTab((prev) => (prev + 1) % FEATURE_TABS.length);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, autoAdvance]);

  const handleTabSelect = (index) => {
    setAutoAdvance(false);
    setActiveTab(index);
    setProgress(1);
  };

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <div className="os-landing">
      {/* 1. Top Cobalt Announcement Bar */}
      <div className="os-announcement">
        <span className="os-new-pill">New</span>
        <span>Firebase Auth (Google + GitHub) &amp; Keystroke DVR v2 are live.</span>
        <Link to="/room/demo">
          Explore Live Room <ArrowRight size={13} />
        </Link>
      </div>

      {/* 2. Sticky Navbar */}
      <header className="os-nav">
        <div className="os-nav-inner">
          <Link to="/" className="os-brand">
            <span className="os-brand-mark">
              <Code2 size={18} />
            </span>
            <span>CodeMeet AI</span>
          </Link>

          <nav className="os-nav-links" aria-label="Main navigation">
            <a href="#features" className="os-nav-link">Features</a>
            <a href="#pillars" className="os-nav-link">Workflows</a>
            <a href="#integrations" className="os-nav-link">Integrations</a>
            <a href="#testimonials" className="os-nav-link">Reviews</a>
            <a href="#faq" className="os-nav-link">FAQ</a>
          </nav>

          <div className="os-nav-actions">
            <Link to="/login" className="os-btn-outline">Login</Link>
            <Link to="/signup" className="os-btn-primary">Start free</Link>
          </div>
        </div>
      </header>

      {/* 3. Hero Section */}
      <section className="os-hero">
        <div className="os-container">
          <div className="os-hero-grid">
            <div>
              <div className="os-chip-wrap">
                <svg className="os-chip-runner" viewBox="0 0 320 34" preserveAspectRatio="none" aria-hidden="true">
                  <rect x="1" y="1" width="318" height="32" rx="16" pathLength="100" />
                </svg>
                <Sparkles size={14} color="#0246a7" />
                <span>One platform for live coding, video &amp; integrity — CodeMeet AI</span>
              </div>

              <h1 className="os-hero-h1">
                Turn live interviews into clear hiring signals, in one room.
              </h1>

              <p className="os-hero-sub">
                Multiplayer Monaco IDE, LiveKit WebRTC video, sandboxed execution, behavioral
                telemetry, and weighted AI rubric grading — built for engineering teams.
              </p>

              <div className="os-rating-row">
                <span>Built for Engineering Teams</span>
                <span className="os-stars" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={14} fill="#f97316" />
                  ))}
                </span>
                <span style={{ color: '#606473' }}>· Pre-Viva Verified</span>
              </div>

              <div className="os-hero-ctas">
                <Link to="/signup" className="os-btn-primary">
                  Create Free Workspace <ArrowRight size={15} />
                </Link>
                <Link to="/room/demo" className="os-btn-outline">
                  <Play size={14} /> Try Live Demo Room
                </Link>
              </div>

              <div className="os-trust-checks">
                <span className="os-trust-item"><Check size={14} /> Real-time Yjs sync</span>
                <span className="os-trust-item"><Check size={14} /> Strict Mode 403 guard</span>
                <span className="os-trust-item"><Check size={14} /> Google &amp; GitHub OAuth</span>
              </div>
            </div>

            {/* Right Interactive Tilted Showcase Card */}
            <div className="os-hero-showcase">
              <div className="os-hero-tour-copy">
                <span className="os-tour-pill">
                  <Play size={11} fill="#ffffff" /> Product tour
                </span>
                <h2 className="os-hero-tour-title">
                  Every signal, screen by screen
                </h2>
                <Link to="/playback/demo" className="os-btn-outline" style={{ padding: '8px 14px', fontSize: '13px' }}>
                  Watch DVR Replay
                </Link>
              </div>

              <div className="os-hero-stack-cards" aria-hidden="true">
                <div className="os-tilted-card os-tilted-card--back">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px', color: '#606473' }}>
                    <span>Telemetry Analyzer</span>
                    <span style={{ color: '#059669', fontWeight: 700 }}>98% Organic</span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '999px', background: '#eff4f9', overflow: 'hidden', marginBottom: '8px' }}>
                    <div style={{ width: '88%', height: '100%', background: '#0246a7', borderRadius: '999px' }} />
                  </div>
                  <div style={{ fontSize: '11px', color: '#4b5060', fontFamily: 'monospace' }}>
                    IKI: 142ms · Paste Bursts: 0
                  </div>
                </div>

                <div className="os-tilted-card os-tilted-card--front">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 600, fontFamily: 'monospace', color: '#0e111a' }}>
                      two_sum.py
                    </span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#0246a7', background: '#e3ecf8', padding: '2px 8px', borderRadius: '999px' }}>
                      Live Sync
                    </span>
                  </div>
                  <pre style={{ margin: 0, fontSize: '11px', lineHeight: 1.5, color: '#0e111a', background: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #e4e7ec', overflow: 'hidden' }}>
{`def two_sum(nums, target):
  seen = {}
  for i, n in enumerate(nums):
    if target - n in seen:
      return [seen[target - n], i]
    seen[n] = i`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Migration Tint Band */}
      <section className="os-tint-band">
        <div className="os-container">
          <div className="os-tint-inner">
            <h2 className="os-tint-title">
              Switching from HackerRank, Codility, Zoom or Google Docs?
            </h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/room/demo" className="os-btn-primary">
                Launch Demo Room <ArrowRight size={15} />
              </Link>
              <Link to="/sessions/create" className="os-btn-outline">
                Schedule Interview
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Feature Tabs (OneSuite Auto-Advance + Crossfade + FX Cursor) */}
      <section id="features" className="os-section-light">
        <div className="os-container">
          <div className="os-section-head">
            <h2 className="os-h2">Everything an engineering interview needs, in sync</h2>
            <p className="os-h2-sub">
              Click any module below to inspect how CodeMeet AI unifies live coding, execution,
              anti-cheat telemetry, and rubric grading.
            </p>
          </div>

          <div className="os-feature-tabs-grid">
            <div className="os-tab-list" role="tablist" aria-label="Platform capabilities">
              {FEATURE_TABS.map((tab, idx) => {
                const isActive = idx === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabSelect(idx)}
                    className={`os-tab-btn ${isActive ? 'is-active' : ''}`}
                  >
                    {isActive && (
                      <span
                        className="os-tab-progress"
                        style={{ transform: `scaleX(${progress})` }}
                        aria-hidden="true"
                      />
                    )}
                    <div className="os-tab-content">
                      <h3 className="os-tab-title">{tab.title}</h3>
                      <p className="os-tab-desc">{tab.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="os-tab-stage">
              {FEATURE_TABS.map((tab, idx) => {
                const isActive = idx === activeTab;
                return (
                  <div
                    key={tab.id}
                    role="tabpanel"
                    className={`os-tab-panel ${isActive ? 'is-active' : ''}`}
                    aria-hidden={!isActive}
                  >
                    <div className="os-app-window" data-a="card" style={{ '--d': '0.05s' }}>
                      <div className="os-app-window-bar">
                        <span style={{ fontWeight: 600, color: '#0e111a' }}>{tab.windowTitle}</span>
                        <span style={{ background: '#e3ecf8', color: '#0246a7', fontWeight: 700, fontSize: '11px', padding: '2px 8px', borderRadius: '999px' }}>
                          {tab.badge}
                        </span>
                      </div>
                      <div style={{ padding: '20px', fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.7, color: '#0e111a', background: '#ffffff' }}>
                        {tab.code.map((line, i) => (
                          <div
                            key={line}
                            data-a="line"
                            style={{ '--d': `${0.08 + i * 0.05}s`, padding: '2px 6px', borderRadius: '4px', background: i % 2 === 1 ? '#f8fafc' : 'transparent' }}
                          >
                            <span style={{ color: '#94a3b8', marginRight: '14px', userSelect: 'none' }}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>{line}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="os-floating-overlay" data-a="overlay" style={{ '--d': '0.18s' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#0e111a' }}>
                          {tab.overlayTitle}
                        </span>
                        <span className="os-fx-cursor" style={{ color: '#0246a7', display: 'inline-flex' }}>
                          <MousePointer2 size={15} />
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#4b5060', marginBottom: '8px' }}>
                        {tab.overlayMetric}
                      </div>
                      <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 700, color: '#0246a7', background: '#e3ecf8', padding: '3px 9px', borderRadius: '999px' }}>
                        {tab.overlayTag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. 3-Column Pillar / Story Cards */}
      <section id="pillars" className="os-section-muted">
        <div className="os-container">
          <div className="os-section-head">
            <h2 className="os-h2">Built for interviewers, candidates &amp; hiring teams</h2>
            <p className="os-h2-sub">
              Every core workflow runs end-to-end against your live backend and Firestore workspace.
            </p>
          </div>

          <div className="os-stories-grid">
            {PILLAR_CARDS.map((card) => (
              <article key={card.title} className="os-story-card">
                <div>
                  <div className="os-story-thumb">
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#0246a7', background: '#ffffff', padding: '4px 10px', borderRadius: '999px', border: '1px solid #d7e3f4' }}>
                      {card.tag}
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#0e111a', fontFamily: 'monospace' }}>
                      {card.metric}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, lineHeight: 1.35, color: '#0e111a', margin: '18px 0 10px' }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#606473', margin: 0 }}>
                    {card.excerpt}
                  </p>
                </div>

                <div>
                  <div style={{ fontSize: '13px', color: '#0e111a', fontWeight: 600, marginBottom: '12px' }}>
                    {card.author}{' '}
                    <span style={{ color: '#606473', fontWeight: 400 }}>· {card.role}</span>
                  </div>
                  <Link
                    to={card.to}
                    style={{ color: '#0246a7', fontWeight: 600, fontSize: '14px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    Open interactive view <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Integrations 4-Column Vertical Marquee */}
      <section id="integrations" className="os-section-light">
        <div className="os-container">
          <div className="os-integrations-grid">
            <div>
              <h2 className="os-h2" style={{ textAlign: 'left' }}>
                Connects with your engineering stack, out of the box
              </h2>
              <p className="os-h2-sub" style={{ textAlign: 'left', marginBottom: '24px' }}>
                Firebase Auth (Google &amp; GitHub), Yjs CRDT, LiveKit WebRTC, Gemini AI, Google
                Calendar, and multi-language execution wired into one workspace.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/signup" className="os-btn-primary">Get started free</Link>
                <Link to="/questions" className="os-btn-outline">Browse Question Bank</Link>
              </div>
            </div>

            <div className="os-marquee-viewport" aria-label="Integrated technologies">
              {INTEGRATION_COLS.map((col, colIdx) => {
                const trackClass = colIdx % 2 === 0 ? 'os-marquee-track-up' : 'os-marquee-track-down';
                const doubled = [...col, ...col];
                return (
                  <div key={colIdx} className="os-marquee-col">
                    <div className={trackClass}>
                      {doubled.map((item, i) => {
                        const Icon = item.icon;
                        return (
                          <div key={`${item.name}-${i}`} className="os-app-tile">
                            <span style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#eff4f9', color: '#0246a7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon size={18} />
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#0e111a' }}>
                              {item.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Cobalt Testimonial Carousel */}
      <section id="testimonials" className="os-section-muted">
        <div className="os-container">
          <div className="os-carousel-head">
            <div>
              <h2 className="os-h2" style={{ textAlign: 'left', marginBottom: '6px' }}>
                Teams &amp; reviewers like yours
              </h2>
              <p className="os-h2-sub" style={{ textAlign: 'left' }}>
                Designed for high-integrity technical hiring and final-year engineering demos.
              </p>
            </div>
            <div className="os-carousel-controls">
              <button
                type="button"
                className="os-circle-btn"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="os-circle-btn"
                onClick={() => scrollCarousel(1)}
                aria-label="Next testimonial"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="os-carousel-track"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
          >
            {[...COBALT_TESTIMONIALS, ...COBALT_TESTIMONIALS].map((item, idx) => (
              <figure
                key={`${item.name}-${idx}`}
                className="os-cobalt-card"
                style={{ margin: 0 }}
                aria-hidden={idx >= COBALT_TESTIMONIALS.length}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                    <Quote size={20} style={{ opacity: 0.75 }} />
                    <span className="os-cobalt-pill">{item.pill}</span>
                  </div>
                  <blockquote style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: '#ffffff' }}>
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.18)' }}>
                  <span style={{ width: '34px', height: '34px', borderRadius: '999px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>
                    {item.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>{item.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Smooth CSS Grid FAQ Accordion */}
      <section id="faq" className="os-section-light">
        <div className="os-container">
          <div className="os-section-head">
            <h2 className="os-h2">Frequently asked questions</h2>
            <p className="os-h2-sub">
              Clear answers on Strict Mode, sandbox execution, Firebase Auth, and DVR playback.
            </p>
          </div>

          <div className="os-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`os-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="os-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className="os-faq-chevron" />
                  </button>
                  <div className="os-faq-body-wrap">
                    <div className="os-faq-body-inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Final CTA Band */}
      <section className="os-section-muted" style={{ padding: '64px 0', textAlign: 'center' }}>
        <div className="os-container">
          <h2 className="os-h2">Ready to run higher-signal technical interviews?</h2>
          <p className="os-h2-sub" style={{ margin: '0 auto 24px', maxWidth: '540px' }}>
            Sign in with Google, GitHub, or Email and launch a live room in seconds.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/signup" className="os-btn-primary">Create Workspace</Link>
            <Link to="/room/demo" className="os-btn-outline">Open Demo Room</Link>
          </div>
        </div>
      </section>

      {/* 11. Dark Footer (#0E111A) */}
      <footer className="os-footer">
        <div className="os-container">
          <div className="os-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff', fontWeight: 700, fontSize: '18px', marginBottom: '12px' }}>
                <span className="os-brand-mark"><Code2 size={17} /></span>
                <span>CodeMeet AI</span>
              </div>
              <p style={{ fontSize: '13.5px', lineHeight: 1.6, maxWidth: '300px', margin: 0 }}>
                Unified collaborative IDE, WebRTC video, behavioral telemetry, and explainable AI
                rubric grading.
              </p>
            </div>

            <div>
              <h4>Platform</h4>
              <Link to="/room/demo">Live Demo Room</Link>
              <Link to="/playback/demo">DVR Playback</Link>
              <Link to="/room/demo/report">Sample Report</Link>
              <Link to="/questions">Question Bank</Link>
            </div>

            <div>
              <h4>Workspace</h4>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/sessions/create">Create Session</Link>
              <Link to="/analytics">Analytics</Link>
              <Link to="/org">Organizations</Link>
            </div>

            <div>
              <h4>Account</h4>
              <Link to="/login">Sign In</Link>
              <Link to="/signup">Create Account</Link>
              <Link to="/settings">Settings</Link>
            </div>
          </div>

          <div style={{ paddingTop: '24px', fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <span>© {new Date().getFullYear()} CodeMeet AI (CodeMate AI).</span>
            <span>Assistive Telemetry Signal — Not an Automated Final Verdict.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
