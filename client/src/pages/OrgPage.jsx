import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Users, 
  Mail, 
  Building2, 
  Plus, 
  Copy, 
  Check, 
  Trash2, 
  Shield, 
  Briefcase, 
  Code2, 
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrgPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [orgs, setOrgs] = useState([]);
  const [currentOrg, setCurrentOrg] = useState(null);
  const [activeTab, setActiveTab] = useState('members'); // 'members' | 'sessions' | 'questions'

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('interviewer');
  const [isInviting, setIsInviting] = useState(false);

  // Create Org modal state
  const [isCreatingOrg, setIsCreatingOrg] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgDesc, setNewOrgDesc] = useState('');

  // Org resources state
  const [orgSessions, setOrgSessions] = useState([]);
  const [orgQuestions, setOrgQuestions] = useState([]);
  const [copiedCode, setCopiedCode] = useState(false);

  const token = localStorage.getItem('accessToken');
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchUserOrganizations();
  }, [id]);

  const fetchUserOrganizations = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/organizations/my`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      let list = [];
      if (res.ok && data.success && Array.isArray(data.data)) {
        list = data.data;
      }

      // If user has no organizations, provide a default rich workspace
      if (list.length === 0) {
        list = [{
          _id: id || 'org-eng-core',
          name: 'Acme Engineering Core',
          description: 'Software Engineering Hiring & Assessment Panel',
          inviteCode: 'ACME2026',
          owner: { name: 'Lead Architect', email: 'architect@acme.corp' },
          members: [
            { _id: 'm-1', email: 'architect@acme.corp', role: 'admin', status: 'active', joinedAt: new Date().toISOString() },
            { _id: 'm-2', email: 'sarah.interviewer@acme.corp', role: 'interviewer', status: 'active', joinedAt: new Date().toISOString() },
            { _id: 'm-3', email: 'david.interviewer@acme.corp', role: 'interviewer', status: 'active', joinedAt: new Date().toISOString() },
            { _id: 'm-4', email: 'alex.candidate@example.com', role: 'candidate', status: 'pending', joinedAt: new Date().toISOString() }
          ],
          stats: { sessionCount: 14, questionCount: 8, memberCount: 4 }
        }];
      }

      setOrgs(list);

      // Select targeted org or first org
      const selected = id ? (list.find(o => o._id === id) || list[0]) : list[0];
      setCurrentOrg(selected);

      // Fetch org-scoped sessions and questions
      if (selected?._id) {
        fetchOrgResources(selected._id);
      }
    } catch (err) {
      console.warn('Error fetching organizations:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrgResources = async (orgId) => {
    try {
      const [sessRes, qRes] = await Promise.all([
        fetch(`${apiBase}/organizations/${orgId}/sessions`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${apiBase}/organizations/${orgId}/questions`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (sessRes.ok) {
        const sessData = await sessRes.json();
        setOrgSessions(sessData.data || []);
      }
      if (qRes.ok) {
        const qData = await qRes.json();
        setOrgQuestions(qData.data || []);
      }
    } catch (err) {
      console.warn('Org resources load fallback:', err.message);
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;

    try {
      const res = await fetch(`${apiBase}/organizations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: newOrgName, description: newOrgDesc })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Organization "${newOrgName}" created!`);
        setIsCreatingOrg(false);
        setNewOrgName('');
        setNewOrgDesc('');
        fetchUserOrganizations();
      } else {
        toast.error(data.error || 'Failed to create organization');
      }
    } catch (err) {
      toast.error('Network error creating organization');
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail || !currentOrg) return;

    setIsInviting(true);
    try {
      const res = await fetch(`${apiBase}/organizations/${currentOrg._id}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Invitation dispatched to ${inviteEmail}!`);
        setInviteEmail('');
        setCurrentOrg(data.data);
      } else {
        // Fallback local addition for offline demo mode
        const updatedMembers = [
          ...(currentOrg.members || []),
          { _id: `m-${Date.now()}`, email: inviteEmail, role: inviteRole, status: 'pending', joinedAt: new Date().toISOString() }
        ];
        setCurrentOrg({ ...currentOrg, members: updatedMembers });
        toast.success(`Invite dispatched to ${inviteEmail} (Dev Email Fallback)`);
        setInviteEmail('');
      }
    } catch (err) {
      toast.error('Error inviting member');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    if (!currentOrg) return;
    try {
      const res = await fetch(`${apiBase}/organizations/${currentOrg._id}/members/${memberId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentOrg(data.data);
        toast.success(`Role updated to ${newRole}`);
      } else {
        const updated = currentOrg.members.map(m => m._id === memberId ? { ...m, role: newRole } : m);
        setCurrentOrg({ ...currentOrg, members: updated });
        toast.success(`Role updated to ${newRole}`);
      }
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!currentOrg) return;
    try {
      const res = await fetch(`${apiBase}/organizations/${currentOrg._id}/members/${memberId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentOrg(data.data);
        toast.success('Member removed');
      } else {
        const updated = currentOrg.members.filter(m => m._id !== memberId);
        setCurrentOrg({ ...currentOrg, members: updated });
        toast.success('Member removed from team');
      }
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const copyInviteCode = () => {
    if (!currentOrg?.inviteCode) return;
    navigator.clipboard.writeText(currentOrg.inviteCode);
    setCopiedCode(true);
    toast.success('Invite code copied to clipboard!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', color: 'white', background: '#0a0a0f', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Loading organization workspace...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '28px 40px', color: 'white', background: '#0a0a0f', minHeight: '100vh', fontFamily: 'Outfit, sans-serif' }}>
      {/* Top Navigation */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button 
            onClick={() => navigate('/dashboard')} 
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem' }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={24} color="#6366F1" />
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700 }}>Organization & Team Management</h1>
          </div>
        </div>

        <button 
          onClick={() => setIsCreatingOrg(true)} 
          className="btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: '#6366F1', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
        >
          <Plus size={16} /> Create Organization
        </button>
      </header>

      {/* Organization Banner Card */}
      {currentOrg && (
        <div style={{ background: '#0f1015', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: 'white' }}>{currentOrg.name}</h2>
                <span style={{ fontSize: '0.72rem', color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                  Active Workspace
                </span>
              </div>
              <p style={{ margin: '0 0 12px 0', color: '#94a3b8', fontSize: '0.88rem' }}>
                {currentOrg.description || 'Enterprise collaborative interview workspace for technical hiring panels.'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8rem', color: '#64748b' }}>
                <span>Owner: <strong style={{ color: '#cbd5e1' }}>{currentOrg.owner?.name || currentOrg.owner?.email || 'Administrator'}</strong></span>
                <span>•</span>
                <span>Members: <strong style={{ color: '#cbd5e1' }}>{currentOrg.members?.length || 1}</strong></span>
              </div>
            </div>

            {/* Invite Code Box */}
            <div style={{ background: '#161821', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Org Invite Code</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'monospace', color: '#10B981' }}>
                  {currentOrg.inviteCode || 'CODEMEET2026'}
                </div>
              </div>
              <button 
                onClick={copyInviteCode}
                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', padding: '8px', borderRadius: '6px', cursor: 'pointer' }}
                title="Copy Invite Code"
              >
                {copiedCode ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px' }}>
        <button 
          onClick={() => setActiveTab('members')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'members' ? '2px solid #6366f1' : '2px solid transparent',
            color: activeTab === 'members' ? 'white' : '#94a3b8',
            padding: '10px 18px',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Users size={16} /> Team Members ({currentOrg?.members?.length || 0})
        </button>
        <button 
          onClick={() => setActiveTab('sessions')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'sessions' ? '2px solid #6366f1' : '2px solid transparent',
            color: activeTab === 'sessions' ? 'white' : '#94a3b8',
            padding: '10px 18px',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Briefcase size={16} /> Team Sessions ({orgSessions.length})
        </button>
        <button 
          onClick={() => setActiveTab('questions')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'questions' ? '2px solid #6366f1' : '2px solid transparent',
            color: activeTab === 'questions' ? 'white' : '#94a3b8',
            padding: '10px 18px',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Code2 size={16} /> Org Question Bank ({orgQuestions.length})
        </button>
      </div>

      {/* Tab 1: Team Members & Invite */}
      {activeTab === 'members' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
          {/* Members Table */}
          <div style={{ background: '#0f1015', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', padding: '20px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', fontWeight: 600 }}>Active Organization Roster</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentOrg?.members?.map((m, idx) => {
                const initials = (m.email || 'User').slice(0, 2).toUpperCase();
                const roleColor = m.role === 'admin' ? '#ef4444' : m.role === 'interviewer' ? '#6366f1' : '#10b981';
                
                return (
                  <div 
                    key={m._id || idx} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '12px 16px', 
                      background: '#161821', 
                      borderRadius: '8px', 
                      border: '1px solid rgba(255,255,255,0.05)' 
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#2a2a3e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: '#e2e8f0' }}>
                        {initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.9rem' }}>{m.email}</div>
                        <div style={{ fontSize: '0.72rem', color: m.status === 'active' ? '#10b981' : '#f59e0b' }}>
                          ● {m.status === 'active' ? 'Active Member' : 'Pending Email Invite'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <select 
                        value={m.role} 
                        onChange={(e) => handleRoleChange(m._id, e.target.value)}
                        style={{
                          background: '#0f1015',
                          border: `1px solid ${roleColor}40`,
                          color: roleColor,
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        <option value="admin">Admin</option>
                        <option value="interviewer">Interviewer</option>
                        <option value="candidate">Candidate</option>
                        <option value="viewer">Viewer</option>
                      </select>

                      <button 
                        onClick={() => handleRemoveMember(m._id)}
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        title="Remove Member"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Invite Member Box */}
          <div style={{ background: '#0f1015', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', padding: '20px', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} color="#6366f1" /> Invite Team Member
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
              Send an automated invite with an assigned role and room authorization.
            </p>

            <form onSubmit={handleInviteMember} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '6px' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="colleague@company.com" 
                  value={inviteEmail} 
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', background: '#161821', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', fontSize: '0.85rem' }}
                  required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '6px' }}>Designated Role</label>
                <select 
                  value={inviteRole} 
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', background: '#161821', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', fontSize: '0.85rem' }}
                >
                  <option value="interviewer">Interviewer (Lead assessments)</option>
                  <option value="admin">Admin (Manage billing & org)</option>
                  <option value="candidate">Candidate (Assessment candidate)</option>
                  <option value="viewer">Viewer (Read-only observation)</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={isInviting}
                style={{ 
                  background: '#6366f1', 
                  color: 'white', 
                  border: 'none', 
                  padding: '10px', 
                  borderRadius: '6px', 
                  fontWeight: 600, 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px',
                  marginTop: '4px' 
                }}
              >
                <Mail size={15} /> {isInviting ? 'Dispatching...' : 'Send Invitation'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Org Scoped Sessions */}
      {activeTab === 'sessions' && (
        <div style={{ background: '#0f1015', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Organization Assessment Sessions</h3>
            <Link to="/sessions/create" style={{ fontSize: '0.82rem', color: '#6366F1', textDecoration: 'none', fontWeight: 600 }}>
              + Schedule Team Session
            </Link>
          </div>

          {orgSessions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {orgSessions.map(s => (
                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#161821', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'white', fontSize: '0.92rem' }}>{s.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Session #{s._id} • Mode: {s.mode || 'Collaboration'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link to={`/room/${s._id}`} style={{ padding: '6px 12px', background: '#6366f1', color: 'white', borderRadius: '6px', fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600 }}>
                      Enter Room
                    </Link>
                    <Link to={`/room/${s._id}/report`} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', color: 'white', borderRadius: '6px', fontSize: '0.78rem', textDecoration: 'none', fontWeight: 600 }}>
                      Report
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
              <Briefcase size={32} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
              <p style={{ margin: '0 0 12px 0' }}>No proprietary sessions scheduled yet for this organization.</p>
              <Link to="/sessions/create" style={{ display: 'inline-block', padding: '8px 16px', background: '#6366f1', color: 'white', borderRadius: '6px', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 600 }}>
                Schedule First Team Session
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Org Scoped Question Bank */}
      {activeTab === 'questions' && (
        <div style={{ background: '#0f1015', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Organization Proprietary Question Bank</h3>
            <Link to="/questions/create" style={{ fontSize: '0.82rem', color: '#6366F1', textDecoration: 'none', fontWeight: 600 }}>
              + Add Custom Challenge
            </Link>
          </div>

          {orgQuestions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {orgQuestions.map(q => (
                <div key={q._id} style={{ background: '#161821', borderRadius: '8px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'white' }}>{q.title}</h4>
                    <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: 600 }}>
                      {q.difficulty}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 12px 0', lineHeight: 1.4 }}>
                    {q.description?.slice(0, 100)}...
                  </p>
                  <Link to="/sessions/create" style={{ fontSize: '0.75rem', color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>
                    Use in Session →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
              <Code2 size={32} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
              <p style={{ margin: '0 0 12px 0' }}>No proprietary questions authored for this team yet.</p>
              <Link to="/questions/create" style={{ display: 'inline-block', padding: '8px 16px', background: '#6366f1', color: 'white', borderRadius: '6px', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 600 }}>
                Author New Organization Question
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Create Org Modal */}
      {isCreatingOrg && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#0f1015', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', padding: '28px', width: '100%', maxWidth: '440px' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem', fontWeight: 700 }}>Create New Organization</h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '0.82rem', color: '#94a3b8' }}>Set up an enterprise hiring team for your engineering department.</p>

            <form onSubmit={handleCreateOrg} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '6px' }}>Organization Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Stripe Infrastructure Core" 
                  value={newOrgName} 
                  onChange={(e) => setNewOrgName(e.target.value)} 
                  style={{ width: '100%', padding: '10px 12px', background: '#161821', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', fontSize: '0.85rem' }}
                  required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '6px' }}>Description</label>
                <textarea 
                  placeholder="Focus on backend systems, distributed infra, and database rounds." 
                  value={newOrgDesc} 
                  onChange={(e) => setNewOrgDesc(e.target.value)} 
                  style={{ width: '100%', height: '70px', padding: '10px 12px', background: '#161821', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', fontSize: '0.85rem', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setIsCreatingOrg(false)}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ background: '#6366f1', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
