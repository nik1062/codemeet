import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

const DEFAULT_SKILLS = [
  { subject: 'Algorithms', A: 115, fullMark: 150 },
  { subject: 'Data Structures', A: 105, fullMark: 150 },
  { subject: 'System Design', A: 95, fullMark: 150 },
  { subject: 'Communication', A: 110, fullMark: 150 },
  { subject: 'Problem Solving', A: 100, fullMark: 150 },
  { subject: 'Testing', A: 90, fullMark: 150 },
];

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!username) return;
    apiClient
      .get(`/users/profile/${encodeURIComponent(username)}`)
      .then((res) => setProfile(res.data || res))
      .catch(() => setProfile(null));
  }, [username]);

  const displayName = profile?.username || username || 'Developer';
  const totalPoints = profile?.totalPoints ?? 0;
  const sessions = profile?.sessions || [];
  const skills = profile?.skills || DEFAULT_SKILLS;

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="cu-card-mist">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-pill bg-brand-violet text-signal-white flex items-center justify-center font-display text-2xl font-extrabold">
                {displayName[0].toUpperCase()}
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-onyx m-0">
                  {displayName}
                </h1>
                <p className="text-slate-text text-sm mt-1">
                  Total Score: <strong>{totalPoints.toLocaleString()} pts</strong> • Avg: {profile?.averageScore ?? 85}/100
                </p>
              </div>
            </div>

            <h3 className="font-display text-base font-bold text-onyx mb-3">Past Sessions</h3>
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-text">No recorded sessions yet.</p>
            ) : (
              <ul className="list-none p-0 m-0 divide-y divide-bone">
                {sessions.map((s) => (
                  <li key={s._id} className="py-3.5 flex justify-between items-center gap-3">
                    <Link to={`/room/${s._id}/report`} className="font-medium text-ink-black hover:text-signal-blue no-underline">
                      {s.title}
                    </Link>
                    <span className={`status-pill ${s.status === 'completed' ? 'status-pill-done' : 'status-pill-neutral'}`}>
                      {s.status || 'completed'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="cu-card flex flex-col items-center">
            <h3 className="font-display text-base font-bold text-onyx mb-4">Skills Overview</h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skills}>
                  <PolarGrid stroke="#e8e8e8" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#646464', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                  <Radar name="Skills" dataKey="A" stroke="#6647f0" fill="#6647f0" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
