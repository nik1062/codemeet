import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Code2, 
  ShieldCheck, 
  Terminal, 
  Briefcase, 
  ArrowRight, 
  Loader2, 
  CheckCircle2 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { register } from '../api/auth';
import OAuthButtons from '../components/Auth/OAuthButtons';
import './Auth.css';

const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long')
});

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('candidate'); // 'candidate' | 'interviewer'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // Dynamic Password Strength Meter calculation
  const calculateStrength = (pass) => {
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const strengthScore = calculateStrength(password);
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthColors = ['#64748b', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const validation = signupSchema.safeParse({ fullName, email, password });
    if (!validation.success) {
      const fieldErrors = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0]] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await register(fullName, email, password);
      // Persist chosen role in user profile
      const user = res.user || { name: fullName, email, role };
      user.role = role;
      localStorage.setItem('user', JSON.stringify(user));
      
      toast.success('Account created successfully!');
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
      setErrors({ form: err.message || 'Registration failed' });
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
            <h1>Create your account</h1>
            <p>Select your primary workflow to initialize your interview workspace.</p>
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

          {/* Interactive Role Selection */}
          <div className="role-selection-group">
            <div 
              className={`role-select-card ${role === 'candidate' ? 'active' : ''}`}
              onClick={() => setRole('candidate')}
              tabIndex={0}
              role="button"
              aria-pressed={role === 'candidate'}
            >
              <div className="role-card-header">
                <Terminal size={18} color={role === 'candidate' ? '#6366F1' : '#94A3B8'} />
                {role === 'candidate' && <CheckCircle2 size={14} color="#6366F1" />}
              </div>
              <div className="role-title">Candidate</div>
              <div className="role-desc">Practice mock interviews, solve DSA problems, join live tests.</div>
            </div>

            <div 
              className={`role-select-card ${role === 'interviewer' ? 'active' : ''}`}
              onClick={() => setRole('interviewer')}
              tabIndex={0}
              role="button"
              aria-pressed={role === 'interviewer'}
            >
              <div className="role-card-header">
                <Briefcase size={18} color={role === 'interviewer' ? '#6366F1' : '#94A3B8'} />
                {role === 'interviewer' && <CheckCircle2 size={14} color="#6366F1" />}
              </div>
              <div className="role-title">Interviewer</div>
              <div className="role-desc">Schedule sessions, define rubrics, review anti-cheat telemetry.</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="signup-name">Full Name</label>
              <div className="input-with-icon">
                <span className="input-icon-prefix">
                  <User size={16} />
                </span>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors(prev => ({ ...prev, fullName: null }));
                  }}
                  placeholder="Alex Parker"
                  className={`auth-input ${errors.fullName ? 'has-error' : ''}`}
                  autoComplete="name"
                />
              </div>
              {errors.fullName && <span className="inline-field-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-email">Work / Academic Email</label>
              <div className="input-with-icon">
                <span className="input-icon-prefix">
                  <Mail size={16} />
                </span>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                  }}
                  placeholder="alex.parker@company.com"
                  className={`auth-input ${errors.email ? 'has-error' : ''}`}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="inline-field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-password">
                <span>Password</span>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Min 6 characters</span>
              </label>
              <div className="input-with-icon">
                <span className="input-icon-prefix">
                  <Lock size={16} />
                </span>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: null }));
                  }}
                  placeholder="••••••••••••"
                  className={`auth-input ${errors.password ? 'has-error' : ''}`}
                  autoComplete="new-password"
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

              {/* Password Strength Meter */}
              {password.length > 0 && (
                <div className="strength-meter-container">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map(seg => (
                      <div
                        key={seg}
                        className="strength-bar-segment"
                        style={{
                          background: strengthScore >= seg ? strengthColors[strengthScore] : 'rgba(255,255,255,0.08)'
                        }}
                      />
                    ))}
                  </div>
                  <div className="strength-meta">
                    <span>Security rating:</span>
                    <strong style={{ color: strengthColors[strengthScore] }}>
                      {strengthLabels[strengthScore]}
                    </strong>
                  </div>
                </div>
              )}

              {errors.password && <span className="inline-field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn-auth-submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account & Continue</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <OAuthButtons role={role} disabled={loading} onSuccess={() => navigate('/onboarding')} />

          <div className="auth-footer-nav">
            Already have an account? <Link to="/login">Sign in</Link>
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
              assessment_rubrics.json
            </span>
            <span style={{ fontSize: '0.68rem', color: '#6366F1', background: 'rgba(99,102,241,0.15)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
              AI Rubric
            </span>
          </div>

          <div className="mockup-body">
            <pre className="mockup-code-block">
{`{
  "candidate": "Alex Parker",
  "role": "${role === 'interviewer' ? 'Senior Interviewer' : 'Candidate SDE-2'}",
  "rubrics": {
    "algorithmCorrectness": "40% (92 pts)",
    "codeCleanliness": "30% (88 pts)",
    "algorithmicEfficiency": "30% (90 pts)"
  },
  "overallAttainment": "90.2% — Strong Hire"
}`}
            </pre>

            <div className="mockup-telemetry-badge">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={13} color="#10b981" />
                <span>Anti-Cheat Sentinel: Active</span>
              </span>
              <span style={{ color: '#06b6d4', fontWeight: 700 }}>
                CRDT Sync: 42ms
              </span>
            </div>
          </div>
        </div>

        <div className="showcase-pills-row">
          <div className="showcase-feature-pill">
            <ShieldCheck size={13} color="#10B981" />
            <span>Dual-Token JWT Security</span>
          </div>
          <div className="showcase-feature-pill">
            <Code2 size={13} color="#6366F1" />
            <span>Multi-Role RBAC</span>
          </div>
        </div>
      </div>
    </div>
  );
}
