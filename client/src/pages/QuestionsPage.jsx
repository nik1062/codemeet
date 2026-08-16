import React, { useEffect, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/questions')
      .then(res => res.json())
      .then(data => setQuestions(data))
      .catch(err => console.error(err));
  }, []);

  const handlePushQuestion = (q) => {
    toast.success(`Pushed "${q.title}" to live session!`);
  };

  return (
    <div style={{ padding: '2rem', color: 'white', background: '#0f172a', minHeight: '100vh' }}>
      <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
      <h2>Question Bank</h2>
      <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
        {questions.map(q => (
          <div key={q.id} style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>{q.title}</h3>
              <span style={{ fontSize: '0.8rem', color: q.difficulty === 'Hard' ? '#ef4444' : q.difficulty === 'Medium' ? '#f59e0b' : '#10b981', marginRight: '1rem' }}>{q.difficulty}</span>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{q.category}</span>
            </div>
            <button onClick={() => handlePushQuestion(q)} style={{ background: '#6366f1', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Send size={14} /> Push to Room
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
