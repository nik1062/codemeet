import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2, Calendar, Target, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './CreateSession.css';

const RUBRIC_PRESETS = {
  'Data Structures & Algorithms': [
    { criteria: 'Algorithm Correctness & Completeness', weight: 40 },
    { criteria: 'Algorithmic Efficiency & Big-O', weight: 30 },
    { criteria: 'Code Cleanliness & Edge Handling', weight: 30 }
  ],
  'Frontend SDE-2 (React/JS)': [
    { criteria: 'Component Architecture & State', weight: 35 },
    { criteria: 'Code Quality & Modern JS/TS Idioms', weight: 35 },
    { criteria: 'UI Responsiveness & Accessibility', weight: 30 }
  ],
  'Backend Engineer (Python/Go/Node)': [
    { criteria: 'API Design & Modular Architecture', weight: 35 },
    { criteria: 'Concurrency & Resource Efficiency', weight: 35 },
    { criteria: 'Error Handling & Edge Boundaries', weight: 30 }
  ],
  'Custom (Blank Slate)': [
    { criteria: 'Core Technical Proficiency', weight: 50 },
    { criteria: 'Communication & Problem Breakdown', weight: 50 }
  ]
};

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const [activeLang, setActiveLang] = useState('Python');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [syncGcal, setSyncGcal] = useState(false);
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();
  const isCandidateUser = currentUser?.role === 'candidate';
  const [selectedTemplate, setSelectedTemplate] = useState('Data Structures & Algorithms');
  const [sessionMode, setSessionMode] = useState(isCandidateUser ? 'Practice' : 'Interview');
  const [selectedQuestion, setSelectedQuestion] = useState('');
  const [questions, setQuestions] = useState([]);
  
  const [rubrics, setRubrics] = useState(RUBRIC_PRESETS['Data Structures & Algorithms']);

  const languages = ['Python', 'JavaScript', 'Java', 'C++', 'Go'];

  // Load question bank questions for quick selection
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const res = await fetch(`${apiBase}/questions`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setQuestions(data);
        }
      } catch (err) {
        console.warn('Questions fetch fallback:', err.message);
      }
    };
    fetchQuestions();
  }, []);

  const handleTemplateChange = (template) => {
    setSelectedTemplate(template);
    if (RUBRIC_PRESETS[template]) {
      setRubrics([...RUBRIC_PRESETS[template]]);
    }
  };

  const handleRubricChange = (index, field, value) => {
    const updated = [...rubrics];
    updated[index][field] = field === 'weight' ? (parseInt(value, 10) || 0) : value;
    setRubrics(updated);
  };

  const addRubricCriteria = () => {
    setRubrics([...rubrics, { criteria: 'New Evaluation Dimension', weight: 10 }]);
  };

  const removeRubricCriteria = (index) => {
    if (rubrics.length <= 1) {
      toast.error('At least one rubric criterion is required.');
      return;
    }
    setRubrics(rubrics.filter((_, i) => i !== index));
  };

  const totalWeight = rubrics.reduce((sum, r) => sum + (Number(r.weight) || 0), 0);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (totalWeight !== 100) {
      toast.error(`Rubric weights currently total ${totalWeight}%. Please adjust them to equal 100%.`);
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiBase}/sessions`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          title: title || 'New Technical Interview', 
          description: description || `Interview round on ${selectedTemplate}`, 
          rubrics, 
          candidateEmail,
          language: activeLang.toLowerCase(),
          mode: sessionMode,
          syncGcal,
          question: selectedQuestion || undefined
        })
      });
      
      const resData = await response.json();
      const sessionObj = resData.data || resData;

      if (response.ok) {
        toast.success('Session created with custom rubrics!');
        if (candidateEmail) toast.success(`Invite dispatched to ${candidateEmail}`);
        if (syncGcal && sessionObj.gcalLink) {
          toast.success('Google Calendar event generated!', { icon: '📅' });
        }
        navigate(`/room/${sessionObj._id || sessionObj.id}`);
      } else {
        toast.error(resData.error || resData.message || 'Failed to create session');
      }
    } catch (err) {
      toast.error('An error occurred. Please verify backend connectivity.');
      console.error(err);
    }
  };

  return (
    <div className="create-session-page">
      <div className="create-session-card">
        <div className="create-header">
          <h1>Create New Interview Session</h1>
          <p>Configure the assessment sandbox, custom rubrics, and automated invitations.</p>
        </div>

        <form onSubmit={handleCreate}>
          <div className="create-body">
            <div className="form-group">
              <label>Candidate Name / Assessment Title</label>
              <input 
                type="text" 
                placeholder="e.g. Alex Johnson — Senior Algorithm Round" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
              />
            </div>

            <div className="form-group">
              <label>Candidate Email (Optional automated invite)</label>
              <input 
                type="email" 
                placeholder="alex.johnson@example.com" 
                value={candidateEmail} 
                onChange={(e) => setCandidateEmail(e.target.value)} 
              />
            </div>
            
            <div className="form-group">
              <label>Session Description & Objectives</label>
              <input 
                type="text" 
                placeholder="Focus on complexity optimization, graph search, and modular code." 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
              />
            </div>

            <div className="form-group">
              <label>Assessment Role & Rubric Preset</label>
              <select 
                value={selectedTemplate} 
                onChange={(e) => handleTemplateChange(e.target.value)}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '6px', color: 'var(--text-primary)' }}
              >
                {Object.keys(RUBRIC_PRESETS).map(preset => (
                  <option key={preset} value={preset}>{preset}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Room Mode</label>
              <div style={{ display: 'grid', gridTemplateColumns: isCandidateUser ? '1fr' : '1fr 1fr', gap: '10px' }}>
                {!isCandidateUser && (
                  <button
                    type="button"
                    onClick={() => setSessionMode('Interview')}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: sessionMode === 'Interview' ? '2px solid #0246a7' : '1px solid var(--border-medium)',
                      background: sessionMode === 'Interview' ? '#f0f5ff' : 'var(--bg-surface)',
                      color: '#090c1d',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    Strict Interview Mode
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSessionMode('Practice')}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: sessionMode === 'Practice' ? '2px solid #059669' : '1px solid var(--border-medium)',
                    background: sessionMode === 'Practice' ? '#ecfdf5' : 'var(--bg-surface)',
                    color: '#090c1d',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  Practice & Visual Guide {isCandidateUser ? '(Candidate Self-Practice)' : ''}
                </button>
              </div>
            </div>

            {/* Optional Question Bank Attachment */}
            {questions.length > 0 && (
              <div className="form-group">
                <label>Attach Question Bank Challenge (Optional)</label>
                <select 
                  value={selectedQuestion} 
                  onChange={(e) => setSelectedQuestion(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '6px', color: 'var(--text-primary)' }}
                >
                  <option value="">Default: Two Sum Algorithm Optimization</option>
                  {questions.map(q => (
                    <option key={q._id || q.id} value={q._id || q.id}>
                      {q.title} ({q.difficulty})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Google Calendar Sync */}
            <div className="form-group" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--color-mist)', borderRadius: '12px', border: '1px solid var(--color-bone)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={18} color="#6647f0" />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#090c1d' }}>Google Calendar Integration</div>
                  <div style={{ fontSize: '12.5px', color: '#646464' }}>Generates synchronized calendar event with room join link</div>
                </div>
              </div>
              <input 
                type="checkbox" 
                id="gcal" 
                checked={syncGcal} 
                onChange={(e) => setSyncGcal(e.target.checked)} 
                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#202020' }} 
              />
            </div>

            {/* Custom Grading Rubric Editor */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Target size={15} color="#10b981" /> Custom Grading Rubrics
                </label>
                <span 
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: totalWeight === 100 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                    color: totalWeight === 100 ? '#10B981' : '#F59E0B',
                    border: `1px solid ${totalWeight === 100 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`
                  }}
                >
                  Total: {totalWeight}% {totalWeight === 100 ? '✓' : '(Must equal 100%)'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {rubrics.map((r, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      value={r.criteria} 
                      onChange={(e) => handleRubricChange(i, 'criteria', e.target.value)} 
                      placeholder="Criterion Name"
                      style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem' }} 
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input 
                        type="number" 
                        min="1" 
                        max="100" 
                        value={r.weight} 
                        onChange={(e) => handleRubricChange(i, 'weight', e.target.value)} 
                        style={{ width: '68px', padding: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', textAlign: 'center' }} 
                      />
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>%</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeRubricCriteria(i)}
                      style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px' }}
                      title="Remove Criterion"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button 
                type="button" 
                onClick={addRubricCriteria} 
                className="btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '0.8rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', width: 'fit-content' }}
              >
                <Plus size={14} /> Add Criterion
              </button>
            </div>

            <div className="form-group">
              <label>Designated Primary Language</label>
              <div className="language-grid">
                {languages.map(lang => (
                  <div 
                    key={lang}
                    className={`lang-chip ${activeLang === lang ? 'active' : ''}`}
                    onClick={() => setActiveLang(lang)}
                  >
                    {lang}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="create-footer">
            <button type="button" className="btn-cancel" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
            <button type="submit" className="btn-create">
              <Link2 size={16} /> Launch Session & Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
