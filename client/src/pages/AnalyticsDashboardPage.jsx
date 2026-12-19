import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldCheck, Lock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState(null);
  const [dpEnabled, setDpEnabled] = useState(false);
  const [epsilon, setEpsilon] = useState(1.0);
  const [dpData, setDpData] = useState(null);
  const [dpLoading, setDpLoading] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await apiClient.get('/reports/analytics');
        setData(res.data || res);
      } catch {
        toast.error('Failed to load analytics');
      }
    };
    fetchAnalytics();
  }, []);

  const fetchDPAnalytics = async (epsVal = epsilon) => {
    setDpLoading(true);
    try {
      const res = await apiClient.get(`/org/default/analytics/dp?epsilon=${epsVal}`);
      setDpData(res.data || res);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Privacy budget exhausted or DP query failed');
    } finally {
      setDpLoading(false);
    }
  };

  const handleToggleDP = () => {
    const next = !dpEnabled;
    setDpEnabled(next);
    if (next && !dpData) {
      fetchDPAnalytics(epsilon);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-signal-white text-slate-text p-8 flex items-center justify-center font-mono text-sm">
        Loading analytics...
      </div>
    );
  }

  const displayedScore = dpEnabled && dpData ? dpData.metrics?.meanScore : data.averageScore;
  const chartData = dpEnabled && dpData
    ? [
        { name: 'DP Mean Score', value: dpData.metrics?.meanScore || 0 },
        { name: 'Low Risk', value: dpData.metrics?.integrityHistogram?.low || 0 },
        { name: 'Moderate Risk', value: dpData.metrics?.integrityHistogram?.moderate || 0 },
        { name: 'High Risk', value: dpData.metrics?.integrityHistogram?.high || 0 }
      ]
    : [{ name: 'Average Score', value: data.averageScore }];

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <span className="mono-meta-label block">Performance Overview</span>
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">
              Analytics Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link to="/org/fairness" className="btn-secondary">Fairness Audit</Link>
            <Link to="/interviewer/calibration" className="btn-secondary">Panel Calibration</Link>
            <button
              type="button"
              onClick={handleToggleDP}
              className={dpEnabled ? 'btn-primary' : 'btn-secondary'}
            >
              <ShieldCheck size={16} />
              {dpEnabled ? 'ε-DP Mode Active (Laplace)' : 'Enable ε-Differential Privacy'}
            </button>
          </div>
        </div>

        {dpEnabled && (
          <div className="cu-card-mist p-5 border border-bone flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-brand-violet" />
                <span className="font-display font-bold text-onyx">
                  Formal ε-Differential Privacy (Laplace Mechanism)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-mono text-slate-text flex items-center gap-2">
                  Privacy Loss ε:
                  <select
                    value={epsilon}
                    onChange={(e) => setEpsilon(Number(e.target.value))}
                    className="bg-white border border-bone rounded-md px-2 py-1 text-ink-black font-semibold"
                  >
                    <option value={0.5}>0.5 (Strictest)</option>
                    <option value={1.0}>1.0 (Balanced)</option>
                    <option value={2.0}>2.0 (High Utility)</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => fetchDPAnalytics(epsilon)}
                  disabled={dpLoading}
                  className="btn-secondary"
                >
                  <RefreshCw size={14} className={dpLoading ? 'animate-spin' : ''} /> Run DP Query
                </button>
              </div>
            </div>
            {dpData && (
              <div className="flex items-center gap-4 flex-wrap text-xs font-mono text-slate-text">
                <span>Cohort Size: <strong>{dpData.cohortSize}</strong></span>
                <span>DP Plagiarism Rate: <strong>{((dpData.metrics?.plagiarismRate || 0) * 100).toFixed(1)}%</strong></span>
                <span>
                  Remaining Org Budget: <strong>{dpData.budget?.remainingEpsilon} / {dpData.budget?.maxEpsilon} ε</strong>
                </span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">Total Sessions</h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-onyx">{data.totalSessions}</p>
          </div>
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">
              {dpEnabled ? 'DP Noisy Mean Score' : 'Average AI Score'}
            </h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-signal-blue">{displayedScore}/100</p>
          </div>
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">Average Duration</h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-emerald-accent">{data.averageDuration}</p>
          </div>
        </div>

        <div className="cu-card h-96">
          <h3 className="font-display text-lg font-bold text-onyx mb-6">
            {dpEnabled ? 'Differentially Private Cohort Distribution' : 'Score Overview'}
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="name" stroke="#646464" />
              <YAxis domain={[0, 100]} stroke="#646464" />
              <Tooltip
                cursor={{ fill: '#f8f9fa' }}
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e8e8e8', borderRadius: '10px', color: '#090c1d' }}
              />
              <Bar dataKey="value" fill="#202020" radius={[8, 8, 0, 0]} barSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
