import React, { useEffect, useState } from 'react';
import { Terminal, CheckCircle, Sparkles } from 'lucide-react';

export default function ConsolePanel({ terminalOutput, testResults, onExplainError, sessionMode }) {
  const [outputTab, setOutputTab] = useState('terminal');
  const [height, setHeight] = useState(230);

  useEffect(() => {
    if (Array.isArray(testResults) && testResults.length > 0 && testResults[0]?.expected !== undefined) {
      setOutputTab('tests');
    } else if (terminalOutput) {
      setOutputTab('terminal');
    }
  }, [testResults, terminalOutput]);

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

  const passedCount = Array.isArray(testResults) ? testResults.filter((t) => t.passed).length : 0;
  const totalCount = Array.isArray(testResults) ? testResults.length : 0;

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
          <Terminal size={15} /> Console Output
        </button>
        <button
          onClick={() => setOutputTab('tests')}
          className={`t-tab ${outputTab === 'tests' ? 'active' : ''}`}
        >
          <CheckCircle size={15} color={totalCount > 0 ? (passedCount === totalCount ? '#10B981' : '#F59E0B') : 'currentColor'} />
          Test Suite Results ({totalCount > 0 ? `${passedCount}/${totalCount} Passed` : '0 Runs'})
        </button>
      </div>

      <div className="terminal-body" style={{ position: 'relative', overflowY: 'auto' }}>
        {outputTab === 'terminal' ? (
          terminalOutput ? (
            <>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{terminalOutput}</pre>
              {(terminalOutput.includes('Error') || terminalOutput.includes('Exception')) && sessionMode !== 'Interview' && (
                <button
                  onClick={() => onExplainError && onExplainError(terminalOutput)}
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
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
            <span>Click "Run Code" or "Run Tests" to execute in the real sandbox.</span>
          )
        ) : (
          Array.isArray(testResults) && testResults.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {testResults.map((t) => (
                <div key={t.id} className="test-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e4e7ec', background: '#ffffff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <span className="test-name" style={{ fontWeight: 600, color: '#0e111a' }}>{t.name}</span>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: t.passed ? '#ecfdf5' : '#fef2f2', color: t.passed ? '#047857' : '#dc2626' }}>
                      {t.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  {t.expected !== undefined && (
                    <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#4b5060' }}>
                      Input: {t.input} | Expected: <strong>{t.expected}</strong> | Got: <strong>{t.actual}</strong>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <span>No test cases run yet. Click "Run Tests" to validate against sample cases.</span>
          )
        )}
      </div>
    </div>
  );
}
