import React, { useEffect, useState } from 'react';
import { Scale, ShieldAlert, CheckCircle2, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function FairnessPage() {
  const [metrics, setMetrics] = useState(null);
  const [sessionId, setSessionId] = useState('');
  const [reason, setReason] = useState('');

  const loadFairness = async () => {
    try {
      const res = await apiClient.get('/org/default/fairness');
      setMetrics(res.data || res);
    } catch {
      toast.error('Failed to load fairness audit');
    }
  };

  useEffect(() => {
    loadFairness();
  }, []);

  const handleOverride = async (e) => {
    e.preventDefault();
    if (!sessionId.trim() || !reason.trim()) return;
    try {
      await apiClient.post('/org/default/fairness/override', {
        sessionId: sessionId.trim(),
        reason: reason.trim(),
        decision: 'cleared_false_positive'
      });
      toast.success('Human-review false-positive override logged');
      setSessionId('');
      setReason('');
      loadFairness();
    } catch (err) {
      toast.error(err.message || 'Failed to record override');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8 space-y-6">
        <div>
          <span className="mono-meta-label block">EU AI Act &amp; Algorithmic Fairness Governance</span>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1 flex items-center gap-2.5">
            <Scale size={30} className="text-brand-violet" /> Fairness &amp; False-Positive Audit
          </h1>
          <p className="text-slate-text text-sm mt-1">
            Monitors advisory telemetry flag rates and enforces human-in-the-loop overrides for atypical, slow, or neurodivergent typing patterns.
          </p>
        </div>

        {metrics && (
          <>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3 text-sm text-blue-900">
              <Info size={18} className="shrink-0" />
              <span>{metrics.compliancePolicy}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="cu-card-mist p-5">
                <div className="mono-meta-label mb-1">Sessions Audited</div>
                <div className="text-3xl font-extrabold text-onyx">{metrics.totalSessionsAudited}</div>
              </div>
              <div className="cu-card-mist p-5">
                <div className="mono-meta-label mb-1">Advisory Flags Raised</div>
                <div className="text-3xl font-extrabold text-amber-600">{metrics.advisoryFlagsRaised}</div>
              </div>
              <div className="cu-card-mist p-5">
                <div className="mono-meta-label mb-1">Cleared False Positives</div>
                <div className="text-3xl font-extrabold text-emerald-600">{metrics.humanClearedOverrides}</div>
              </div>
              <div className="cu-card-mist p-5">
                <div className="mono-meta-label mb-1">Effective Flag Rate</div>
                <div className="text-3xl font-extrabold text-brand-violet">{metrics.effectiveFlagRatePct}%</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleOverride} className="cu-card-mist p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-onyx flex items-center gap-2 m-0">
                  <ShieldAlert size={18} className="text-brand-violet" /> Log Human-Review Override
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Session ID (e.g. demo or session ID)"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  className="w-full bg-white border border-cloud rounded-input px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Reason (e.g. Candidate uses screen-reader / atypical cadence; live probe verified understanding)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-white border border-cloud rounded-input px-3 py-2 text-sm"
                />
                <button type="submit" className="btn-primary">
                  Clear Flag (Human Override)
                </button>
              </form>

              <div className="cu-card-mist p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-onyx m-0">Recent Override Audit Trail</h2>
                {metrics.overrides.length === 0 ? (
                  <p className="text-sm text-slate-text">No human overrides logged yet.</p>
                ) : (
                  metrics.overrides.map((o) => (
                    <div key={o.id} className="bg-white border border-bone rounded-lg p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-onyx mb-1">
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 size={13} /> Session #{o.sessionId}
                        </span>
                        <span className="font-mono text-slate-text">{o.reviewer}</span>
                      </div>
                      <p className="text-slate-text m-0">{o.reason}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
