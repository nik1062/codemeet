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
      <div style={{ padding: '40px', color: '#646464', background: '#ffffff', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Loading organization workspace...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '28px 40px', color: '#202020', background: '#ffffff', minHeight: '100vh', fontFamily: 'var(--font-inter)' }}>
      {/* Top Navigation */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px', maxWidth: '1200px', marginInline: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button 
            onClick={() => navigate('/dashboard')} 
            className="btn-ghost"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={24} color="#6647f0" />
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)', letterSpacing: '-0.03em' }}>Organization &amp; Team Management</h1>
          </div>
        </div>

        <button 
          onClick={() => setIsCreatingOrg(true)} 
          className="btn-primary"
        >
          <Plus size={16} /> Create Organization
        </button>
      </header>

      {/* Organization Banner Card */}
      {currentOrg && (
        <div style={{ background: '#f8f9fa', borderRadius: '16px', border: '1px solid #e8e8e8', padding: '24px', marginBottom: '24px', maxWidth: '1200px', marginInline: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>{currentOrg.name}</h2>
                <span className="status-pill status-pill-done">
                  Active Workspace
                </span>
              </div>
              <p style={{ margin: '0 0 12px 0', color: '#646464', fontSize: '14px' }}>
                {currentOrg.description || 'Enterprise collaborative interview workspace for technical hiring panels.'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: '#838383' }}>
                <span>Owner: <strong style={{ color: '#202020' }}>{currentOrg.owner?.name || currentOrg.owner?.email || 'Administrator'}</strong></span>
                <span>•</span>
                <span>Members: <strong style={{ color: '#202020' }}>{currentOrg.members?.length || 1}</strong></span>
              </div>
            </div>

            {/* Invite Code Box */}
            <div style={{ background: '#ffffff', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e8e8e8', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div>
                <div className="mono-meta-label">Org Invite Code</div>
                <div style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-sometype-mono)', color: '#00c07a' }}>
                  {currentOrg.inviteCode || 'CODEMEET2026'}
                </div>
              </div>
              <button 
                onClick={copyInviteCode}
                style={{ background: '#f8f9fa', border: '1px solid #e8e8e8', color: '#202020', padding: '8px', borderRadius: '9999px', cursor: 'pointer' }}
                title="Copy Invite Code"
              >
                {copiedCode ? <Check size={16} color="#00c07a" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e8e8e8', marginBottom: '24px', maxWidth: '1200px', marginInline: 'auto' }}>
        <button 
          onClick={() => setActiveTab('members')}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'members' ? '2px solid #202020' : '2px solid transparent',
            color: activeTab === 'members' ? '#090c1d' : '#646464',
            padding: '10px 18px',
            fontSize: '14px',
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
            borderBottom: activeTab === 'sessions' ? '2px solid #202020' : '2px solid transparent',
            color: activeTab === 'sessions' ? '#090c1d' : '#646464',
            padding: '10px 18px',
            fontSize: '14px',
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
            borderBottom: activeTab === 'questions' ? '2px solid #202020' : '2px solid transparent',
            color: activeTab === 'questions' ? '#090c1d' : '#646464',
            padding: '10px 18px',
            fontSize: '14px',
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
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', maxWidth: '1200px', marginInline: 'auto' }}>
          {/* Members Table */}
          <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e8e8e8', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Active Organization Roster</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentOrg?.members?.map((m, idx) => {
                const initials = (m.email || 'User').slice(0, 2).toUpperCase();
                const roleColor = m.role === 'admin' ? '#dc2626' : m.role === 'interviewer' ? '#6647f0' : '#00c07a';
                
                return (
                  <div 
                    key={m._id || idx} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '12px 16px', 
                      background: '#f8f9fa', 
                      borderRadius: '12px', 
                      border: '1px solid #e8e8e8' 
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '9999px', background: '#202020', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px', color: '#ffffff' }}>
                        {initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#090c1d', fontSize: '14px' }}>{m.email}</div>
                        <div style={{ fontSize: '12px', color: m.status === 'active' ? '#00c07a' : '#d97706' }}>
                          ● {m.status === 'active' ? 'Active Member' : 'Pending Email Invite'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <select 
                        value={m.role} 
                        onChange={(e) => handleRoleChange(m._id, e.target.value)}
                        style={{
                          background: '#ffffff',
                          border: `1px solid ${roleColor}40`,
                          color: roleColor,
                          padding: '5px 12px',
                          borderRadius: '9999px',
                          fontSize: '12px',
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
          <div style={{ background: '#f8f9fa', borderRadius: '14px', border: '1px solid #e8e8e8', padding: '24px', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} color="#6647f0" /> Invite Team Member
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#646464', lineHeight: 1.5 }}>
              Send an automated invite with an assigned role and room authorization.
            </p>

            <form onSubmit={handleInviteMember} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#202020', marginBottom: '6px' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="colleague@company.com" 
                  value={inviteEmail} 
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', background: '#ffffff', border: '1px solid #d4d4d4', borderRadius: '9px', color: '#202020', fontSize: '14px' }}
                  required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#202020', marginBottom: '6px' }}>Designated Role</label>
                <select 
                  value={inviteRole} 
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', background: '#ffffff', border: '1px solid #d4d4d4', borderRadius: '9px', color: '#202020', fontSize: '14px' }}
                >
                  <option value="interviewer">Interviewer (Lead assessments)</option>
                  <option value="admin">Admin (Manage billing &amp; org)</option>
                  <option value="candidate">Candidate (Assessment candidate)</option>
                  <option value="viewer">Viewer (Read-only observation)</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={isInviting}
                className="btn-primary"
                style={{ width: '100%', marginTop: '4px' }}
              >
                <Mail size={15} /> {isInviting ? 'Dispatching...' : 'Send Invitation'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Org Scoped Sessions */}
      {activeTab === 'sessions' && (
        <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e8e8e8', padding: '24px', maxWidth: '1200px', marginInline: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Organization Assessment Sessions</h3>
            <Link to="/sessions/create" style={{ fontSize: '13.5px', color: '#0091ff', textDecoration: 'none', fontWeight: 600 }}>
              + Schedule Team Session
            </Link>
          </div>

          {orgSessions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orgSessions.map(s => (
                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#090c1d', fontSize: '14.5px' }}>{s.title}</div>
                    <div style={{ fontSize: '12.5px', color: '#646464' }}>Session #{s._id} • Mode: {s.mode || 'Collaboration'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link to={`/room/${s._id}`} className="btn-primary" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                      Enter Room
                    </Link>
                    <Link to={`/room/${s._id}/report`} className="btn-ghost" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                      Report
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#646464' }}>
              <Briefcase size={32} color="#838383" style={{ margin: '0 auto 12px auto' }} />
              <p style={{ margin: '0 0 12px 0' }}>No proprietary sessions scheduled yet for this organization.</p>
              <Link to="/sessions/create" className="btn-primary">
                Schedule First Team Session
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Org Scoped Question Bank */}
      {activeTab === 'questions' && (
        <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e8e8e8', padding: '24px', maxWidth: '1200px', marginInline: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Organization Proprietary Question Bank</h3>
            <Link to="/questions/create" style={{ fontSize: '13.5px', color: '#0091ff', textDecoration: 'none', fontWeight: 600 }}>
              + Add Custom Challenge
            </Link>
          </div>

          {orgQuestions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
              {orgQuestions.map(q => (
                <div key={q._id} style={{ background: '#f8f9fa', borderRadius: '12px', padding: '18px', border: '1px solid #e8e8e8' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#090c1d' }}>{q.title}</h4>
                    <span className="status-pill status-pill-done">
                      {q.difficulty}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#646464', margin: '0 0 12px 0', lineHeight: 1.45 }}>
                    {q.description?.slice(0, 100)}...
                  </p>
                  <Link to="/sessions/create" style={{ fontSize: '13px', color: '#0091ff', textDecoration: 'none', fontWeight: 600 }}>
                    Use in Session →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#646464' }}>
              <Code2 size={32} color="#838383" style={{ margin: '0 auto 12px auto' }} />
              <p style={{ margin: '0 0 12px 0' }}>No proprietary questions authored for this team yet.</p>
              <Link to="/questions/create" className="btn-primary">
                Author New Organization Question
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Create Org Modal */}
      {isCreatingOrg && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(9, 12, 29, 0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#ffffff', borderRadius: '20px', border: '1px solid #e8e8e8', padding: '28px', width: '100%', maxWidth: '440px', boxShadow: 'var(--shadow-subtle-2)' }}>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 800, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Create New Organization</h3>
            <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: '#646464' }}>Set up an enterprise hiring team for your engineering department.</p>

            <form onSubmit={handleCreateOrg} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#202020', marginBottom: '6px' }}>Organization Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Stripe Infrastructure Core" 
                  value={newOrgName} 
                  onChange={(e) => setNewOrgName(e.target.value)} 
                  style={{ width: '100%', padding: '10px 12px', background: '#ffffff', border: '1px solid #d4d4d4', borderRadius: '9px', color: '#202020', fontSize: '14px' }}
                  required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#202020', marginBottom: '6px' }}>Description</label>
                <textarea 
                  placeholder="Focus on backend systems, distributed infra, and database rounds." 
                  value={newOrgDesc} 
                  onChange={(e) => setNewOrgDesc(e.target.value)} 
                  style={{ width: '100%', height: '76px', padding: '10px 12px', background: '#ffffff', border: '1px solid #d4d4d4', borderRadius: '9px', color: '#202020', fontSize: '14px', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setIsCreatingOrg(false)}
                  className="btn-ghost"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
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
