import React from 'react';
import { X } from 'lucide-react';

export default function EditorSettingsModal({ isOpen, onClose, theme, setTheme, vimMode, setVimMode }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' }}>
      <div className="modal-content" style={{ backgroundColor: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', width: '400px', border: '1px solid var(--border-subtle)', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, color: 'white', fontSize: '18px', fontWeight: '600' }}>Editor Settings</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>
        
        <div className="setting-group" style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '14px' }}>Editor Theme</label>
          <select 
            value={theme} 
            onChange={(e) => setTheme(e.target.value)}
            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', backgroundColor: 'var(--bg-tertiary)', color: 'white', border: '1px solid var(--border-subtle)', outline: 'none' }}
          >
            <option value="vs-dark">VS Dark</option>
            <option value="light">VS Light</option>
            <option value="hc-black">High Contrast Black</option>
          </select>
        </div>

        <div className="setting-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--border-subtle)' }}>
          <div>
            <div style={{ color: 'white', fontSize: '14px', fontWeight: '500' }}>Vim Mode</div>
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
