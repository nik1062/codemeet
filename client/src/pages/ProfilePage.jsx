import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

const data = [
  { subject: 'Algorithms', A: 120, fullMark: 150 },
  { subject: 'Data Structures', A: 98, fullMark: 150 },
  { subject: 'System Design', A: 86, fullMark: 150 },
  { subject: 'Communication', A: 99, fullMark: 150 },
  { subject: 'Problem Solving', A: 85, fullMark: 150 },
  { subject: 'Testing', A: 65, fullMark: 150 },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { username } = useParams();

  return (
    <div style={{ padding: '2rem', color: 'white', background: '#0f172a', minHeight: '100vh' }}>
      <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
      
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '300px', background: '#1e293b', padding: '2rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold' }}>
              {username ? username[0].toUpperCase() : 'U'}
            </div>
            <div>
              <h1 style={{ margin: 0 }}>{username}</h1>
              <p style={{ color: '#94a3b8', margin: '4px 0 0 0' }}>Total Score: 4,520 pts</p>
            </div>
          </div>
          
          <h3>Past Sessions</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ padding: '1rem 0', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between' }}>
              <span>Mock Interview - Google</span>
              <span style={{ color: '#10b981' }}>Pass</span>
            </li>
            <li style={{ padding: '1rem 0', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between' }}>
              <span>Two Sum Practice</span>
              <span style={{ color: '#94a3b8' }}>Completed</span>
            </li>
          </ul>
        </div>
        
        <div style={{ flex: 1, minWidth: '300px', background: '#1e293b', padding: '2rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3>Skills Overview</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="Skills" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
