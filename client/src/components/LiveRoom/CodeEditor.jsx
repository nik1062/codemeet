import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import { Eye } from 'lucide-react';

export default function CodeEditor({ 
  roomId = 'demo', 
  language, 
  defaultValue, 
  editorRefCallback, 
  theme = 'vs-dark', 
  vimMode = false, 
  sessionMode,
  readOnly = false 
}) {
  const editorRef = useRef(null);
  const providerRef = useRef(null);
  const bindingRef = useRef(null);
  const ydocRef = useRef(null);
  const vimModeRef = useRef(null);
  const decorationsRef = useRef([]);

  const handleEditorWillMount = (monaco) => {
    if (monaco.languages.typescript && monaco.languages.typescript.javascriptDefaults) {
      monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
        noSemanticValidation: false,
        noSyntaxValidation: false,
      });
      monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
        noSemanticValidation: false,
        noSyntaxValidation: false,
      });
    }
  };

  useEffect(() => {
    if (!editorRef.current) return;
    
    // Update readOnly status dynamically on editor instance
    editorRef.current.updateOptions({ readOnly: !!readOnly });

    // If in Practice mode, add AI code-review suggestions
    if (sessionMode !== 'Interview' && !readOnly) {
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, [
        {
          range: new window.monaco.Range(8, 1, 8, 1),
          options: {
            isWholeLine: true,
            className: 'ai-suggestion-line',
            after: {
              content: '  // AI Suggestion: Consider checking for edge cases (e.g. empty arrays)',
              inlineClassName: 'ai-ghost-text'
            }
          }
        }
      ]);
    } else {
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
    }
  }, [sessionMode, readOnly]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    if (editorRefCallback) editorRefCallback(editor);
    
    // Format on save
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (!readOnly) {
        editor.getAction('editor.action.formatDocument')?.run();
      }
    });
    
    // Initialize Yjs
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    // Connect to websocket (y-websocket shared provider)
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:1234';
    const provider = new WebsocketProvider(
      wsUrl,
      `codemeet-room-${roomId}`,
      ydoc
    );
    providerRef.current = provider;

    const ytext = ydoc.getText('monaco');

    // Bind Monaco editor to Yjs text type
    const binding = new MonacoBinding(
      ytext,
      editor.getModel(),
      new Set([editor]),
      provider.awareness
    );
    bindingRef.current = binding;
    
    updateVimMode(editor, vimMode);
  };

  const updateVimMode = (_editor, _isVimEnabled) => {
    if (vimModeRef.current) {
      vimModeRef.current.dispose();
      vimModeRef.current = null;
    }
  };

  useEffect(() => {
    if (editorRef.current) {
      updateVimMode(editorRef.current, vimMode);
    }
  }, [vimMode]);

  useEffect(() => {
    return () => {
      if (bindingRef.current) bindingRef.current.destroy();
      if (providerRef.current) providerRef.current.disconnect();
      if (ydocRef.current) ydocRef.current.destroy();
      if (vimModeRef.current) vimModeRef.current.dispose();
    };
  }, []);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {readOnly && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          background: 'rgba(245, 158, 11, 0.95)',
          color: '#0f172a',
          padding: '6px 16px',
          fontSize: '0.78rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}>
          <Eye size={15} />
          <span>OBSERVER MODE (VIEW ONLY): Your cursor and edits are disabled by the interview panel.</span>
        </div>
      )}

      <div style={{ flex: 1, position: 'relative', marginTop: readOnly ? '32px' : '0' }}>
        <Editor
          height="100%"
          theme={theme}
          language={language}
          defaultValue={defaultValue}
          beforeMount={handleEditorWillMount}
          onMount={handleEditorDidMount}
          options={{
            readOnly: !!readOnly,
            fontSize: 14,
            fontFamily: 'JetBrains Mono, monospace',
            minimap: { enabled: true },
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true },
            scrollBeyondLastLine: false,
            lineNumbersMinChars: 3,
            smoothScrolling: true,
            padding: { top: 16, bottom: 16 }
          }}
        />
      </div>
      {vimMode && (
        <div id="vim-statusbar" style={{ height: '24px', background: 'rgba(15, 16, 21, 0.9)', color: 'var(--text-secondary)', fontSize: '12px', display: 'flex', alignItems: 'center', padding: '0 16px', borderTop: '1px solid var(--border-subtle)', fontFamily: 'monospace' }}>
          -- VIM MODE ACTIVE --
        </div>
      )}
    </div>
  );
}
