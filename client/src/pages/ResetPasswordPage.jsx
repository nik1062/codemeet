import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Code2, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '../api/client';
import './Auth.css';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Missing password reset token.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/reset-password', { token, newPassword });
      toast.success(res.data?.message || 'Password updated! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired reset token');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <div className="auth-form-pane">
        <div className="auth-form-container">
          <Link to="/" className="auth-brand-link">
            <span className="auth-brand-icon"><Code2 size={18} /></span>
            <span>CodeMeet AI</span>
          </Link>

          <div className="auth-header">
            <h1>Set new password</h1>
            <p>Choose a strong password (at least 6 characters) for your workspace account.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="new-pw">New Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-prefix" />
                <input
                  id="new-pw"
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="auth-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirm-pw">Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-prefix" />
                <input
                  id="confirm-pw"
                  type="password"
                  minLength={6}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="auth-input"
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-auth-submit">
              {isLoading ? 'Updating...' : 'Update Password'}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-footer-nav">
            <Link to="/login">Return to Sign In</Link>
          </div>
        </div>
      </div>

      <div className="auth-showcase-pane">
        <div className="showcase-mockup-card">
          <div className="mockup-header-bar">
            <div className="mockup-dots">
              <span className="mockup-dot red" />
              <span className="mockup-dot yellow" />
              <span className="mockup-dot green" />
            </div>
            <span>security_policy.ts</span>
          </div>
          <div className="mockup-body">
            <pre className="mockup-code-block">{`// Bcrypt salted hash rotation
user.password = newPassword;
await user.save();`}</pre>
            <span className="mockup-telemetry-badge">Dual-Token Auth Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
