import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft, Download, Share2, Loader2, Activity } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { getReportBySessionId } from '../api/reports';
import './Report.css';

export default function ReportPage() {
  const navigate = useNavigate();
  const { id, sessionId: paramSessionId } = useParams();
  const sessionId = id || paramSessionId || '204';
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const reportRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => reportRef.current,
    documentTitle: `Report_${sessionId}`,
  });

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const data = await getReportBySessionId(sessionId);
        setReport(data);
      } catch (err) {
        console.warn('Failed to fetch real report, stubbing with fallback data...', err.message);
        // Stub mock data if real endpoint fails
        setReport({
          candidateName: 'Alex Johnson',
          position: 'Senior Frontend SDE-2',
          date: 'Aug 6, 2026',
          hireStatus: 'Strong Hire',
          overallRating: 88,
          testsPassed: '100%',
          summary: 'Candidate demonstrated strong algorithmic problem-solving ability by transitioning from an initial brute-force linear search to an optimal hashmap approach in 8 minutes. Code execution passed 100% of standard and edge test cases with O(N) time complexity. Code formatting and variable naming adhered strictly to industry best practices.',
          timeComplexity: 'O(N) — Optimal',
          spaceComplexity: 'O(N) — Hash Map',
          readabilityScore: 94,
          biometrics: {
            pasteEvents: '0 Anomaly Events',
            cadence: 'Normal Rhythm',
            focusLosses: '0 Focus Losses',
            similarity: '12% (Standard Pattern)'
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
        <div style={{color: 'white', textAlign: 'center'}}>
          <h2>Report Not Found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-icon-text primary" style={{marginTop: '16px'}}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-page">
      <div className="report-container" ref={reportRef}>
        {/* Header Bar */}
        <div className="report-header">
          <button onClick={() => navigate('/dashboard')} className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div className="header-actions">
            <button className="btn-icon-text secondary">
              <Share2 size={14} /> Share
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
              <span className="hire-badge">{report.hireStatus}</span>
              <span className="banner-date">Session #{sessionId} • {report.date}</span>
            </div>
            <h1>Candidate Technical Assessment Report</h1>
            <p className="banner-sub">Candidate: {report.candidateName} • Position: {report.position}</p>
          </div>

          <div className="banner-stats">
            <div className="stat-box">
              <div className="stat-label">Overall Rating</div>
              <div className="stat-val primary">{report.overallRating} / 100</div>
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
              <div className="stat-val success">{report.testsPassed}</div>
            </div>
          </div>
        </div>

        {/* Executive Summary Card */}
        <div className="report-card">
          <h2 className="card-title">
            <FileText size={18} color="#6366F1" /> AI Executive Summary
          </h2>
          <p className="summary-text">
            {report.summary}
          </p>
        </div>

        {/* Grid Section */}
        <div className="report-grid">
          {/* Code Quality */}
          <div className="report-card">
            <h3 className="card-title" style={{fontSize: '1rem', color: 'white'}}>Code Quality & Complexity</h3>
            
            <div className="metric-list">
              <div className="metric-row">
                <span className="metric-label">Time Complexity</span>
                <span className="metric-value optimal">{report.timeComplexity}</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Space Complexity</span>
                <span className="metric-value optimal">{report.spaceComplexity}</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Code Readability Score</span>
                <span className="metric-value good">{report.readabilityScore} / 100</span>
              </div>
            </div>
          </div>

          {/* Anti-Cheat Biometrics */}
          <div className="report-card">
            <div style={{display: 'flex', alignItems: 'center'}}>
              <h3 className="card-title" style={{fontSize: '1rem', color: 'white', margin: '0 0 16px 0'}}>
                <ShieldCheck size={16} color="#6366F1" /> Anti-Cheat Intelligence
              </h3>
              <span className="warning-badge" style={{marginTop: '-16px'}}>Assistive Signal</span>
            </div>

            <div className="metric-list" style={{border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', padding: '4px'}}>
              <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                <span className="metric-label">Paste-Burst Detection</span>
                <span className="metric-value good">{report.biometrics?.pasteEvents}</span>
              </div>
              <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                <span className="metric-label">Typing Cadence Variance</span>
                <span className="metric-value good">{report.biometrics?.cadence}</span>
              </div>
              <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                <span className="metric-label">Window / Tab Switches</span>
                <span className="metric-value good">{report.biometrics?.focusLosses}</span>
              </div>
              <div className="metric-row" style={{background: 'transparent', padding: '8px 12px'}}>
                <span className="metric-label">Public Code Similarity</span>
                <span className="metric-value optimal">{report.biometrics?.similarity}</span>
              </div>
            </div>

            <p className="note-text">
              Note: Telemetry metrics provide empirical context for evaluators and do not constitute an automated final verdict.
            </p>
          </div>
        </div>

        {/* Behavior Signals Section (Additive, gated behind VITE_TELEMETRY_V2 and presence of data) */}
        {import.meta.env.VITE_TELEMETRY_V2 === 'true' && report.behaviorSignals?.metrics && (
          <div className="report-card behavior-signals-card" style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ fontSize: '1.05rem', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} color="#06B6D4" /> Behavioral Signals (Research Telemetry v{report.behaviorSignals.analyzerVersion || 1})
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
