import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2, Code2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './CreateSession.css';

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const [activeLang, setActiveLang] = useState('Any');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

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
        body: JSON.stringify({ title: title || 'New Session', description })
      });
      
      const data = await response.json();
      if (response.ok) {
        toast.success('Session created successfully!');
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
              <label>Description</label>
              <input type="text" placeholder="Session description" value={description} onChange={(e) => setDescription(e.target.value)} />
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
              <Link2 size={16} /> Generate Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
