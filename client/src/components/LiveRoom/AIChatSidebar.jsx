import React, { useState, useEffect } from 'react';
import { Send, Bot, Loader2 } from 'lucide-react';
import { sendAIChatMessage } from '../../api/ai';

export default function AIChatSidebar({ editorRef, externalError, sessionId }) {
  const [messages, setMessages] = useState([{
    id: 1,
    sender: 'ai',
    text: 'Hello! I am your CodeMeet AI assistant. How can I help you today?'
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (externalError) {
      handleExternalError(externalError);
    }
  }, [externalError]);

  const handleExternalError = async (errorMsg) => {
    const userMessage = { id: Date.now(), sender: 'user', text: `Please explain this error:\n${errorMsg}` };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    let codeContext = '';
    if (editorRef && editorRef.current) {
      codeContext = editorRef.current.getValue();
    }

    try {
      const res = await sendAIChatMessage({
        prompt: `Explain this error in detail and suggest how to fix it: ${errorMsg}`,
        code: codeContext,
        sessionId: sessionId || 'demo'
      });
      const aiResponse = {
        id: Date.now() + 1,
        sender: 'ai',
        text: res.reply || res.data?.reply || 'Error analyzing code snippet.'
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, sender: 'ai', text: `Error connecting to AI: ${err.message}` }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    let codeContext = '';
    if (editorRef && editorRef.current) {
      codeContext = editorRef.current.getValue();
    }

    try {
      const res = await sendAIChatMessage({
        prompt: currentInput,
        code: codeContext,
        sessionId: sessionId || 'demo'
      });
      const aiResponse = {
        id: Date.now() + 1,
        sender: 'ai',
        text: res.reply || res.data?.reply || 'Could not generate AI response.'
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, sender: 'ai', text: `Error connecting to AI: ${err.message}` }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-subtle)' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Bot size={18} color="#6366F1" />
        <h3 style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)' }}>AI Copilot</h3>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
            {msg.sender === 'ai' && <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '6px', borderRadius: '50%' }}><Bot size={14} color="#6366F1" /></div>}
            <div style={{ 
              background: msg.sender === 'user' ? '#6366F1' : 'var(--bg-tertiary)', 
              color: 'white', 
              padding: '10px 14px', 
              borderRadius: '8px',
              fontSize: '13px',
              lineHeight: '1.5',
              whiteSpace: 'pre-wrap',
              border: msg.sender === 'ai' ? '1px solid var(--border-subtle)' : 'none'
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '6px', borderRadius: '50%' }}><Bot size={14} color="#6366F1" /></div>
            <div style={{ color: 'var(--text-secondary)' }}><Loader2 size={14} className="animate-spin" /></div>
          </div>
        )}
      </div>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '8px' }}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask AI a question..."
          style={{ flex: 1, background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', borderRadius: '6px', padding: '8px 12px', color: 'white', outline: 'none' }}
        />
        <button onClick={handleSend} disabled={isLoading || !input.trim()} style={{ background: '#6366F1', border: 'none', borderRadius: '6px', width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: (isLoading || !input.trim()) ? 0.5 : 1 }}>
          <Send size={16} color="white" />
        </button>
      </div>
    </div>
  );
}
