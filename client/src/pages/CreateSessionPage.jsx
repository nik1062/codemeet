import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2, Code2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import './CreateSession.css';

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const [activeLang, setActiveLang] = useState('Any');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [syncGcal, setSyncGcal] = useState(false);
  
  const [rubrics, setRubrics] = useState([
    { criteria: 'Algorithm Correctness', weight: 40 },
    { criteria: 'Code Quality (Cleanliness)', weight: 30 },
    { criteria: 'Communication', weight: 30 }
  ]);

  const languages = ['Any', 'Python', 'JavaScript', 'Java', 'C++', 'Go'];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:5000/api/sessions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: title || 'New Session', description, rubrics, candidateEmail })
      });
      
      const data = await response.json();
      if (response.ok) {
        toast.success('Session created successfully!');
        if (candidateEmail) toast.success(`Invite sent to ${candidateEmail}`);
        if (syncGcal) toast.success('Google Calendar event created!');
        navigate(`/room/${data._id}`); // Or dashboard
      } else {
        toast.error(data.message || 'Failed to create session');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
      console.error(err);
    }
  };

  return (
    <div className="create-session-page">
      <div className="create-session-card">
        <div className="create-header">
          <h1>Create New Interview Session</h1>
          <p>Configure the environment and generate an invite link.</p>
        </div>

        <form onSubmit={handleCreate}>
          <div className="create-body">
            <div className="form-group">
              <label>Candidate Name / Title</label>
              <input type="text" placeholder="e.g. Alex Johnson" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Candidate Email (Optional)</label>
              <input type="email" placeholder="alex@example.com" value={candidateEmail} onChange={(e) => setCandidateEmail(e.target.value)} />
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <input type="text" placeholder="Session description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
              <input type="checkbox" id="gcal" checked={syncGcal} onChange={(e) => setSyncGcal(e.target.checked)} style={{ width: 'auto' }} />
              <label htmlFor="gcal" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <Calendar size={16} color="#6366F1" /> Sync to Google Calendar
              </label>
            </div>

            <div className="form-group">
              <label>Custom Grading Rubrics (Weights %)</label>
              {rubrics.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input type="text" value={r.criteria} onChange={(e) => {
                    const newR = [...rubrics];
                    newR[i].criteria = e.target.value;
                    setRubrics(newR);
                  }} style={{ flex: 1, padding: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '4px', color: 'var(--text-primary)' }} />
                  <input type="number" value={r.weight} onChange={(e) => {
                    const newR = [...rubrics];
                    newR[i].weight = parseInt(e.target.value) || 0;
                    setRubrics(newR);
                  }} style={{ width: '80px', padding: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '4px', color: 'var(--text-primary)' }} />
                </div>
              ))}
              <button type="button" onClick={() => setRubrics([...rubrics, {criteria: 'New Criteria', weight: 10}])} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', marginTop: '4px' }}>
                + Add Criteria
              </button>
            </div>

            <div className="form-group">
              <label>Assessment Role / Template</label>
              <select>
                <option>Frontend SDE-2 (React/JS)</option>
                <option>Backend Engineer (Python/Go)</option>
                <option>Data Structures & Algorithms</option>
                <option>Custom (Blank Slate)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Permitted Languages</label>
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
              <Link2 size={16} /> Generate Link & Invite
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
