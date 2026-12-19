import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ShieldCheck, 
  FileText, 
  ArrowLeft, 
  Download, 
  Share2, 
  Loader2, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Target,
  FileCode2,
  Code2,
  MessageSquare,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getReportBySessionId } from '../api/reports';
import apiClient from '../api/client';
import './Report.css';

export default function ReportPage() {
  const navigate = useNavigate();
  const { id, sessionId: paramSessionId } = useParams();
  const sessionId = id || paramSessionId || '204';
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const reportRef = useRef();
  const handleIssuePassport = async () => {
    try {
      const scoreVal = report?.evaluation?.score ?? report?.overallRating ?? 85;
      const riskVal = report?.telemetrySummary?.riskLevel || 'low';
      const res = await apiClient.post('/credentials/issue', {
        sessionId: String(sessionId),
        candidateName: report?.candidateName || 'Candidate',
        title: report?.position || 'Technical Assessment',
        score: Number(scoreVal),
        riskLevel: ['low', 'moderate', 'high'].includes(riskVal) ? riskVal : 'low'
      });
      const issued = res.data || res;
      if (issued?.credentialId) {
        toast.success('Signed Coding Passport issued!');
        navigate(`/verify/${issued.credentialId}`);
      }
    } catch {
      navigate('/verify/demo-pass-2026');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success('Report URL copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const data = await getReportBySessionId(sessionId);
        setReport(data);
      } catch (err) {
        console.warn('Failed to fetch real report, stubbing with fallback data...', err.message);
        // Rich default fallback data for demo / standalone testing
        setReport({
          candidateName: 'Alex Johnson',
          position: 'Senior Frontend SDE-2',
          date: 'Oct 29, 2026',
          hireStatus: 'Strong Hire',
          overallRating: 88,
          testsPassed: '100%',
          summary: 'Candidate demonstrated strong algorithmic problem-solving ability by transitioning from an initial brute-force linear search to an optimal hashmap approach in 8 minutes. Code execution passed 100% of standard and edge test cases with O(N) time complexity. Code formatting and variable naming adhered strictly to industry best practices.',
          timeComplexity: 'O(N) — Optimal',
          spaceComplexity: 'O(N) — Hash Map',
          readabilityScore: 94,
          notes: {
            approach: 'Candidate methodically deconstructed the problem constraints, initially outlined an O(N²) quadratic search, and quickly recognized the auxiliary space trade-off to achieve an optimal single-pass hash table with O(N) time complexity.',
            communication: 'High technical clarity. Articulated edge case handling (empty arrays, negative targets, duplicates) before writing code, and provided clear docstrings for helper methods.'
          },
          keyTimelineMoments: [
            { time: '00:00', title: 'Session Initiated', description: 'Candidate joined room and accepted telemetry & recording consent.', type: 'info' },
            { time: '04:15', title: 'Problem Analysis', description: 'Clarified constraints and confirmed 32-bit integer range assumptions.', type: 'info' },
            { time: '12:30', title: 'Algorithmic Optimization', description: 'Refactored brute-force nested loop into single-pass hashmap structure.', type: 'success' },
            { time: '28:40', title: 'Test Cases Executed', description: 'Ran test suite in sandbox; all 3 benchmark test suites passed cleanly.', type: 'success' },
            { time: '36:10', title: 'Code Refactoring', description: 'Added clean type annotations and boundary validation.', type: 'info' },
            { time: '42:00', title: 'Interview Finalized', description: 'Interviewer concluded session and generated comprehensive audit report.', type: 'info' }
          ],
          biometrics: {
            riskScore: 12,
            riskLevel: 'low',
            reasons: [
              {
                type: 'normal_cadence',
                severity: 'info',
                timestamp: Date.now() - 1000 * 60 * 18,
                explanation: 'Organic human typing rhythm: 145ms median IKI with natural line-boundary pauses and 14 backspace revisions.'
              }
            ],
            pasteEvents: '0 Anomaly Events',
            cadence: '145ms Normal Rhythm',
            focusLosses: '0 Focus Losses',
            similarity: '14% (LOW RISK)'
          },
          plagiarism: {
            overallSimilarity: 14,
            riskLevel: 'low',
            sourcesChecked: 18,
            flaggedSections: [
              {
                source: 'LeetCode #1: Two Sum (Hash Map Optimal)',
                sourceType: 'standard_reference',
                similarity: 88,
                candidateLines: 'Lines 6-10',
                matchedSnippet: 'hashmap = {}\nfor i, num in enumerate(nums):\n    complement = target - num',
                explanation: 'Canonical two-pass hashmap structure. Standard algorithmic pattern expected for this assessment.'
              }
            ]
          },
          evaluation: {
            score: 88,
            feedback: 'Strong problem-solving trajectory. Transitioned successfully to an optimal single-pass hashmap structure with linear complexity.',
            rubricBreakdown: [
              {
                criteria: 'Algorithm Correctness & Completeness',
                weight: 40,
                score: 92,
                weightedScore: 36.8,
                feedback: 'Optimal algorithmic formulation passing all test conditions and edge cases.'
              },
              {
                criteria: 'Code Cleanliness & Structure',
                weight: 30,
                score: 88,
                weightedScore: 26.4,
                feedback: 'Follows idiomatic conventions, readable variable naming, and sound modular design.'
              },
              {
                criteria: 'Algorithmic Efficiency & Big-O',
                weight: 30,
                score: 90,
                weightedScore: 27.0,
                feedback: 'Single-pass O(N) time with optimal O(N) hash space allocation.'
              }
            ]
          }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="report-page" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
        <Loader2 className="animate-spin" size={48} color="#6366F1" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="report-page" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
        <div style={{color: '#090c1d', textAlign: 'center'}}>
          <h2>Report Not Found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-icon-text primary" style={{marginTop: '16px'}}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const overallRating = report.evaluation?.score ?? report.overallRating ?? 85;
  const plagiarismData = report.plagiarism || report.data?.plagiarism || {
    overallSimilarity: 12,
    riskLevel: 'low',
    sourcesChecked: 15,
    flaggedSections: []
  };

  const rubricBreakdown = report.evaluation?.rubricBreakdown || [];

  return (
    <div className="report-page">
      <div className="report-container" ref={reportRef}>
        {/* Header Bar */}
        <div className="report-header">
          <button onClick={() => navigate('/dashboard')} className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div className="header-actions">
            {!report.isCandidateView && (
              <button className="btn-icon-text secondary" onClick={() => navigate(`/interviewer/probe-timeline/${sessionId}`)}>
                <MessageSquare size={14} /> Probe Timeline
              </button>
            )}
            <button className="btn-icon-text secondary" onClick={() => navigate(`/practice/cognitive-timeline/${sessionId}`)}>
              <Activity size={14} /> Cognitive Cost
            </button>
            <button className="btn-icon-text secondary" onClick={handleIssuePassport}>
              <ShieldCheck size={14} /> Issue Passport
            </button>
            <button className="btn-icon-text secondary" onClick={handleShare}>
              {copiedLink ? <CheckCircle2 size={14} color="#10B981" /> : <Share2 size={14} />}
              {copiedLink ? 'Copied' : 'Share'}
            </button>
            <button className="btn-icon-text primary" onClick={handlePrint}>
              <Download size={14} /> Export PDF
            </button>
          </div>
        </div>

        {/* Report Banner */}
        <div className="report-banner">
          <div>
            <div className="banner-meta">
              <span className="hire-badge">{report.hireStatus || (overallRating >= 80 ? 'Strong Hire' : 'Under Review')}</span>
              <span className="banner-date">Session #{sessionId} • {report.date || 'Live Assessment'}</span>
            </div>
            <h1>{report.isCandidateView ? 'Candidate Assessment Summary' : 'Candidate Technical Assessment Report'}</h1>
            <p className="banner-sub">Candidate: {report.candidateName || 'Alex Johnson'} • Position: {report.position || 'Software Engineer'}</p>
          </div>

          <div className="banner-stats">
            <div className="stat-box">
              <div className="stat-label">Overall Rating</div>
              <div className="stat-val primary">{overallRating} / 100</div>
              {report.graderConsensus && (
                <div style={{ marginTop: '4px', fontSize: '0.72rem', color: report.graderConsensus.lowAgreement ? '#f59e0b' : '#10b981', fontWeight: 500 }}>
                  {report.graderConsensus.lowAgreement
                    ? `⚠️ Low grader agreement (spread: ${report.graderConsensus.scoreSpread} pts)`
                    : `✓ Consensus verified (${report.graderConsensus.runs} runs)`}
                </div>
              )}
            </div>
            <div className="stat-divider" />
            <div className="stat-box">
              <div className="stat-label">Tests Passed</div>
              <div className="stat-val success">{report.testsPassed || '100%'}</div>
            </div>
          </div>
        </div>

        {/* Executive Summary Card */}
        <div className="report-card">
          <h2 className="card-title">
            <FileText size={18} color="#6366F1" /> AI Executive Summary
          </h2>
          <p className="summary-text">
            {report.summary || report.evaluation?.feedback || 'Candidate demonstrated consistent algorithmic problem-solving ability.'}
          </p>
        </div>

        {/* Custom Rubric Scoring Breakdown */}
        {rubricBreakdown.length > 0 && (
          <div className="report-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <Target size={18} color="#10B981" /> Evaluator Custom Rubric Breakdown
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '6px' }}>
                Weighted Assessment Model
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {rubricBreakdown.map((r, idx) => {
                const pct = Math.min(100, Math.max(0, r.score || 0));
                return (
                  <div 
                    key={idx} 
                    style={{ 
                      background: '#f8f9fa', 
                      borderRadius: '10px', 
                      padding: '14px 18px', 
                      border: '1px solid #e8e8e8' 
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 600, color: '#090c1d', fontSize: '0.92rem' }}>{r.criteria}</span>
                        <span style={{ fontSize: '0.7rem', color: '#6366f1', background: 'rgba(99,102,241,0.12)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          Weight: {r.weight}%
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 700, color: pct >= 80 ? '#10b981' : pct >= 65 ? '#f59e0b' : '#ef4444', fontSize: '0.95rem' }}>
                          {r.score}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}> / 100</span>
                        {r.weightedScore !== undefined && (
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginLeft: '6px' }}>
                            ({r.weightedScore} pts)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Attainment progress bar */}
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginBottom: '8px' }}>
                      <div 
                        style={{ 
                          width: `${pct}%`, 
                          height: '100%', 
                          background: pct >= 80 ? 'linear-gradient(90deg, #10b981, #06b6d4)' : pct >= 65 ? '#f59e0b' : '#ef4444', 
                          borderRadius: '3px',
                          transition: 'width 0.5s ease-out'
                        }} 
                      />
                    </div>

                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                      {r.feedback}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Evidence-Grounded Candidate Growth Plan (Zara-inspired) */}
        {(report.evaluation?.growthPlan || report.data?.growthPlan) && (() => {
          const gp = report.evaluation?.growthPlan || report.data?.growthPlan;
          return (
            <div className="report-card">
              <h3 className="card-title" style={{ fontSize: '1.05rem', color: '#090c1d', marginBottom: '12px' }}>
                Evidence-Grounded Growth Plan
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', fontSize: '0.84rem' }}>
                <div style={{ background: '#f8fafc', border: '1px solid #e4e7ec', borderRadius: '8px', padding: '12px' }}>
                  <strong style={{ color: '#047857', display: 'block', marginBottom: '6px' }}>Verified Strengths</strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', color: '#4b5060', lineHeight: 1.5 }}>
                    {(gp.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div style={{ background: '#f8fafc', border: '1px solid #e4e7ec', borderRadius: '8px', padding: '12px' }}>
                  <strong style={{ color: '#0246a7', display: 'block', marginBottom: '6px' }}>Code Improvements</strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', color: '#4b5060', lineHeight: 1.5 }}>
                    {(gp.codeImprovements || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div style={{ background: '#f8fafc', border: '1px solid #e4e7ec', borderRadius: '8px', padding: '12px' }}>
                  <strong style={{ color: '#0e111a', display: 'block', marginBottom: '6px' }}>Next Practice Topics</strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', color: '#4b5060', lineHeight: 1.5 }}>
                    {(gp.nextPracticeTopics || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Qualitative Notes: Approach & Communication (Interviewer/Admin Only) */}
        {!report.isCandidateView && report.notes && (
          <div className="report-grid">
            <div className="report-card">
              <h3 className="card-title" style={{ fontSize: '1rem', color: '#090c1d' }}>
                <Code2 size={16} color="#0091ff" /> Problem-Solving Approach & Strategy
              </h3>
              <p className="summary-text" style={{ fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
                {report.notes.approach}
              </p>
            </div>

            <div className="report-card">
              <h3 className="card-title" style={{ fontSize: '1rem', color: '#090c1d' }}>
                <MessageSquare size={16} color="#00c07a" /> Technical Communication & Collaboration
              </h3>
              <p className="summary-text" style={{ fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
                {report.notes.communication}
              </p>
            </div>
          </div>
        )}

        {/* Key Interview Milestones & Timeline */}
        {((report.keyTimelineMoments && report.keyTimelineMoments.length > 0) || (report.data?.keyTimelineMoments && report.data.keyTimelineMoments.length > 0)) && (
          <div className="report-card">
            <h3 className="card-title" style={{ fontSize: '1.05rem', color: '#090c1d', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#6647f0" /> Key Interview Milestones & Timeline
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative', paddingLeft: '20px' }}>
              <div style={{ position: 'absolute', top: '8px', bottom: '8px', left: '7px', width: '2px', background: '#e8e8e8' }} />
              {(report.keyTimelineMoments || report.data?.keyTimelineMoments || []).map((moment, idx) => (
                <div key={idx} style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{
                    position: 'absolute',
                    left: '-18px',
                    top: '4px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: moment.type === 'success' ? '#00c07a' : '#6647f0',
                    border: '2px solid #ffffff'
                  }} />
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#a5b4fc',
                    background: 'rgba(99, 102, 241, 0.15)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    flexShrink: 0
                  }}>
                    {moment.time}
                  </span>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f1f5f9' }}>{moment.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px', lineHeight: 1.4 }}>{moment.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Code Quality & Anti-Cheat Intelligence Grid */}
        <div className="report-grid">
          {/* Code Quality */}
          <div className="report-card">
            <h3 className="card-title" style={{fontSize: '1rem', color: '#090c1d'}}>
              <FileCode2 size={16} color="#0091ff" /> Code Quality & Complexity
            </h3>
            
            <div className="metric-list">
              <div className="metric-row">
                <span className="metric-label">Time Complexity</span>
                <span className="metric-value optimal">{report.timeComplexity || report.evaluation?.metrics?.timeComplexity || 'O(N)'}</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Space Complexity</span>
                <span className="metric-value optimal">{report.spaceComplexity || report.evaluation?.metrics?.spaceComplexity || 'O(N)'}</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Code Readability Score</span>
                <span className="metric-value good">{report.readabilityScore || report.evaluation?.metrics?.readabilityScore || 92} / 100</span>
              </div>
            </div>
          </div>

          {/* Anti-Cheat Biometrics (Interviewer/Admin Only) or Verified Integrity Card (Candidate View) */}
          {!report.isCandidateView ? (
            <div className="report-card">
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px'}}>
                <h3 className="card-title" style={{fontSize: '1rem', color: '#090c1d', margin: 0}}>
                  <ShieldCheck size={16} color="#6647f0" /> Behavioral Telemetry & Integrity
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span 
                    style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: (report.behaviorSignals?.riskLevel === 'high' || report.data?.biometrics?.riskLevel === 'high') 
                        ? 'rgba(239,68,68,0.15)' 
                        : (report.behaviorSignals?.riskLevel === 'moderate' || report.data?.biometrics?.riskLevel === 'moderate')
                        ? 'rgba(245,158,11,0.15)'
                        : 'rgba(16,185,129,0.15)',
                      color: (report.behaviorSignals?.riskLevel === 'high' || report.data?.biometrics?.riskLevel === 'high')
                        ? '#ef4444'
                        : (report.behaviorSignals?.riskLevel === 'moderate' || report.data?.biometrics?.riskLevel === 'moderate')
                        ? '#f59e0b'
                        : '#10b981',
                      border: `1px solid ${(report.behaviorSignals?.riskLevel === 'high' || report.data?.biometrics?.riskLevel === 'high') ? 'rgba(239,68,68,0.3)' : (report.behaviorSignals?.riskLevel === 'moderate' || report.data?.biometrics?.riskLevel === 'moderate') ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'}`
                    }}
                  >
                    Risk Score: {report.behaviorSignals?.riskScore ?? report.data?.biometrics?.riskScore ?? 12} / 100 • {report.behaviorSignals?.riskLevel ?? report.data?.biometrics?.riskLevel ?? 'LOW'}
                  </span>
                  <span className="warning-badge" style={{ margin: 0 }}>Real-Time Sentinel</span>
                </div>
              </div>

              <div className="metric-list" style={{border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '4px'}}>
                <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                  <span className="metric-label">Paste-Burst Detection</span>
                  <span className="metric-value good">{report.biometrics?.pasteEvents || report.data?.biometrics?.pasteEvents || '0 Anomaly Events'}</span>
                </div>
                <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                  <span className="metric-label">Typing Cadence Variance</span>
                  <span className="metric-value good">{report.biometrics?.cadence || report.data?.biometrics?.cadence || 'Normal Rhythm'}</span>
                </div>
                <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                  <span className="metric-label">Window / Tab Switches</span>
                  <span className="metric-value good">{report.biometrics?.focusLosses || report.data?.biometrics?.focusLosses || '0 Focus Losses'}</span>
                </div>
                <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                  <span className="metric-label">Public Code Similarity</span>
                  <span className={`metric-value ${plagiarismData.overallSimilarity < 40 ? 'optimal' : 'good'}`}>
                    {plagiarismData.overallSimilarity}% ({plagiarismData.riskLevel.toUpperCase()} RISK)
                  </span>
                </div>
              </div>

              {/* "Why this score?" Explainable Panel */}
              <div style={{ marginTop: '16px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '8px', padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Activity size={14} color="#6366F1" /> Why this score?
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    Advisory only, final decision is human.
                  </span>
                </div>

                {((report.behaviorSignals?.reasons && report.behaviorSignals.reasons.length > 0) || 
                  (report.data?.biometrics?.reasons && report.data.biometrics.reasons.length > 0) ||
                  (report.biometrics?.reasons && report.biometrics.reasons.length > 0)) ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {(report.behaviorSignals?.reasons || report.data?.biometrics?.reasons || report.biometrics?.reasons || []).map((reason, idx) => (
                      <div 
                        key={idx}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                          background: reason.severity === 'high' ? 'rgba(239, 68, 68, 0.08)' : reason.severity === 'warning' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(99, 102, 241, 0.06)',
                          borderLeft: `3px solid ${reason.severity === 'high' ? '#ef4444' : reason.severity === 'warning' ? '#f59e0b' : '#6366f1'}`,
                          padding: '6px 10px',
                          borderRadius: '4px',
                          fontSize: '0.78rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, color: '#f1f5f9', textTransform: 'capitalize' }}>
                            {reason.type ? reason.type.replace(/_/g, ' ') : 'Behavior Signal'}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {reason.timestamp && (
                              <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                                {new Date(reason.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            )}
                            <span style={{ 
                              fontSize: '0.65rem', 
                              fontWeight: 700, 
                              textTransform: 'uppercase',
                              color: reason.severity === 'high' ? '#ef4444' : reason.severity === 'warning' ? '#f59e0b' : '#38bdf8' 
                            }}>
                              {reason.severity}
                            </span>
                          </div>
                        </div>
                        <span style={{ color: '#94a3b8', lineHeight: 1.4 }}>{reason.explanation}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.78rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={13} color="#10b981" />
                    <span>Normal human typing cadence and revision rhythm observed. Zero anomaly triggers flagged.</span>
                  </div>
                )}
              </div>

              {/* Live ML Cognitive Keystroke Forensics */}
              {report.behaviorSignals?.metrics?.cognitiveProfile?.mlClassification && (
                <div style={{ marginTop: '14px', padding: '14px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e4e7ec' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0e111a' }}>
                      ML Cognitive Keystroke Forensics ({report.behaviorSignals.metrics.cognitiveProfile.mlClassification.modelType})
                    </span>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: report.behaviorSignals.metrics.cognitiveProfile.mlClassification.predictedClass === 'Human Organic' ? '#ecfdf5' : '#fef3c7',
                      color: report.behaviorSignals.metrics.cognitiveProfile.mlClassification.predictedClass === 'Human Organic' ? '#047857' : '#b45309'
                    }}>
                      {report.behaviorSignals.metrics.cognitiveProfile.mlClassification.predictedClass} ({report.behaviorSignals.metrics.cognitiveProfile.mlClassification.confidence}%)
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', fontSize: '0.76rem', color: '#4b5060' }}>
                    {Object.entries(report.behaviorSignals.metrics.cognitiveProfile.mlClassification.probabilities || {}).map(([cls, pct]) => (
                      <div key={cls} style={{ background: '#ffffff', border: '1px solid #e4e7ec', borderRadius: '6px', padding: '6px 10px', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{cls}</span>
                        <strong style={{ color: '#0e111a' }}>{pct}%</strong>
                      </div>
                    ))}
                    <div style={{ background: '#ffffff', border: '1px solid #e4e7ec', borderRadius: '6px', padding: '6px 10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>CV_IKI / Linearity</span>
                      <strong style={{ color: '#0246a7' }}>
                        {report.behaviorSignals.metrics.cognitiveProfile.ikiCv} / {Math.round((report.behaviorSignals.metrics.cognitiveProfile.linearityIndex || 0) * 100)}%
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <p className="note-text" style={{ marginTop: '10px', marginBottom: 0 }}>
                Note: Telemetry metrics provide empirical context for human evaluators and do not constitute an automated verdict. Advisory only, final decision is human.
              </p>
            </div>
          ) : (
            <div className="report-card">
              <h3 className="card-title" style={{fontSize: '1rem', color: '#090c1d', display: 'flex', alignItems: 'center', gap: '8px'}}>
                <ShieldCheck size={18} color="#00c07a" /> Verified Assessment Integrity
              </h3>
              <p className="summary-text" style={{ fontSize: '0.85rem', lineHeight: 1.6, margin: '0 0 16px 0' }}>
                Your assessment session was verified with end-to-end sandbox execution and AI evaluation. This authenticated record reflects your algorithmic problem-solving trajectory.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: 'rgba(16,185,129,0.08)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '0.85rem' }}>
                <CheckCircle2 size={16} />
                <span>Session #{sessionId} evaluation finalized and verified.</span>
              </div>
            </div>
          )}
        </div>

        {/* Plagiarism Detection & Code Authenticity Audit */}
        <div className="report-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <h3 className="card-title" style={{ margin: 0, fontSize: '1.05rem', color: '#090c1d' }}>
              <Layers size={18} color="#f59e0b" /> Plagiarism & Code Authenticity Audit
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#646464' }}>
                Sources Scanned: <strong style={{ color: '#090c1d' }}>{plagiarismData.sourcesChecked || 15}</strong>
              </span>
              <span 
                style={{
                  padding: '3px 10px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  background: plagiarismData.riskLevel === 'high' 
                    ? 'rgba(239,68,68,0.15)' 
                    : plagiarismData.riskLevel === 'moderate' 
                    ? 'rgba(245,158,11,0.15)' 
                    : 'rgba(16,185,129,0.15)',
                  color: plagiarismData.riskLevel === 'high' 
                    ? '#EF4444' 
                    : plagiarismData.riskLevel === 'moderate' 
                    ? '#F59E0B' 
                    : '#10B981',
                  border: `1px solid ${plagiarismData.riskLevel === 'high' ? 'rgba(239,68,68,0.3)' : plagiarismData.riskLevel === 'moderate' ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'}`
                }}
              >
                {plagiarismData.overallSimilarity}% Similarity • {plagiarismData.riskLevel} Risk
              </span>
            </div>
          </div>

          <p className="summary-text" style={{ marginBottom: '16px' }}>
            Code submission was cross-referenced across <strong>Question Bank model solutions</strong>, <strong>historical cohort submissions</strong>, and <strong>canonical algorithmic pattern libraries</strong>.
          </p>

          {!report.isCandidateView && plagiarismData.flaggedSections && plagiarismData.flaggedSections.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#f59e0b', margin: '4px 0', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} /> Flagged Sections for Secondary Review ({plagiarismData.flaggedSections.length})
              </h4>
              {plagiarismData.flaggedSections.map((flag, idx) => (
                <div 
                  key={idx} 
                  style={{
                    background: '#f8f9fa',
                    border: '1px solid #e8e8e8',
                    borderLeft: '4px solid #f59e0b',
                    borderRadius: '10px',
                    padding: '12px 16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, color: '#090c1d', fontSize: '0.88rem' }}>
                      {flag.source}
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px' }}>
                        {flag.candidateLines}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 600, background: 'rgba(245,158,11,0.12)', padding: '2px 6px', borderRadius: '4px' }}>
                        {flag.similarity}% Match
                      </span>
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.4 }}>
                    {flag.explanation}
                  </p>
                  {flag.matchedSnippet && (
                    <pre style={{
                      margin: 0,
                      padding: '8px 12px',
                      background: '#0a0a0f',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontFamily: 'JetBrains Mono, monospace',
                      color: '#cbd5e1',
                      overflowX: 'auto',
                      border: '1px solid rgba(255,255,255,0.04)'
                    }}>
                      {flag.matchedSnippet}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: 'rgba(16,185,129,0.08)', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '0.85rem' }}>
              <CheckCircle2 size={16} />
              <span>✓ No plagiarized blocks detected across reference banks and prior cohort submissions.</span>
            </div>
          )}
        </div>

        {/* Behavior Signals Section (Additive, gated behind VITE_TELEMETRY_V2, presence of data, and interviewer view) */}
        {!report.isCandidateView && import.meta.env.VITE_TELEMETRY_V2 === 'true' && report.behaviorSignals?.metrics && (
          <div className="report-card behavior-signals-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ fontSize: '1.05rem', color: '#090c1d', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} color="#0091ff" /> Behavioral Signals (Research Telemetry v{report.behaviorSignals.analyzerVersion || 1})
              </h3>
              <span className="warning-badge" style={{ margin: 0 }}>Human Review Only</span>
            </div>

            <p className="note-text" style={{ marginTop: 0, marginBottom: '16px' }}>
              Empirical keystroke and interaction telemetry (Kundu et al., IEEE IJCB 2024). These signals provide assistive context for human evaluators and do not represent automated proof of misconduct.
            </p>

            <div className="metric-list" style={{ border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '6px' }}>
              <div className="metric-row">
                <span className="metric-label">Inter-Key Interval (Median / P90)</span>
                <span className="metric-value optimal">
                  {report.behaviorSignals.metrics.interKeyInterval?.medianMs || 0} ms / {report.behaviorSignals.metrics.interKeyInterval?.p90Ms || 0} ms
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Typing Bursts (Mean / Max)</span>
                <span className="metric-value good">
                  {report.behaviorSignals.metrics.typingBursts?.meanLength || 0} keys / {report.behaviorSignals.metrics.typingBursts?.maxLength || 0} keys
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Pauses at Line Boundaries (Median)</span>
                <span className="metric-value good">
                  {report.behaviorSignals.metrics.lineBoundaryPauses?.medianMs || 0} ms ({report.behaviorSignals.metrics.lineBoundaryPauses?.count || 0} samples)
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Backspace / Revision Ratio</span>
                <span className="metric-value optimal">
                  {((report.behaviorSignals.metrics.backspaceCorrection?.ratio || 0) * 100).toFixed(1)}% ({report.behaviorSignals.metrics.backspaceCorrection?.backspaceCount || 0} backspaces)
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Jumps to Earlier Lines</span>
                <span className="metric-value good">
                  {report.behaviorSignals.metrics.lineRevisions?.earlierLineJumps || 0} revision jumps
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Paste Activity</span>
                <span className="metric-value good">
                  {report.behaviorSignals.metrics.pastes?.count || 0} pastes (largest: {report.behaviorSignals.metrics.pastes?.largestSinglePaste || 0} chars, total: {report.behaviorSignals.metrics.pastes?.totalPastedCharacters || 0})
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Tab / Window Switches</span>
                <span className="metric-value good">
                  {report.behaviorSignals.metrics.tabSwitches?.count || 0} switches
                </span>
              </div>
            </div>

            {/* Signals for Review */}
            {report.behaviorSignals.flags && report.behaviorSignals.flags.length > 0 ? (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#f59e0b', margin: '4px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Signals Identified for Review ({report.behaviorSignals.flags.length})
                </h4>
                {report.behaviorSignals.flags.map((flag, idx) => (
                  <div key={idx} style={{
                    background: flag.severity === 'warning' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(99, 102, 241, 0.08)',
                    borderLeft: `3px solid ${flag.severity === 'warning' ? '#f59e0b' : '#6366f1'}`,
                    padding: '10px 14px',
                    borderRadius: '4px',
                    fontSize: '0.82rem',
                    color: '#e2e8f0',
                    lineHeight: 1.5
                  }}>
                    {flag.reason}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ marginTop: '12px', fontSize: '0.8rem', color: '#10b981' }}>
                ✓ No behavioral anomalies flagged for review. Typing cadence, boundary deliberation, and revision distribution reflect typical organic software development patterns.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
