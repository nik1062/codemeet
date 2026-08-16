import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/reports/analytics', {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
        });
        const d = await res.json();
        if (res.ok) setData(d);
      } catch (err) {
        toast.error('Failed to load analytics');
      }
    };
    fetchAnalytics();
  }, []);

  if (!data) return <div className="min-h-screen bg-neutral-900 text-white p-8 flex items-center justify-center">Loading...</div>;

  const chartData = [
    { name: 'Average Score', value: data.averageScore }
  ];

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-neutral-800 p-6 rounded-xl border border-neutral-700">
            <h3 className="text-neutral-400 font-medium mb-2">Total Sessions</h3>
            <p className="text-4xl font-bold text-white">{data.totalSessions}</p>
          </div>
          <div className="bg-neutral-800 p-6 rounded-xl border border-neutral-700">
            <h3 className="text-neutral-400 font-medium mb-2">Average AI Score</h3>
            <p className="text-4xl font-bold text-blue-400">{data.averageScore}/100</p>
          </div>
          <div className="bg-neutral-800 p-6 rounded-xl border border-neutral-700">
            <h3 className="text-neutral-400 font-medium mb-2">Average Duration</h3>
            <p className="text-4xl font-bold text-green-400">{data.averageDuration}</p>
          </div>
        </div>

        <div className="bg-neutral-800 p-6 rounded-xl border border-neutral-700 h-96">
          <h3 className="text-lg font-semibold mb-6">Score Overview</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
              <XAxis dataKey="name" stroke="#a3a3a3" />
              <YAxis domain={[0, 100]} stroke="#a3a3a3" />
              <Tooltip cursor={{ fill: '#262626' }} contentStyle={{ backgroundColor: '#171717', border: 'none', borderRadius: '8px' }} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
