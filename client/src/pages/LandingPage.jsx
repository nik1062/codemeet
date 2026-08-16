import React, { useState, useEffect, useRef } from 'react';
import './LandingPage.css';
import { Link } from 'react-router-dom';

// 3D Tilt Wrapper Component
const TiltCard = ({ children, className }) => {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10; // max 10 deg
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'none'
    });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)'
    });
  };

  return (
    <div 
      ref={cardRef} 
      className={className} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      style={{...style, willChange: 'transform', transformStyle: 'preserve-3d'}}
    >
      {children}
    </div>
  );
};

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState('candidate');
  const [sandboxCode, setSandboxCode] = useState('function greet() {\n  return "Hire me!";\n}');
  const [sandboxOutput, setSandboxOutput] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  const pipelineRef = useRef(null);
  const nodeStackRef = useRef(null);
  const nodeXRef = useRef(null);
  const nodeShieldRef = useRef(null);
  const beamGlowRef = useRef(null);
  const beamCoreRef = useRef(null);
  const splashRef = useRef(null);
  const gradientRef = useRef(null);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const runSandbox = () => {
    setSandboxOutput('Running...');
    setTimeout(() => {
      setSandboxOutput('> Code Executed Successfully.\n> Output: "Hire me!"\n> AI Anti-Cheat: 0 anomalies detected.');
    }, 800);
  };

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Scroll Reveal Hook
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Menu lock
  useEffect(() => {
    if (mobileMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [mobileMenuOpen]);

  // Beam animation loop
  useEffect(() => {
    let animFrame;
    let lastStateChange = performance.now();
    let state = 'p1';

    const updatePath = () => {
      if (!pipelineRef.current || !nodeStackRef.current || !nodeXRef.current || !nodeShieldRef.current) return;
      const pRect = pipelineRef.current.getBoundingClientRect();
      const sRect = nodeStackRef.current.getBoundingClientRect();
      const xRect = nodeXRef.current.getBoundingClientRect();
      const shRect = nodeShieldRef.current.getBoundingClientRect();
      const startX = sRect.left + sRect.width / 2 - pRect.left;
      const startY = sRect.top + sRect.height / 2 - pRect.top;
      const midX = xRect.left + xRect.width / 2 - pRect.left;
      const midY = xRect.top + xRect.height / 2 - pRect.top;
      const endX = shRect.left + shRect.width / 2 - pRect.left;
      const endY = shRect.top + shRect.height / 2 - pRect.top;
      const d = `M ${startX},${startY} L ${midX},${midY} L ${endX},${endY}`;
      if (beamGlowRef.current) beamGlowRef.current.setAttribute('d', d);
      if (beamCoreRef.current) beamCoreRef.current.setAttribute('d', d);
    };

    updatePath();
    window.addEventListener('resize', updatePath);

    const loop = (time) => {
      const elapsed = time - lastStateChange;
      let percentage = 0;

      if (state === 'p1') {
        percentage = (elapsed / 800) * 0.5;
        if (percentage < 0.4) nodeStackRef.current?.classList.add('active');
        else nodeStackRef.current?.classList.remove('active');
        if (elapsed >= 800) {
          state = 'splash'; lastStateChange = time;
          if (beamGlowRef.current) beamGlowRef.current.style.opacity = '0';
          if (beamCoreRef.current) beamCoreRef.current.style.opacity = '0';
          splashRef.current?.classList.add('animate');
        }
      } else if (state === 'splash') {
        if (elapsed >= 800) {
          state = 'p2'; lastStateChange = time;
          splashRef.current?.classList.remove('animate');
          if (beamGlowRef.current) beamGlowRef.current.style.opacity = '0.6';
          if (beamCoreRef.current) beamCoreRef.current.style.opacity = '1';
        }
      } else if (state === 'p2') {
        percentage = 0.5 + (elapsed / 800) * 0.5;
        if (percentage > 0.6) nodeShieldRef.current?.classList.add('active');
        else nodeShieldRef.current?.classList.remove('active');
        if (elapsed >= 800) {
          state = 'idle'; lastStateChange = time;
          nodeShieldRef.current?.classList.remove('active');
          if (beamGlowRef.current) beamGlowRef.current.style.opacity = '0';
          if (beamCoreRef.current) beamCoreRef.current.style.opacity = '0';
        }
      } else if (state === 'idle') {
        if (elapsed >= 1000) {
          state = 'p1'; lastStateChange = time;
          if (beamGlowRef.current) beamGlowRef.current.style.opacity = '0.6';
          if (beamCoreRef.current) beamCoreRef.current.style.opacity = '1';
        }
      }

      if (gradientRef.current && (state === 'p1' || state === 'p2')) {
        const center = percentage * 100;
        gradientRef.current.setAttribute('x1', `${center - 5}%`);
        gradientRef.current.setAttribute('x2', `${center + 5}%`);
        gradientRef.current.setAttribute('y1', '0%');
        gradientRef.current.setAttribute('y2', '0%');
      }
      animFrame = requestAnimationFrame(loop);
    };

    animFrame = requestAnimationFrame(loop);
    return () => { window.removeEventListener('resize', updatePath); cancelAnimationFrame(animFrame); };
  }, []);

  const faqs = [
    { q: "How does the Behavioral Anti-Cheat work?", a: "Our proprietary engine passively monitors keystrokes, paste-burst events, and browser tab switches. It analyzes this telemetry to build a behavioral profile and flags anomalies without requiring invasive spyware or screen-recording plugins." },
    { q: "What programming languages are supported?", a: "The Live Code Editor supports over 20+ languages including Python, JavaScript, TypeScript, Java, C++, Go, and Rust. All languages come with full syntax highlighting and standard library sandboxed execution." },
    { q: "Can I use this for candidate practice sessions?", a: "Yes! CodeMeet AI has a dedicated Candidate Prep mode where developers can practice against an AI Mock Interviewer that provides real-time feedback and hints." },
    { q: "Is the video conferencing built-in?", a: "Absolutely. CodeMeet uses a custom WebRTC integration to provide sub-100ms latency video and audio directly within the coding environment, ensuring you never need to use external tools like Zoom or Teams." }
  ];

  return (
    <div className="xero-landing">
      {/* NAVBAR */}
      <nav className="nav-container reveal-up">
        <span className="nav-logo">CodeMeet AI</span>
        <div className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <ul className="nav-links">
            <li><a href="#features">Platform</a></li>
            <li><a href="#solutions">Solutions</a></li>
            <li><a href="#pricing">Pricing</a></li>
          </ul>
          <div className="nav-actions">
            <Link to="/login" className="btn-login">Login</Link>
            <Link to="/signup" className="btn-signup">Sign Up</Link>
          </div>
        </div>
        <button className={`menu-toggle ${mobileMenuOpen ? 'active' : ''}`} onClick={toggleMobileMenu}>
          <span></span><span></span>
        </button>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-card reveal-up">
        <div className="hero-grid"></div>
        <div className="icon-pipeline" ref={pipelineRef}>
          <svg className="beam-svg">
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <linearGradient id="beam-gradient" gradientUnits="userSpaceOnUse" ref={gradientRef}>
                <stop offset="0%" stopColor="#b04090" stopOpacity="0" />
                <stop offset="20%" stopColor="#b04090" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#fff" stopOpacity="1" />
                <stop offset="80%" stopColor="#c8a0e0" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#c8a0e0" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path ref={beamGlowRef} stroke="url(#beam-gradient)" strokeWidth="2" filter="url(#glow)" opacity="0.6" fill="none" />
            <path ref={beamCoreRef} stroke="url(#beam-gradient)" strokeWidth="0.8" fill="none" />
          </svg>

          <div className="icon-node node-light-right" id="node-stack" ref={nodeStackRef}>
            <svg viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
          </div>
          <div className="pipeline-line"></div>
          <div className="center-wrapper">
            <div className="splash" ref={splashRef}></div>
            <div className="icon-node-center" id="node-x" ref={nodeXRef}>
              <svg viewBox="0 0 40 40"><path d="M 12,8 L 18,8 L 28,32 L 22,32 Z M 28,8 L 22,8 L 12,32 L 18,32 Z" /></svg>
            </div>
          </div>
          <div className="pipeline-line right"></div>
          <div className="icon-node node-light-left" id="node-shield" ref={nodeShieldRef}>
            <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
          </div>
        </div>

        <div className="hero-content">
          <h1 className="hero-heading">
            The intelligent way to
            <strong>evaluate developers</strong>
          </h1>
          <p className="hero-sub">
            Fully managed technical interviews with real-time CRDT code syncing, behavioral anti-cheat, and AI-powered executive reports.
          </p>
          <Link to="/signup" className="btn-cta">Start Free Trial</Link>
        </div>
      </section>

      {/* BRANDS ROW */}
      <div className="brands reveal-up">
        <div className="brand-item"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" /><path fill="var(--bg)" d="M8 9h8v2H8zm0 4h6v2H8z" /></svg>Expedia</div>
        <div className="brand-item"><svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" /><circle cx="5" cy="16" r="3.5" /><circle cx="19" cy="16" r="3.5" /></svg>asana</div>
        <div className="brand-item"><svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="4 8 20 8" /><polyline points="8 12 16 12" /><polyline points="4 16 20 16" /></svg>zenefits</div>
        <div className="brand-item"><svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="15.5" cy="8.5" r="2.5" fill="currentColor" stroke="none" /><circle cx="8.5" cy="8.5" r="2" /><path d="M10 9l4 0" /></svg>HubSp<span className="hubspot-dot"></span>t</div>
        <div className="brand-item"><svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none"><circle cx="12" cy="12" r="9" /><path d="M12 3v18 M3 12h18 M6 6l12 12 M6 18L18 6" /></svg>loom</div>
      </div>

      {/* 1. INTERACTIVE SANDBOX SECTION */}
      <section className="interactive-sandbox reveal-up" id="features">
        <div className="section-header">
          <h2>Code in the fastest environment</h2>
          <p>Our sub-100ms Monaco editor syncs faster than human perception. Try it out right now.</p>
        </div>
        <div className="sandbox-wrapper">
          <TiltCard className="sandbox-mac">
            <div className="mac-header">
              <span className="dot red"></span><span className="dot yellow"></span><span className="dot green"></span>
              <div className="mac-title">live-room.js - CodeMeet AI</div>
            </div>
            <div className="mac-body">
              <div className="line-numbers">1<br/>2<br/>3<br/>4</div>
              <textarea 
                className="code-input" 
                value={sandboxCode}
                onChange={(e) => setSandboxCode(e.target.value)}
                spellCheck="false"
              />
            </div>
            <div className="mac-footer">
              <button onClick={runSandbox} className="btn-run">▶ Run Code</button>
            </div>
            {sandboxOutput && (
              <div className="sandbox-console">
                <pre>{sandboxOutput}</pre>
              </div>
            )}
          </TiltCard>
        </div>
      </section>

      {/* 2. DUAL ROLE TOGGLE */}
      <section className="toggle-section reveal-up" id="solutions">
        <div className="section-header">
          <h2>One platform. Dual power.</h2>
          <p>Built for engineering leaders to hire, and for candidates to shine.</p>
        </div>
        <div className="role-switcher">
          <div className="switcher-bg" style={{ left: activeRole === 'candidate' ? '4px' : 'calc(50% - 4px)' }}></div>
          <button 
            className={activeRole === 'candidate' ? 'active candidate' : ''} 
            onClick={() => setActiveRole('candidate')}>
            For Candidates
          </button>
          <button 
            className={activeRole === 'interviewer' ? 'active interviewer' : ''} 
            onClick={() => setActiveRole('interviewer')}>
            For Interviewers
          </button>
        </div>
        <div className={`role-content ${activeRole}`}>
          {activeRole === 'candidate' ? (
            <div className="role-grid">
              <TiltCard className="r-card">
                <h3>Practice Studio</h3>
                <p>Run mock interviews against an AI agent that speaks, hints, and evaluates you just like a real human.</p>
              </TiltCard>
              <TiltCard className="r-card">
                <h3>Resume Gap Matcher</h3>
                <p>Upload your resume alongside a job description to instantly find keyword gaps and create a study plan.</p>
              </TiltCard>
            </div>
          ) : (
            <div className="role-grid">
              <TiltCard className="r-card">
                <h3>Biometric Anti-Cheat</h3>
                <p>Passive tracking of paste-bursts, tab-switches, and typing cadence. Keep interviews fair without invasive spyware.</p>
              </TiltCard>
              <TiltCard className="r-card">
                <h3>AI Executive Reports</h3>
                <p>Get a beautiful 1-page summary evaluating time complexity, code cleanliness, and problem-solving speed.</p>
              </TiltCard>
            </div>
          )}
        </div>
      </section>

      {/* 3. HOW IT WORKS PIPELINE */}
      <section className="timeline-section reveal-up">
        <div className="section-header">
          <h2>From invite to hire in 3 steps</h2>
        </div>
        <div className="timeline-container">
          <div className="t-step">
            <div className="t-icon">1</div>
            <div className="t-text">
              <h3>Generate Session</h3>
              <p>Create a unique interview room link in 2 seconds.</p>
            </div>
          </div>
          <div className="t-line"></div>
          <div className="t-step">
            <div className="t-icon">2</div>
            <div className="t-text">
              <h3>Collaborate & Code</h3>
              <p>Jump into a WebRTC video call with real-time code sync.</p>
            </div>
          </div>
          <div className="t-line"></div>
          <div className="t-step">
            <div className="t-icon">3</div>
            <div className="t-text">
              <h3>Review AI Report</h3>
              <p>Make data-driven hiring decisions instantly after the session ends.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TESTIMONIAL MARQUEE & GLOBAL MAP */}
      <section className="marquee-section reveal-up">
        {/* Global Map Background Element */}
        <div className="global-map-bg"></div>
        <div className="marquee-wrapper">
          <div className="marquee-content">
            <div className="t-card">"CodeMeet AI's anti-cheat caught things we've been missing for years." <br/>— <span>Sarah, VP of Eng</span></div>
            <div className="t-card">"The sub-100ms editor sync actually feels like pair programming locally." <br/>— <span>David, Staff Engineer</span></div>
            <div className="t-card">"We cut our technical screening time by 40% using the AI Executive Reports." <br/>— <span>Elena, Tech Recruiter</span></div>
            <div className="t-card">"Best platform for running system design mock interviews with peers." <br/>— <span>Alex, SDE-2</span></div>
            <div className="t-card">"CodeMeet AI's anti-cheat caught things we've been missing for years." <br/>— <span>Sarah, VP of Eng</span></div>
            <div className="t-card">"The sub-100ms editor sync actually feels like pair programming locally." <br/>— <span>David, Staff Engineer</span></div>
          </div>
        </div>
      </section>

      {/* 5. PRICING TIERS */}
      <section className="pricing-section reveal-up" id="pricing">
        <div className="section-header">
          <h2>Simple, transparent pricing</h2>
          <p>Start for free. Upgrade when you're ready to scale your team.</p>
        </div>
        <div className="pricing-grid">
          <TiltCard className="p-card">
            <div className="p-badge">Candidate</div>
            <h3>Community</h3>
            <div className="price">$0<span>/mo</span></div>
            <ul>
              <li>✓ Basic Practice Studio</li>
              <li>✓ Resume Gap Matcher</li>
              <li>✓ P2P Mock Interviews</li>
              <li>✗ Advanced Anti-Cheat</li>
            </ul>
            <Link to="/signup" className="btn-secondary w-full">Join Free</Link>
          </TiltCard>
          
          <TiltCard className="p-card pro-card">
            <div className="p-badge highlight">Most Popular</div>
            <h3>Pro Recruiter</h3>
            <div className="price">$49<span>/mo</span></div>
            <ul>
              <li>✓ Everything in Free</li>
              <li>✓ Sub-100ms Live Editor</li>
              <li>✓ Biometric Anti-Cheat</li>
              <li>✓ 100 AI Reports/mo</li>
            </ul>
            <Link to="/signup" className="btn-cta w-full" style={{textAlign: 'center'}}>Start 14-Day Trial</Link>
          </TiltCard>
          
          <TiltCard className="p-card">
            <div className="p-badge">Enterprise</div>
            <h3>Organization</h3>
            <div className="price">Custom</div>
            <ul>
              <li>✓ Unlimited Sessions</li>
              <li>✓ ATS Integrations</li>
              <li>✓ Custom Question Banks</li>
              <li>✓ Dedicated Support Agent</li>
            </ul>
            <a href="#" className="btn-secondary w-full" style={{textAlign: 'center', display: 'block'}}>Contact Sales</a>
          </TiltCard>
        </div>
      </section>

      {/* 6. FAQ ACCORDION */}
      <section className="faq-section reveal-up">
        <div className="section-header">
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about the product and billing.</p>
        </div>
        <div className="faq-container">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`faq-item ${activeFaq === index ? 'active' : ''}`}
              onClick={() => toggleFaq(index)}
            >
              <div className="faq-question">
                {faq.q}
                <span className="faq-icon">{activeFaq === index ? '−' : '+'}</span>
              </div>
              <div className="faq-answer">
                <p>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer reveal-up">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="nav-logo">CodeMeet AI</span>
            <p>The standard for technical evaluation.</p>
          </div>
          <div className="footer-links">
            <div className="link-col">
              <h4>Product</h4>
              <a href="#">IDE Engine</a>
              <a href="#">Anti-Cheat</a>
              <a href="#">Pricing</a>
            </div>
            <div className="link-col">
              <h4>Resources</h4>
              <a href="#">Documentation</a>
              <a href="#">Blog</a>
              <a href="#">System Status</a>
            </div>
            <div className="link-col">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; 2026 CodeMeet AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
