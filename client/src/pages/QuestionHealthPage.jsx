import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, ArrowLeft, Archive, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function QuestionHealthPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/questions/health');
      const list = res.data || res;
      setItems(Array.isArray(list) ? list : []);
    } catch {
      toast.error('Failed to load question health metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const handleToggleRetire = async (item) => {
    try {
      await apiClient.patch(`/questions/${item._id}/retire`, { isRetired: !item.isRetired });
      toast.success(item.isRetired ? `Restored "${item.title}"` : `Retired "${item.title}"`);
      loadHealth();
    } catch {
      toast.error('Could not update question status (requires persisted DB question ID)');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <Link to="/questions" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-violet mb-2">
              <ArrowLeft size={14} /> Back to Question Bank
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-onyx flex items-center gap-2.5">
              <HeartPulse size={28} className="text-brand-violet" /> Question Health & Retirement Pipeline
            </h1>
            <p className="text-slate-text text-sm mt-1">
              Composite health score factoring question age, test-case coverage, and difficulty balance.
            </p>
          </div>
          <Link to="/analytics" className="btn-secondary">
            View DP Cohort Analytics
          </Link>
        </div>

        {loading ? (
          <div className="cu-card-mist p-10 text-center text-slate-text">Analyzing question bank health...</div>
        ) : (
          <div className="grid gap-3">
            {items.map((item) => (
              <div key={item._id} className="cu-card-mist p-5 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-display text-lg font-bold text-onyx">{item.title}</h2>
                    <span className={`status-pill ${item.status === 'healthy' ? 'status-pill-done' : item.status === 'retired' ? 'status-pill-neutral' : 'status-pill-progress'}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-slate-text font-mono">
                    {item.difficulty} · {item.category} · {item.testCaseCount} test cases · {item.ageDays}d old
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-slate-text font-semibold uppercase">Health Score</div>
                    <div className="text-2xl font-extrabold text-onyx">{item.healthScore}/100</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleRetire(item)}
                    className={item.isRetired ? 'btn-secondary' : 'btn-primary'}
                  >
                    {item.isRetired ? <><RotateCcw size={14} /> Restore</> : <><Archive size={14} /> Retire</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
