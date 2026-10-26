import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrgPage() {
  const navigate = useNavigate();
  const [inviteEmail, setInviteEmail] = useState('');
  
  const [members, setMembers] = useState([
    { id: 1, name: 'Admin (You)', email: 'admin@company.com', role: 'admin' },
    { id: 2, name: 'Sarah M.', email: 'sarah@company.com', role: 'interviewer' },
    { id: 3, name: 'David K.', email: 'david@company.com', role: 'interviewer' }
  ]);

  const handleInvite = (e) => {
    e.preventDefault();
    if (inviteEmail) {
      setMembers([...members, { id: Date.now(), name: 'Pending...', email: inviteEmail, role: 'interviewer' }]);
      toast.success(`Invite sent to \${inviteEmail}`);
      setInviteEmail('');
    }
  };

  return (
    <div style={{ padding: '2rem', color: 'white', background: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '800px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={16} /> Back
          </button>
          <h2 style={{ margin: 0 }}>Organization Settings</h2>
        </header>

        <div style={{ background: '#1e293b', padding: '24px', borderRadius: '12px', border: '1px solid #334155' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
            <Users size={18} color="#6366F1" /> Team Management
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '24px' }}>Manage interviewers and organizational roles.</p>
          
          <form onSubmit={handleInvite} style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
            <input 
              type="email" 
              placeholder="Invite interviewer by email..." 
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              style={{ flex: 1, padding: '10px 16px', borderRadius: '8px', border: '1px solid #475569', background: '#0f172a', color: 'white' }} 
              required
            />
            <button type="submit" style={{ background: '#6366F1', color: 'white', border: 'none', padding: '0 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} /> Send Invite
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {members.map(m => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: '#0f172a', borderRadius: '8px', border: '1px solid #334155' }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>{m.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{m.email}</div>
                </div>
                <div style={{ padding: '4px 12px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366F1', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'capitalize' }}>
                  {m.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
