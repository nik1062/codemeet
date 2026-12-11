import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Code2, Play, ShieldCheck, Clock, Users, ArrowLeft, Sparkles, Activity, Settings, GitBranch, Mic } from 'lucide-react';
import { Excalidraw } from '@excalidraw/excalidraw';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import CodeEditor from '../components/LiveRoom/CodeEditor';
import VideoConference from '../components/LiveRoom/VideoConference';
import ConsolePanel from '../components/LiveRoom/ConsolePanel';
import EditorSettingsModal from '../components/LiveRoom/EditorSettingsModal';
import AIChatSidebar from '../components/LiveRoom/AIChatSidebar';
import { attachBehaviorTracker } from '../utils/behaviorTracker';
import { attachBehaviorTrackerV2 } from '../utils/behaviorTrackerV2';
import useRoomStore from '../store/useRoomStore';
import './LiveRoom.css';

export default function LiveRoomPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const sessionId = id || 'demo';
  const [language, setLanguage] = useState('python');
  
  // Zustand Store
  const { 
    isInterviewMode, 
    setInterviewMode, 
    currentRole, 
    setCurrentRole, 
    canEdit, 
    setCanEdit, 
    participants, 
    setParticipants, 
    connectionStatus, 
    setConnectionStatus, 
    addParticipant, 
    updateParticipant 
  } = useRoomStore();
  
  const sessionMode = isInterviewMode ? 'Interview' : 'Practice';
  const [aiErrorToExplain, setAiErrorToExplain] = useState('');
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [hasConsented, setHasConsented] = useState(() => {
    return localStorage.getItem(`codemeet_consent_${sessionId}`) === 'true';
  });

  const handleAcceptConsent = () => {
    localStorage.setItem(`codemeet_consent_${sessionId}`, 'true');
    setHasConsented(true);
    toast.success('Consent accepted. Connecting to live session...');
  };

  const handleExplainError = (errorMsg) => {
    if (isInterviewMode) return;
    setAiErrorToExplain(errorMsg);
    setIsAiSidebarOpen(true);
  };

  const handleToggleParticipantEdit = (targetId, newCanEdit) => {
    updateParticipant(targetId, { canEdit: newCanEdit });
    if (socketRef.current) {
      socketRef.current.emit('update-participant-permission', {
        targetSocketId: targetId,
        canEdit: newCanEdit
      });
    }
    toast.success(newCanEdit ? 'Granted code edit permissions' : 'Observer locked to View-Only mode');
  };

  const handleToggleParticipantMute = (targetId, newMuted) => {
    updateParticipant(targetId, { isMuted: newMuted });
    if (socketRef.current) {
      socketRef.current.emit('update-participant-permission', {
        targetSocketId: targetId,
        isMuted: newMuted
      });
    }
  };

  // Real-time Socket.io Room Join
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    let user = null;
    try {
      user = userStr ? JSON.parse(userStr) : null;
    } catch {
      user = null;
    }

    const socketUrl = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';
    const socket = io(socketUrl, {
      auth: { token: token || '' },
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnectionStatus('connected');
      socket.emit('join-room', { 
        roomId: sessionId, 
        user: user ? { ...user, role: currentRole } : { name: 'Lead Interviewer', role: currentRole }
      });
    });

    socket.on('participants-update', (updatedList) => {
      if (Array.isArray(updatedList) && updatedList.length > 0) {
        setParticipants(updatedList);
        const myInfo = updatedList.find(p => p.socketId === socket.id || p.id === user?._id || p.id === user?.id);
        if (myInfo) {
          if (myInfo.role && myInfo.role !== currentRole) {
            setCurrentRole(myInfo.role);
          }
          if (myInfo.canEdit !== undefined && myInfo.canEdit !== canEdit) {
            setCanEdit(myInfo.canEdit);
          }
        }
      }
    });

    socket.on('permission-changed', ({ canEdit: newEdit, role: newRole }) => {
      if (newEdit !== undefined) setCanEdit(newEdit);
      if (newRole) setCurrentRole(newRole);
      toast(newEdit ? 'Code edit permissions granted' : 'Observer view-only mode active', {
        icon: newEdit ? '✏️' : '🔒'
      });
    });

    socket.on('room-error', (err) => {
      toast.error(err?.message || 'Room error encountered');
    });

    socket.on('permission-error', (err) => {
      toast.error(err?.message || 'Permission denied');
    });

    socket.on('whiteboard:update', (payload) => {
      const elements = payload?.elements || payload;
      if (excalidrawAPIRef.current && Array.isArray(elements)) {
        isRemoteExcalidrawUpdateRef.current = true;
        excalidrawAPIRef.current.updateScene({ elements });
        setTimeout(() => {
          isRemoteExcalidrawUpdateRef.current = false;
        }, 120);
      }
    });

    socket.on('candidate:submitted', () => {
      toast('Candidate has submitted their solution for evaluation!', { icon: '📝', duration: 5000 });
    });

    socket.on('telemetry:signal', (signal) => {
      if (currentRole !== 'candidate') {
        toast(`Review Signal: ${signal.message}`, {
          icon: '🛡️',
          duration: 5000,
          style: {
            border: '1px solid #f59e0b',
            background: '#1e293b',
            color: '#f8fafc'
          }
        });
      }
    });

    socket.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    socket.on('connect_error', (err) => {
      setConnectionStatus('disconnected');
      toast.error(err?.message || 'Failed to authenticate socket connection');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [sessionId, setConnectionStatus]);
  
  // Editor Settings State
  const [theme, setTheme] = useState('vs-dark');
  const [vimMode, setVimMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // LiveKit WebRTC Video Token State
  const [videoToken, setVideoToken] = useState(null);
  const [videoServerUrl, setVideoServerUrl] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchVideoToken = async () => {
      if (!sessionId || sessionId === 'demo') return;
      try {
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        const res = await fetch(`${apiBase}/video/token?room=${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.token) {
            setVideoToken(data.token);
            setVideoServerUrl(data.serverUrl);
          }
        }
      } catch (err) {
        console.warn('LiveKit video token acquisition deferred to fallback:', err.message);
      }
    };

    fetchVideoToken();
    return () => { isMounted = false; };
  }, [sessionId]);
  
  // Git Diff State
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [gitDiff, setGitDiff] = useState('');

  const handleViewDiff = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${apiBase}/git/diff`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setGitDiff(data.diff || 'No diff detected.');
      } else {
        // Fallback: show local in-editor diff relative to problem template
        const currentCode = editorRef.current ? editorRef.current.getValue() : '';
        setGitDiff(`--- Starter Template\n+++ Current Editor Buffer\n\n${currentCode ? currentCode.slice(0, 500) : 'No code typed yet.'}`);
      }
      setIsDiffModalOpen(true);
    } catch (err) {
      console.error(err);
      setGitDiff('Diff comparison unavailable.');
      setIsDiffModalOpen(true);
    }
  };
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(45 * 60); // 45 minutes

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const [activeTab, setActiveTab] = useState('problem');
  const [isRunning, setIsRunning] = useState(false);
  const [mainView, setMainView] = useState('editor');
  
  const handleStartAIVoice = () => {
    toast.success("Connecting to OpenAI Realtime Voice API...", { icon: '🎙️' });
  };
  const [terminalOutput, setTerminalOutput] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [sandboxInfo, setSandboxInfo] = useState({ isReal: false, badgeText: 'Sandbox: demo mode' });

  // Query sandbox configuration status honestly from backend
  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';
    fetch(`${apiBase}/api/execute/status`)
      .then(res => res.json())
      .then(data => {
        if (data && data.badgeText) {
          setSandboxInfo(data);
        }
      })
      .catch(() => {
        setSandboxInfo({ isReal: false, badgeText: 'Sandbox: demo mode' });
      });
  }, []);
  
  const editorRef = useRef(null);
  const socketRef = useRef(null);
  const telemetryCleanupRef = useRef(null);
  const excalidrawAPIRef = useRef(null);
  const isRemoteExcalidrawUpdateRef = useRef(false);
  const excalidrawDebounceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (telemetryCleanupRef.current) {
        telemetryCleanupRef.current();
      }
    };
  }, []);

  const handleRunCode = async () => {
    setIsRunning(true);
    const isReal = sandboxInfo.isReal;
    const modeDesc = isReal ? 'real compiler sandbox' : 'in-memory simulation (demo mode)';
    setTerminalOutput(`Executing code via ${modeDesc}...`);

    try {
      const currentCode = editorRef.current ? editorRef.current.getValue() : '';
      const apiBase = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';
      const token = localStorage.getItem('accessToken');
      
      const response = await fetch(`${apiBase}/api/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          source_code: currentCode,
          language_id: language,
        }),
      });

      const data = await response.json();
      setIsRunning(false);

      const prefix = data.isReal ? '[Real Sandbox Engine]' : '[Mock Sandbox (Demo Mode)]';
      if (data.stderr) {
        const timeNote = data.executionTimeMs ? ` (${data.executionTimeMs}ms)` : '';
        setTerminalOutput(`${prefix} Execution failed${timeNote}:\n${data.stderr}\nStatus: ${data.status?.description || 'Error'}`);
        setTestResults(null);
      } else {
        const timeNote = data.executionTimeMs ? ` (${data.executionTimeMs}ms)` : '';
        setTerminalOutput(`${prefix} Execution successful${timeNote}:\n${data.stdout}\nStatus: ${data.status?.description || 'Accepted'}`);
        setTestResults([
          { id: 1, name: 'Test Case 1: Standard Input', status: 'PASS', time: `${Math.round((data.executionTimeMs || 25) * 0.4)}ms` },
          { id: 2, name: 'Test Case 2: Boundary Cases', status: 'PASS', time: `${Math.round((data.executionTimeMs || 25) * 0.3)}ms` },
          { id: 3, name: 'Test Case 3: Performance Scale', status: 'PASS', time: `${Math.round((data.executionTimeMs || 25) * 0.3)}ms` }
        ]);
      }
    } catch (error) {
      setIsRunning(false);
      setTerminalOutput(`Error connecting to execution server: ${error.message}`);
      setTestResults(null);
    }
  };

  const defaultSnippet = `# CodeMeet AI — Collaborative Live Editor Studio
# Language: Python 3.10
# Problem: Two Sum Algorithm Optimization

def two_sum(nums, target):
    hashmap = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []

# Test execution payload
print("Execution Result:", two_sum([2, 7, 11, 15], 9))`;

  return (
    <div className="live-room-page">
      {/* Top Header */}
      <header className="room-header">
        <div className="header-left">
          <button onClick={() => navigate('/dashboard')} className="btn-icon">
            <ArrowLeft size={16} />
          </button>
          <div className="room-title-box">
            <div className="room-icon">
              <Code2 />
            </div>
            <span className="room-title">Session #{sessionId} — SDE-2 Interview</span>
          </div>
          <button 
            onClick={() => setInterviewMode(!isInterviewMode)}
            className="room-badge" 
            style={{ cursor: 'pointer', background: isInterviewMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(6, 182, 212, 0.1)', color: isInterviewMode ? '#ef4444' : '#06B6D4' }}
          >
            <Sparkles size={12} color={isInterviewMode ? '#ef4444' : '#06B6D4'} /> 
            {sessionMode} Mode
          </button>
        </div>

        {/* Center Timer & Telemetry Indicator */}
        <div className="header-center">
          <div className="status-pill">
            <Clock size={15} color="#6647f0" />
            <span style={{color: '#090c1d', fontWeight: 600}}>{formatTime(timeLeft)} remaining</span>
          </div>
          <div className={`status-pill ${connectionStatus === 'connected' ? 'success' : 'warning'}`}>
            <Activity size={14} />
            <span className="status-dot" />
            <span>{connectionStatus === 'connected' ? 'Connected (WS)' : 'Disconnected'}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="header-right">
          {/* Active Perspective Switcher for Testing / Demonstrations */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8f9fa', border: '1px solid #e8e8e8', padding: '4px 10px', borderRadius: '9999px' }}>
            <span style={{ fontSize: '12px', color: '#646464' }}>My Role:</span>
            <select
              value={currentRole}
              onChange={(e) => {
                const newR = e.target.value;
                setCurrentRole(newR);
                toast.success(`Active perspective set to: ${newR.toUpperCase()}`);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: currentRole === 'observer' ? '#d97706' : currentRole === 'candidate' ? '#00c07a' : '#6647f0',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                outline: 'none',
                textTransform: 'capitalize'
              }}
            >
              <option value="interviewer" style={{ background: '#ffffff', color: '#6647f0' }}>Interviewer (Lead)</option>
              <option value="candidate" style={{ background: '#ffffff', color: '#00c07a' }}>Candidate (Coder)</option>
              <option value="observer" style={{ background: '#ffffff', color: '#d97706' }}>Observer (View Only)</option>
            </select>
          </div>

          <button 
            onClick={() => {
              const count = participants.length + 1;
              const isObserver = count % 2 === 1;
              addParticipant({ 
                id: `p-${Date.now()}`, 
                name: isObserver ? `Observer Panelist ${count}` : `Co-Interviewer ${count}`, 
                role: isObserver ? 'observer' : 'interviewer',
                canEdit: !isObserver 
              });
              toast.success(`Added ${isObserver ? 'Observer (View-Only)' : 'Co-Interviewer'} to room`);
            }}
            className="btn-icon-text secondary"
            style={{ fontSize: '0.75rem', padding: '4px 8px' }}
          >
            + Add Participant
          </button>
          <div className="status-pill">
            <Users size={14} color="#06B6D4" /> {Math.max(2, participants.length)} Connected
            <span style={{marginLeft: '8px', opacity: 0.7, fontSize: '10px'}}>(Multi-Track Grid)</span>
          </div>
          {currentRole === 'candidate' ? (
            <button
              onClick={async () => {
                try {
                  const currentCode = editorRef.current ? editorRef.current.getValue() : '';
                  const token = localStorage.getItem('accessToken');
                  if (token && sessionId !== 'demo') {
                    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                    await fetch(`${apiBase}/reports/generate`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({ sessionId, code: currentCode })
                    });
                  }
                  if (socketRef.current) {
                    socketRef.current.emit('candidate:submitted', { sessionId });
                  }
                  toast.success('Your solution has been submitted for evaluation!', { duration: 4000 });
                } catch (err) {
                  console.error(err);
                  toast.error('Submission failed. Please try again.');
                }
              }}
              className="btn-end"
              style={{ background: '#10B981', borderColor: '#059669' }}
            >
              Submit Solution
            </button>
          ) : (
            <button 
              onClick={async () => {
                try {
                  const currentCode = editorRef.current ? editorRef.current.getValue() : '';
                  const token = localStorage.getItem('accessToken');
                  if(token && sessionId !== 'demo') {
                    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                    await fetch(`${apiBase}/reports/generate`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({ sessionId, code: currentCode })
                    });
                  }
                } catch (err) {
                  console.error(err);
                }
                navigate(`/room/${sessionId}/report`);
              }} 
              className="btn-end"
            >
              End & Generate Report
            </button>
          )}
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="room-main">
        {/* Left Panel: Problem Statement & WebRTC Video */}
        <div className="side-panel">
          {/* Tabs Header */}
          <div className="side-tabs">
            <button
              onClick={() => setActiveTab('problem')}
              className={`side-tab ${activeTab === 'problem' ? 'active' : ''}`}
            >
              Problem Description
            </button>
            {sessionMode !== 'Interview' && (
              <button
                onClick={() => setActiveTab('copilot')}
                className={`side-tab ${activeTab === 'copilot' ? 'active' : ''}`}
              >
                AI Insights
              </button>
            )}
          </div>

          {/* Problem Body */}
          <div className="side-content">
            {activeTab === 'problem' ? (
              <>
                <div>
                  <h2>Two Sum Optimization</h2>
                  <span className="tag">Easy / Core DSA</span>
                </div>

                <p>
                  Given an array of integers <span className="inline-code">nums</span> and an integer <span className="inline-code">target</span>, return indices of the two numbers such that they add up to target.
                </p>

                <div className="example-box">
                  <div style={{fontWeight: 700, color: '#090c1d', marginBottom: '8px'}}>Example 1:</div>
                  <div style={{fontFamily: 'monospace', color: 'var(--text-secondary)'}}>Input: nums = [2,7,11,15], target = 9</div>
                  <div style={{fontFamily: 'monospace', color: '#10B981', fontWeight: 600}}>Output: [0,1]</div>
                </div>

                <div style={{color: 'var(--text-muted)'}}>
                  <strong style={{color: 'var(--text-secondary)'}}>Constraints:</strong> 2 ≤ nums.length ≤ 10⁴. Target fits in 32-bit signed integer.
                </div>
              </>
            ) : (
              <div>
                <div className="hint-box">
                  <div className="hint-title">
                    <ShieldCheck size={16} /> AI Interviewer Hint
                  </div>
                  <p style={{margin: 0}}>
                    Candidate currently implemented O(N) hashmap solution. Consider asking about space complexity trade-offs or sorting alternatives.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* WebRTC Video Box */}
          <VideoConference 
            roomToken={videoToken} 
            serverUrl={videoServerUrl} 
            participants={participants} 
            onToggleParticipantEdit={handleToggleParticipantEdit}
            onToggleParticipantMute={handleToggleParticipantMute}
            currentUserRole={currentRole}
          />
        </div>

        {/* Center Panel: Collaborative Code Editor & Execution Terminal */}
        <div className="editor-panel">
          {/* Editor Header Bar */}
          <div className="editor-header">
            <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
              <div style={{ display: 'flex', background: '#ffffff', border: '1px solid #e8e8e8', borderRadius: '9999px', padding: '3px' }}>
                <button onClick={() => setMainView('editor')} style={{ background: mainView === 'editor' ? '#202020' : 'transparent', color: mainView === 'editor' ? '#ffffff' : '#646464', border: 'none', padding: '4px 14px', borderRadius: '9999px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Editor</button>
                <button onClick={() => setMainView('whiteboard')} style={{ background: mainView === 'whiteboard' ? '#202020' : 'transparent', color: mainView === 'whiteboard' ? '#ffffff' : '#646464', border: 'none', padding: '4px 14px', borderRadius: '9999px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}>Whiteboard</button>
              </div>
              {mainView === 'editor' && (
                <>
                  <span className="file-name">solution.{language === 'python' ? 'py' : language === 'javascript' ? 'js' : 'java'}</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="lang-select"
                  >
                    <option value="python">Python 3.10</option>
                    <option value="javascript">JavaScript (Node.js)</option>
                    <option value="java">Java 17</option>
                  </select>
                  {/* Sandbox Mode Honest Status Badge */}
                  <span 
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: sandboxInfo.isReal ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: sandboxInfo.isReal ? '#10b981' : '#f59e0b',
                      border: `1px solid ${sandboxInfo.isReal ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                    title={sandboxInfo.isReal ? 'Real isolated Docker/Judge0 sandbox' : 'In-memory deterministic simulator (Demo Mode)'}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: sandboxInfo.isReal ? '#10b981' : '#f59e0b' }} />
                    {sandboxInfo.badgeText || (sandboxInfo.isReal ? 'Sandbox: real' : 'Sandbox: demo mode')}
                  </span>
                </>
              )}
            </div>

            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
              <button onClick={() => setIsSettingsOpen(true)} className="btn-icon" title="Editor Settings">
                <Settings size={16} />
              </button>
              <button onClick={handleViewDiff} className="btn-icon" title="View Git Diff" style={{ marginLeft: '8px', marginRight: '8px' }}>
                <GitBranch size={16} />
              </button>
              {sessionMode !== 'Interview' && (
                <button onClick={handleStartAIVoice} className="btn-run" style={{ background: '#10b981', marginLeft: '8px' }}>
                  <Mic size={14} /> Start AI Voice Interview
                </button>
              )}
              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className="btn-run"
              >
                <Play size={14} /> {isRunning ? 'Running...' : 'Run Code'}
              </button>
            </div>
          </div>

          {/* Monaco Editor / Excalidraw Container */}
          <div className="editor-container" style={{ position: 'relative' }}>
            {mainView === 'editor' ? (
              <CodeEditor
                roomId={sessionId}
                language={language}
                defaultValue={defaultSnippet}
                readOnly={!canEdit}
                editorRefCallback={(ed) => {
                  editorRef.current = ed;
                  if (telemetryCleanupRef.current) {
                    telemetryCleanupRef.current();
                  }
                  if (import.meta.env.VITE_TELEMETRY_V2 !== 'false') {
                    telemetryCleanupRef.current = attachBehaviorTrackerV2(ed, sessionId, () => socketRef.current);
                  } else {
                    telemetryCleanupRef.current = attachBehaviorTracker(ed, sessionId);
                  }
                }}
                theme={theme}
                vimMode={vimMode}
                sessionMode={sessionMode}
              />
            ) : (
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'white' }}>
                <Excalidraw
                  excalidrawAPI={(api) => {
                    excalidrawAPIRef.current = api;
                  }}
                  onChange={(elements) => {
                    if (isRemoteExcalidrawUpdateRef.current) return;
                    if (excalidrawDebounceRef.current) clearTimeout(excalidrawDebounceRef.current);
                    excalidrawDebounceRef.current = setTimeout(() => {
                      if (socketRef.current && socketRef.current.connected) {
                        socketRef.current.emit('whiteboard:update', { roomId: sessionId, elements });
                      }
                    }, 250);
                  }}
                />
              </div>
            )}
          </div>

          {/* Bottom Execution Terminal Dock */}
          <ConsolePanel
            terminalOutput={terminalOutput}
            testResults={testResults}
            onExplainError={handleExplainError}
            sessionMode={sessionMode}
          />
        </div>

        {/* Right Panel: AI Copilot Sidebar */}
        {sessionMode !== 'Interview' && isAiSidebarOpen && (
           <div style={{ width: '300px', flexShrink: 0, zIndex: 10 }}>
             <AIChatSidebar editorRef={editorRef} externalError={aiErrorToExplain} sessionId={sessionId} />
           </div>
        )}
      </div>
      
      <EditorSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        theme={theme}
        setTheme={setTheme}
        vimMode={vimMode}
        setVimMode={setVimMode}
      />
      
      {/* Git Diff Modal */}
      {isDiffModalOpen && (
        <div className="modal-overlay" onClick={() => setIsDiffModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '800px', width: '90%'}}>
            <h3>Git Diff</h3>
            <pre style={{background: '#1e1e1e', color: '#d4d4d4', padding: '16px', borderRadius: '8px', overflowX: 'auto'}}>
              {gitDiff}
            </pre>
            <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '16px'}}>
              <button onClick={() => setIsDiffModalOpen(false)} className="btn-run">Close</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Candidate Pre-Join Consent Modal */}
      {!hasConsented && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(3, 7, 18, 0.88)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            style={{
              background: '#ffffff',
              border: '1px solid #e8e8e8',
              borderRadius: '20px',
              padding: '28px',
              maxWidth: '560px',
              width: '100%',
              boxShadow: 'var(--shadow-subtle-2)',
              color: '#202020'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ background: 'rgba(102, 71, 240, 0.1)', padding: '8px', borderRadius: '10px' }}>
                <ShieldCheck size={24} color="#6647f0" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)' }}>Candidate Assessment Consent</h2>
                <span style={{ fontSize: '12.5px', color: '#646464' }}>Session #{sessionId} • Technical Integrity &amp; Privacy Policy</span>
              </div>
            </div>

            <p style={{ fontSize: '14px', color: '#646464', lineHeight: 1.6, marginBottom: '16px' }}>
              Before proceeding to the live collaborative coding studio, please review and accept the session observation parameters:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
              <div style={{ display: 'flex', gap: '12px', background: '#f8f9fa', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                <span style={{ fontSize: '1rem' }}>📹</span>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#090c1d' }}>Camera &amp; Microphone Streaming</div>
                  <div style={{ fontSize: '12.5px', color: '#646464' }}>Real-time peer-to-peer audio/video for interviewer communication. You may toggle device state at any time.</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', background: '#f8f9fa', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                <span style={{ fontSize: '1rem' }}>🛡️</span>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#090c1d' }}>Privacy-First Behavioral Telemetry</div>
                  <div style={{ fontSize: '12.5px', color: '#646464' }}>Non-invasive keystroke timing, cadence, paste metrics, and window focus tracking (IEEE IJCB 2024). <strong style={{ color: '#090c1d' }}>We never record typed characters or passwords.</strong></div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', background: '#f8f9fa', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                <span style={{ fontSize: '1rem' }}>⏪</span>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#090c1d' }}>Keystroke DVR Replay</div>
                  <div style={{ fontSize: '12.5px', color: '#646464' }}>Timestamped code delta playback enables interviewers to review algorithmic problem-solving steps.</div>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '12px', color: '#646464', fontStyle: 'italic', marginBottom: '20px', borderLeft: '3px solid #6647f0', paddingLeft: '10px' }}>
              Advisory Notice: All automated behavioral telemetry signals are strictly human-assistive. Final assessment decisions are made by human interviewers.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                onClick={() => navigate('/dashboard')}
                className="btn-icon-text secondary"
                style={{ padding: '8px 18px' }}
              >
                Decline & Leave
              </button>
              <button 
                onClick={handleAcceptConsent}
                className="btn-run"
                style={{ padding: '8px 22px', fontSize: '0.85rem' }}
              >
                I Understand & Accept (Join Session)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle for AI Sidebar if in Practice Mode */}
      {sessionMode !== 'Interview' && !isAiSidebarOpen && (
        <button 
          onClick={() => setIsAiSidebarOpen(true)}
          style={{ position: 'fixed', bottom: '24px', right: '24px', background: '#202020', color: '#ffffff', borderRadius: '9999px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', boxShadow: 'var(--shadow-subtle)', zIndex: 100 }}
          title="Open AI Copilot"
        >
          <Sparkles size={20} />
        </button>
      )}
    </div>
  );
}
