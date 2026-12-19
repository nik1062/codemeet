import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, Plus, Video, FileText, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/sessions')
      .then((res) => {
        const list = res.data || res;
        setSessions(Array.isArray(list) ? list : []);
      })
      .catch(() => toast.error('Failed to load sessions'))
      .finally(() => setLoading(false));
  }, []);

  const handleSendReminder = async (sessionId) => {
    try {
      await apiClient.post(`/sessions/${sessionId}/remind`);
      toast.success('Pre-interview reminder dispatched');
    } catch (err) {
      toast.error(err.message || 'Failed to send reminder');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="mono-meta-label block">Schedule &amp; Calendar</span>
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">
              Interview Sessions
            </h1>
            <p className="text-slate-text text-sm mt-1">
              Manage upcoming technical vivas, calendar invites, and completed DVR playbacks.
            </p>
          </div>
          <Link to="/sessions/create" className="btn-primary">
            <Plus size={16} /> Schedule Session
          </Link>
        </div>

        {loading ? (
          <div className="cu-card-mist text-center py-12 text-slate-text font-mono text-sm">
            Loading scheduled sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div className="cu-card-mist text-center py-12">
            <p className="text-slate-text mb-4">No sessions scheduled yet.</p>
            <Link to="/sessions/create" className="btn-primary">Create Your First Session</Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {sessions.map((s) => (
              <div key={s._id} className="cu-card-mist flex items-center justify-between flex-wrap gap-4 py-5 px-6">
                <div>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <h3 className="font-display text-lg font-bold text-onyx m-0">{s.title}</h3>
                    <span className={`status-pill ${s.status === 'completed' ? 'status-pill-done' : 'status-pill-progress'}`}>
                      {s.status || 'active'}
                    </span>
                    <span className="status-pill status-pill-neutral">{s.mode || 'Collaboration'}</span>
                  </div>
                  <div className="text-xs text-slate-text flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar size={13} color="#0091ff" />
                      {new Date(s.scheduledAt || s.createdAt).toLocaleString()}
                    </span>
                    {s.candidateEmail && <span>Candidate: <strong>{s.candidateEmail}</strong></span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {s.gcalLink && (
                    <a href={s.gcalLink} target="_blank" rel="noreferrer" className="btn-ghost text-xs py-1.5 px-3">
                      <Calendar size={13} /> Google Cal
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSendReminder(s._id)}
                    className="btn-ghost text-xs py-1.5 px-3"
                  >
                    <Mail size={13} /> Remind
                  </button>
                  <Link to={`/playback/${s._id}`} className="btn-ghost text-xs py-1.5 px-3">
                    <Play size={13} /> DVR
                  </Link>
                  <Link
                    to={s.mode === 'Interview' ? `/interviewer/probe-timeline/${s._id}` : `/practice/cognitive-timeline/${s._id}`}
                    className="btn-ghost text-xs py-1.5 px-3"
                  >
                    {s.mode === 'Interview' ? 'Probes' : 'Cognitive Cost'}
                  </Link>
                  <Link to={`/room/${s._id}/report`} className="btn-ghost text-xs py-1.5 px-3">
                    <FileText size={13} /> Report
                  </Link>
                  <Link to={`/room/${s._id}`} className="btn-primary text-xs py-1.5 px-4">
                    <Video size={13} /> Join Room
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
