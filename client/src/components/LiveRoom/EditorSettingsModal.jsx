import React from 'react';
import { X } from 'lucide-react';

export default function EditorSettingsModal({ isOpen, onClose, theme, setTheme, vimMode, setVimMode }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(9, 12, 29, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' }}>
      <div className="modal-content" style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', width: '400px', border: '1px solid #e8e8e8', boxShadow: 'var(--shadow-subtle-2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, color: '#090c1d', fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Editor Settings</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>
        
        <div className="setting-group" style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '14px' }}>Editor Theme</label>
          <select 
            value={theme} 
            onChange={(e) => setTheme(e.target.value)}
            style={{ width: '100%', padding: '8px 12px', borderRadius: '9px', backgroundColor: '#f8f9fa', color: '#202020', border: '1px solid #d4d4d4', outline: 'none' }}
          >
            <option value="vs-dark">VS Dark</option>
            <option value="light">VS Light</option>
            <option value="hc-black">High Contrast Black</option>
          </select>
        </div>

        <div className="setting-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--border-subtle)' }}>
          <div>
            <div style={{ color: '#090c1d', fontSize: '14px', fontWeight: '600' }}>Vim Mode</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px' }}>Enable Vim keybindings</div>
          </div>
          <input 
            type="checkbox" 
            checked={vimMode} 
            onChange={(e) => setVimMode(e.target.checked)} 
            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
          />
        </div>
      </div>
    </div>
  );
}
