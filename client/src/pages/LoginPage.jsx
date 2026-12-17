import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Code2, ShieldCheck, Activity, Terminal, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { login } from '../api/auth';
import OAuthButtons from '../components/Auth/OAuthButtons';
import './Auth.css';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = {};
      result.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0]] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      toast.success('Successfully logged in!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed. Please verify credentials.');
      setErrors({ form: err.message || 'Authentication failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      {/* Left Form Pane */}
      <div className="auth-form-pane">
        <div className="auth-form-container">
          <Link to="/" className="auth-brand-link" title="CodeMeet AI Home">
            <div className="auth-brand-icon">
              <Code2 size={18} />
            </div>
            <span>CodeMeet AI</span>
          </Link>

          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to your high-integrity engineering interview workspace.</p>
          </div>

          {errors.form && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '18px'
            }}>
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="input-with-icon">
                <span className="input-icon-prefix">
                  <Mail size={16} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                  }}
                  placeholder="alex.johnson@company.com"
                  className={`auth-input ${errors.email ? 'has-error' : ''}`}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="inline-field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password">
                <span>Password</span>
                <Link to="/forgot-password">Forgot password?</Link>
              </label>
              <div className="input-with-icon">
                <span className="input-icon-prefix">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: null }));
                  }}
                  placeholder="••••••••••••"
                  className={`auth-input ${errors.password ? 'has-error' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="input-toggle-btn"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="inline-field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn-auth-submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <OAuthButtons disabled={loading} onSuccess={() => navigate('/dashboard')} />

          <div className="auth-footer-nav">
            Don't have an account? <Link to="/signup">Create an account</Link>
          </div>
        </div>
      </div>

      {/* Right Product Showcase Pane */}
      <div className="auth-showcase-pane">
        <div className="showcase-mockup-card">
          <div className="mockup-header-bar">
            <div className="mockup-dots">
              <div className="mockup-dot red"></div>
              <div className="mockup-dot yellow"></div>
              <div className="mockup-dot green"></div>
            </div>
            <span style={{ fontSize: '0.72rem', color: '#94A3B8', fontFamily: 'monospace' }}>
              live_assessment.py • Yjs CRDT Room #204
            </span>
            <span style={{ fontSize: '0.68rem', color: '#10B981', background: 'rgba(16,185,129,0.15)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
              Live Sync
            </span>
          </div>

          <div className="mockup-body">
            <pre className="mockup-code-block">
{`# CodeMeet AI — Collaborative Interview Sandbox
def two_sum(nums: list[int], target: int) -> list[int]:
    hashmap = {} # O(1) complement lookup
    for i, num in enumerate(nums):
        diff = target - num
        if diff in hashmap:
            return [hashmap[diff], i]
        hashmap[num] = i
    return []`}
            </pre>

            <div className="mockup-telemetry-badge">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={13} color="#10b981" />
                <span>Typing Cadence: 320 CPM (Organic Rhythm)</span>
              </span>
              <span style={{ color: '#6366f1', fontWeight: 700 }}>
                Integrity: 98%
              </span>
            </div>
          </div>
        </div>

        <div className="showcase-pills-row">
          <div className="showcase-feature-pill">
            <Terminal size={13} color="#06B6D4" />
            <span>Monaco + Yjs CRDT</span>
          </div>
          <div className="showcase-feature-pill">
            <ShieldCheck size={13} color="#10B981" />
            <span>Passive Telemetry</span>
          </div>
          <div className="showcase-feature-pill">
            <Code2 size={13} color="#6366F1" />
            <span>Keystroke DVR</span>
          </div>
        </div>
      </div>
    </div>
  );
}
