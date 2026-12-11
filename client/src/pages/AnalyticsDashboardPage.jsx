import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await apiClient.get('/reports/analytics');
        setData(res.data || res);
      } catch (err) {
        toast.error('Failed to load analytics');
      }
    };
    fetchAnalytics();
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-signal-white text-slate-text p-8 flex items-center justify-center font-mono text-sm">
        Loading analytics...
      </div>
    );
  }

  const chartData = [{ name: 'Average Score', value: data.averageScore }];

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8 space-y-8">
        <div>
          <span className="mono-meta-label block">Performance Overview</span>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">
            Analytics Dashboard
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">Total Sessions</h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-onyx">{data.totalSessions}</p>
          </div>
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">Average AI Score</h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-signal-blue">{data.averageScore}/100</p>
          </div>
          <div className="cu-card-mist">
            <h3 className="mono-meta-label mb-3">Average Duration</h3>
            <p className="font-display text-5xl font-bold tracking-[-0.04em] text-emerald-accent">{data.averageDuration}</p>
          </div>
        </div>

        <div className="cu-card h-96">
          <h3 className="font-display text-lg font-bold text-onyx mb-6">Score Overview</h3>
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
