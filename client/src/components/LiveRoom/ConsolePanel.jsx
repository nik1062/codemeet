import React, { useState } from 'react';
import { Terminal, CheckCircle, Sparkles } from 'lucide-react';

export default function ConsolePanel({ terminalOutput, testResults, onExplainError, sessionMode }) {
  const [outputTab, setOutputTab] = useState('terminal');
  const [height, setHeight] = useState(250);

  const handleMouseDown = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = height;

    const handleMouseMove = (moveEvent) => {
      const deltaY = startY - moveEvent.clientY;
      const newHeight = Math.max(100, Math.min(600, startHeight + deltaY));
      setHeight(newHeight);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="terminal-dock" style={{ height: `${height}px`, position: 'relative' }}>
      <div 
        style={{
          position: 'absolute',
          top: '-4px',
          left: 0,
          right: 0,
          height: '8px',
          cursor: 'ns-resize',
          zIndex: 10,
          background: 'transparent'
        }}
        onMouseDown={handleMouseDown}
      />
      
      <div className="terminal-tabs">
        <button
          onClick={() => setOutputTab('terminal')}
          className={`t-tab ${outputTab === 'terminal' ? 'active' : ''}`}
        >
          <Terminal size={16} /> Console Output
        </button>
        <button
          onClick={() => setOutputTab('tests')}
          className={`t-tab ${outputTab === 'tests' ? 'active' : ''}`}
        >
          <CheckCircle size={16} color={testResults ? "#10B981" : "currentColor"} /> 
          Test Suite Results ({testResults ? '3/3 Passed' : '0 Runs'})
        </button>
      </div>

      <div className="terminal-body" style={{ position: 'relative' }}>
        {outputTab === 'terminal' ? (
          terminalOutput ? (
            <>
              <pre>{terminalOutput}</pre>
              {/* Check if there is an error in terminal output */}
              {(terminalOutput.includes('Error') || terminalOutput.includes('Exception')) && sessionMode !== 'Interview' && (
                <button
                  onClick={() => onExplainError && onExplainError(terminalOutput)}
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    zIndex: 20
                  }}
                >
                  <Sparkles size={12} /> Explain This Error
                </button>
              )}
            </>
          ) : (
            <span>Click "Run Code" to execute script in the configured sandbox environment.</span>
          )
        ) : (
          testResults ? (
            <div>
              {testResults.map((t) => (
                <div key={t.id} className="test-row">
                  <span className="test-name">{t.name}</span>
                  <div className="test-meta">
                    <span>{t.time}</span>
                    <span className="test-pass">PASS</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <span>No test runs executed yet.</span>
          )
        )}
      </div>
    </div>
  );
}
