import React, { useEffect, useState } from 'react';
import { Scale, Lock, CheckCircle2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function CalibrationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scoreDrafts, setScoreDrafts] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});

  const loadCalibrations = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/calibration');
      const list = res.data || res;
      setItems(Array.isArray(list) ? list : []);
    } catch {
      toast.error('Failed to load calibration queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalibrations();
  }, []);

  const handleSubmit = async (sessionId) => {
    const score = Number(scoreDrafts[sessionId]);
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      toast.error('Enter a valid score between 0 and 100');
      return;
    }
    try {
      await apiClient.post(`/calibration/${sessionId}/submit`, {
        score,
        notes: noteDrafts[sessionId] || ''
      });
      toast.success('Blind calibration score recorded');
      loadCalibrations();
    } catch (err) {
      toast.error(err.message || 'Failed to submit score');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8 space-y-6">
        <div>
          <span className="mono-meta-label block">Interviewer Quality &amp; Agreement</span>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1 flex items-center gap-2.5">
            <Scale size={30} className="text-brand-violet" /> Double-Blind Panel Calibration
          </h1>
          <p className="text-slate-text text-sm mt-1">
            Reviewers score independently without seeing peer scores until both submit, eliminating anchoring and severity drift.
          </p>
        </div>

        {loading ? (
          <div className="cu-card-mist p-10 text-center text-slate-text font-mono text-sm">Loading calibration queue...</div>
        ) : (
          <div className="grid gap-5">
            {items.map((item) => (
              <div key={item.sessionId} className="cu-card-mist p-6 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-onyx m-0">{item.title}</h2>
                    <p className="text-xs text-slate-text mt-1">
                      Candidate: <strong>{item.candidateName}</strong> · K=3 AI Consensus Median: <strong>{item.aiConsensusMedian}/100</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`status-pill ${item.agreementStatus === 'Aligned' ? 'status-pill-done' : item.bothSubmitted ? 'status-pill-progress' : 'status-pill-violet'}`}>
                      {item.agreementStatus}
                    </span>
                    {item.bothSubmitted && (
                      <span className="status-pill status-pill-neutral font-mono">
                        Spread: {item.spread} pts · Human Mean: {item.humanMean}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.submissions.map((sub, idx) => (
                    <div key={idx} className="bg-white border border-bone rounded-lg p-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-sm text-onyx flex items-center gap-1.5">
                          {sub.masked ? <Lock size={13} className="text-amber-600" /> : <CheckCircle2 size={13} className="text-emerald-600" />}
                          {sub.reviewerName}
                        </span>
                        <span className="font-mono font-bold text-sm text-brand-violet">
                          {sub.masked ? 'Locked' : `${sub.score}/100`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-text m-0">{sub.notes || 'No notes provided.'}</p>
                    </div>
                  ))}
                </div>

                {!item.bothSubmitted && (
                  <div className="bg-white border border-bone rounded-lg p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Your score (0-100)"
                      value={scoreDrafts[item.sessionId] ?? ''}
                      onChange={(e) => setScoreDrafts({ ...scoreDrafts, [item.sessionId]: e.target.value })}
                      className="border border-cloud rounded-input px-3 py-2 text-sm w-full sm:w-40"
                    />
                    <input
                      type="text"
                      placeholder="Independent rubric rationale..."
                      value={noteDrafts[item.sessionId] ?? ''}
                      onChange={(e) => setNoteDrafts({ ...noteDrafts, [item.sessionId]: e.target.value })}
                      className="border border-cloud rounded-input px-3 py-2 text-sm flex-1"
                    />
                    <button type="button" onClick={() => handleSubmit(item.sessionId)} className="btn-primary">
                      Submit Blind Score
                    </button>
                  </div>
                )}

                {item.bothSubmitted && item.spread > 15 && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <AlertTriangle size={14} /> Panel divergence exceeds 15 points — recommend rubric sync before final hire decision.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
