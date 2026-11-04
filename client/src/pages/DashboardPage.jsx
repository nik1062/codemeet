import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSessions, deleteSession } from '../api/sessions';
import './Dashboard.css';

export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role') || 'candidate';
  const [sessions, setSessions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    try {
      setIsDeleting(true);
      await deleteSession(sessionToDelete._id);
      setSessions(prev => prev.filter(s => s._id !== sessionToDelete._id));
      toast.success('Session archived and soft-deleted successfully');
      setSessionToDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete session');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleTheme = () => {
    document.documentElement.classList.toggle('light');
    const isLight = document.documentElement.classList.contains('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  };

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const data = await getSessions();
        setSessions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load sessions:', err.message);
      }
    };
    fetchSessions();
  }, []);

  const renderNav = () => (
    <nav className="dashboard-nav">
      <div className="nav-left">
        <Link to="/dashboard" className="nav-brand">CodeMeet AI</Link>
        <div className="nav-tabs">
          <Link to="/dashboard" className="nav-tab active">Dashboard</Link>
          <Link to="/sessions/create" className="nav-tab">New Session</Link>
          <Link to="/questions" className="nav-tab">Question Bank</Link>
          <Link to="/analytics" className="nav-tab">Analytics</Link>
          <Link to="/org" className="nav-tab">Team & Org</Link>
          <Link to="/profile/me" className="nav-tab">Profile</Link>
        </div>
      </div>
      <div className="nav-right">
        <button onClick={toggleTheme} className="btn-secondary" style={{ marginRight: '16px', padding: '6px 12px' }}>
          Toggle Theme
        </button>
        <span className="role-badge">
          Role: {roleParam.charAt(0).toUpperCase() + roleParam.slice(1)}
        </span>
        <Link to="/notifications" className="btn-secondary" style={{ padding: '6px 12px', marginRight: '16px' }}>
          🔔
        </Link>
        <Link to="/settings" className="user-avatar" style={{ textDecoration: 'none' }}>
          {roleParam === 'candidate' ? 'AJ' : roleParam === 'interviewer' ? 'IP' : 'AD'}
        </Link>
      </div>
    </nav>
  );

  const renderCandidateView = () => (
    <>
      <div className="dash-header">
        <div>
          <h1>Welcome back, Alex</h1>
          <p>Prepare for live coding interviews, run sandboxed tests, and review AI-driven gap analysis reports.</p>
        </div>
        <Link to="/room/demo" className="btn-primary">
          Open Live Studio Sandbox
        </Link>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-title">Solved Problems</div>
          <div className="metric-value">42</div>
          <div className="metric-sub" style={{ color: '#10B981' }}>+12 this week</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Upcoming Interviews</div>
          <div className="metric-value">2</div>
          <div className="metric-sub">Next: Tomorrow 10:00 AM</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Avg Skill Score</div>
          <div className="metric-value">84%</div>
          <div className="metric-sub" style={{ color: '#10B981' }}>Proficient</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>Upcoming Technical Interviews</h2>
            <Link to="/sessions" className="panel-action">View All</Link>
          </div>
          <div className="list-items">
            <div className="list-item">
              <div className="item-info">
                <h3>Senior Frontend SDE-2 Assessment</h3>
                <div className="item-meta">
                  <span>Tomorrow, 10:00 AM</span>
                  <span>•</span>
                  <span>Python, React</span>
                </div>
              </div>
              <div className="item-actions">
                <Link to="/room/demo/lobby" className="btn-primary">Enter Lobby</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Recommended Practice</h2>
          </div>
          <div className="list-items">
            <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
              <h3 style={{ fontSize: '0.9rem' }}>Binary Search Trees</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Based on your recent mock interview</span>
              <button className="btn-secondary" style={{ marginTop: '8px', width: '100%' }}>Practice Now</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderInterviewerView = () => (
    <>
      <div className="dash-header">
        <div>
          <h1>Interviewer Assessment Portal</h1>
          <p>Conduct real-time technical evaluations, monitor anti-cheat biometric signals, and generate executive AI reports.</p>
        </div>
        <Link to="/sessions/create" className="btn-primary">
          Create New Session
        </Link>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-title">Scheduled Today</div>
          <div className="metric-value">3</div>
          <div className="metric-sub" style={{ color: '#10B981' }}>Next session in 45 mins</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Completed Evaluations</div>
          <div className="metric-value">18</div>
          <div className="metric-sub">Active this month</div>
        </div>
        <div className="metric-card" style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div className="metric-title">Anti-Cheat Flags</div>
          <div className="metric-value" style={{ color: '#F59E0B' }}>2</div>
          <div className="metric-sub" style={{ color: '#F59E0B' }}>Assistive Telemetry</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <h2>Pending & Scheduled Interviews</h2>
              <Link to="/sessions" className="panel-action">View Calendar</Link>
            </div>
            <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
              <input type="text" placeholder="Search by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: '8px', borderRadius: '4px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', color: 'var(--text-primary)', flex: 1 }} />
              <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} style={{ padding: '8px', borderRadius: '4px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', color: 'var(--text-primary)' }} />
            </div>
          </div>
          <div className="list-items">
            {sessions
              .filter(session => !searchTerm || session.title?.toLowerCase().includes(searchTerm.toLowerCase()))
              .filter(session => !filterDate || new Date(session.createdAt).toLocaleDateString() === new Date(filterDate).toLocaleDateString())
              .map(session => (
              <div className="list-item" key={session._id}>
                <div className="item-info">
                  <h3>{session.title}</h3>
                  <div className="item-meta">
                    <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{session.description || 'No description'}</span>
                  </div>
                </div>
                <div className="item-actions">
                  <button className="btn-secondary" onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/room/${session._id}`);
                    toast.success('Link copied to clipboard!');
                  }}>Copy Link</button>
                  <Link to={`/room/${session._id}`} className="btn-primary">Start Now</Link>
                  <button 
                    className="btn-secondary" 
                    style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    onClick={() => setSessionToDelete(session)}
                    title="Soft-delete session data"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {sessions.length === 0 && <div className="list-item"><p>No sessions found.</p></div>}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Recent Evaluation Reports</h2>
          </div>
          <div className="list-items">
            <div className="list-item" style={{ padding: '12px' }}>
              <div className="item-info">
                <h3 style={{ fontSize: '0.9rem' }}>Algorithm Optimization</h3>
                <div className="item-meta">Completed Aug 5</div>
              </div>
              <Link to="/room/demo/report" className="panel-action">View Report</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderAdminView = () => (
    <>
      <div className="dash-header">
        <div>
          <h1>Institutional Analytics</h1>
          <p>Monitor cohort placement readiness, active sessions, and organizational anti-cheat metrics.</p>
        </div>
        <Link to="/admin/analytics" className="btn-primary">
          Export Full Report
        </Link>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-title">Total Sessions Conducted</div>
          <div className="metric-value">1,245</div>
          <div className="metric-sub">+15% vs last month</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Active Live Sessions</div>
          <div className="metric-value" style={{ color: '#10B981' }}>12</div>
          <div className="metric-sub">Currently ongoing</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Aggregate Pass Rate</div>
          <div className="metric-value">68%</div>
          <div className="metric-sub">Across all roles</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel" style={{ gridColumn: '1 / -1' }}>
          <div className="panel-header">
            <h2>Active Live Sessions Monitor</h2>
          </div>
          <div className="list-items">
            <div className="list-item">
              <div className="item-info">
                <h3>System Design - Batch A</h3>
                <div className="item-meta">
                  <span style={{ color: '#10B981' }}>● Live (00:45:12)</span>
                  <span>Interviewer: Sarah M.</span>
                  <span>Candidate: David K.</span>
                </div>
              </div>
              <div className="item-actions">
                <Link to="/room/demo" className="btn-secondary">Join as Observer</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="dashboard-page">
      {renderNav()}
      <main className="dashboard-main">
        {roleParam === 'interviewer' && renderInterviewerView()}
        {roleParam === 'admin' && renderAdminView()}
        {roleParam === 'candidate' && renderCandidateView()}
      </main>

      {/* Soft-Delete Session Confirmation Modal */}
      {sessionToDelete && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '16px'
          }}
          onClick={() => setSessionToDelete(null)}
        >
          <div 
            style={{
              background: '#0f1015',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', color: '#f87171' }}>
              Confirm Session Data Soft-Delete
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '14px' }}>
              Are you sure you want to delete session <strong>"{sessionToDelete.title}"</strong>?
            </p>
            <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', padding: '10px 12px', marginBottom: '18px', fontSize: '0.75rem', color: '#fca5a5' }}>
              🛡️ <strong>Safety Policy Notice:</strong> This operation performs a recoverable soft-delete. The session will be archived and hidden from your active dashboard.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                className="btn-secondary"
                onClick={() => setSessionToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                className="btn-primary"
                style={{ background: '#ef4444', borderColor: '#dc2626' }}
                onClick={confirmDeleteSession}
                disabled={isDeleting}
              >
                {isDeleting ? 'Archiving...' : 'Yes, Soft-Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
