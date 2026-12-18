import React, { useEffect, useState } from 'react';
import { Send, Plus, Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [targetRoomId, setTargetRoomId] = useState('');

  useEffect(() => {
    apiClient
      .get('/questions')
      .then((res) => {
        const list = res.data || res;
        setQuestions(Array.isArray(list) ? list : []);
      })
      .catch((err) => console.error(err));

    apiClient
      .get('/sessions')
      .then((res) => {
        const list = res.data || res;
        if (Array.isArray(list) && list.length > 0) {
          setSessions(list);
          setTargetRoomId(list[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handlePushQuestion = (q) => {
    if (!targetRoomId) {
      toast.success(`Selected "${q.title}" — create a session first to push live.`);
      return;
    }

    const token = localStorage.getItem('accessToken');
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, { auth: { token } });

    socket.on('connect', () => {
      socket.emit('push-question', { roomId: targetRoomId, question: q });
      toast.success(`Pushed "${q.title}" to live session!`);
      setTimeout(() => socket.disconnect(), 400);
    });

    socket.on('connect_error', () => {
      toast.error('Could not connect to live room socket');
      socket.disconnect();
    });
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-page mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="mono-meta-label block">Assessment Repository</span>
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">Question Bank</h1>
            <p className="text-slate-text text-sm mt-1">Select a problem statement to push directly into an active interview room.</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {sessions.length > 0 && (
              <select
                value={targetRoomId}
                onChange={(e) => setTargetRoomId(e.target.value)}
                aria-label="Target Active Session"
                className="bg-mist border border-bone rounded-pill px-4 py-2 text-sm font-semibold text-ink-black outline-none"
              >
                {sessions.map((s) => (
                  <option key={s._id} value={s._id}>
                    Room: {s.title}
                  </option>
                ))}
              </select>
            )}
            <Link to="/practice/anti-patterns" className="btn-secondary">
              Mistake Drills
            </Link>
            <Link to="/org/question-health" className="btn-secondary">
              Question Health
            </Link>
            <Link to="/questions/create" className="btn-primary">
              <Plus size={16} /> Create Question
            </Link>
          </div>
        </div>

        <div className="grid gap-3">
          {questions.length === 0 ? (
            <div className="cu-card-mist text-center py-12 text-slate-text">
              No questions found in the bank yet.
            </div>
          ) : (
            questions.map((q) => (
              <div key={q.id || q._id} className="cu-card-mist flex justify-between items-center gap-4 flex-wrap py-5 px-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-onyx mb-2">{q.title}</h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={`status-pill ${
                        q.difficulty === 'Hard'
                          ? 'status-pill-violet'
                          : q.difficulty === 'Medium'
                          ? 'status-pill-progress'
                          : 'status-pill-done'
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="status-pill status-pill-neutral">{q.category || 'Algorithms'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    to={`/room/demo?questionId=${q.id || q._id}&mode=Practice`}
                    className="btn-secondary"
                  >
                    <Code2 size={14} /> Solve in Practice IDE
                  </Link>
                  <button onClick={() => handlePushQuestion(q)} className="btn-primary">
                    <Send size={14} /> Push to Room
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
