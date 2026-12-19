import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

export default function OnboardingPage() {
  const [role, setRole] = useState('');
  const navigate = useNavigate();

  const handleComplete = (e) => {
    e.preventDefault();
    if (!role) return;
    try {
      const existing = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...existing, role }));
    } catch {
      // ignore storage error
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-plaster flex items-center justify-center p-6">
      <div className="cu-card w-full max-w-[540px] rounded-card-lg shadow-subtle-2">
        <div className="auth-header">
          <span className="status-pill status-pill-violet mb-3">ONBOARDING</span>
          <h1>How will you use CodeMeet?</h1>
          <p>Select your primary role to customize your experience.</p>
        </div>

        <form onSubmit={handleComplete} className="auth-form">
          <div className="role-options">
            <label className={`role-card ${role === 'candidate' ? 'selected' : ''}`}>
              <input 
                type="radio" 
                name="role" 
                value="candidate" 
                checked={role === 'candidate'}
                onChange={() => setRole('candidate')}
              />
              <div className="role-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="role-info">
                <strong>Candidate / Developer</strong>
                <span>I want to practice interviews and take assessments.</span>
              </div>
            </label>

            <label className={`role-card ${role === 'interviewer' ? 'selected' : ''}`}>
              <input 
                type="radio" 
                name="role" 
                value="interviewer" 
                checked={role === 'interviewer'}
                onChange={() => setRole('interviewer')}
              />
              <div className="role-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
              </div>
              <div className="role-info">
                <strong>Interviewer / Recruiter</strong>
                <span>I want to evaluate candidates and conduct live sessions.</span>
              </div>
            </label>

            <label className={`role-card ${role === 'admin' ? 'selected' : ''}`}>
              <input 
                type="radio" 
                name="role" 
                value="admin" 
                checked={role === 'admin'}
                onChange={() => setRole('admin')}
              />
              <div className="role-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div className="role-info">
                <strong>Institutional Admin</strong>
                <span>I want to manage university placements and analytics.</span>
              </div>
            </label>
          </div>

          <button 
            type="submit" 
            className="btn-auth-submit" 
            style={{ marginTop: '24px', opacity: role ? 1 : 0.5 }}
            disabled={!role}
          >
            Complete Setup
          </button>
        </form>
      </div>
    </div>
  );
}
