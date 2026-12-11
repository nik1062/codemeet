import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '../api/client';
import './Auth.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/forgot-password', { email });
      setSubmitted(true);
      toast.success(res.data?.message || 'Reset link dispatched if account exists.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to process request');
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
            <h1>Reset your password</h1>
            <p>Enter your workspace email and we will send you a 15-minute reset link.</p>
          </div>

          {submitted ? (
            <div className="cu-card-mist text-center space-y-3">
              <CheckCircle2 size={28} color="#00c07a" className="mx-auto" />
              <h3 className="font-display text-lg font-bold text-onyx m-0">Check your inbox</h3>
              <p className="text-sm text-slate-text m-0">
                If an account exists for <strong>{email}</strong>, a reset link has been dispatched.
              </p>
              <Link to="/login" className="btn-primary mt-4">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="reset-email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon-prefix" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="auth-input"
                  />
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="btn-auth-submit">
                {isLoading ? 'Sending...' : 'Send Reset Link'}
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          <div className="auth-footer-nav">
            Remembered your password? <Link to="/login">Sign in</Link>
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
            <span>auth_recovery.ts</span>
          </div>
          <div className="mockup-body">
            <pre className="mockup-code-block">{`// Signed 15-minute JWT recovery token
const token = jwt.sign(
  { id: user._id, purpose: 'password_reset' },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);`}</pre>
            <span className="mockup-telemetry-badge">Short-Lived Signed Recovery</span>
          </div>
        </div>
      </div>
    </div>
  );
}
