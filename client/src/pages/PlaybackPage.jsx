import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Video as VideoIcon, 
  Activity, 
  Volume2, 
  VolumeX, 
  Layers, 
  Code2,
  Pin,
  Trash2,
  Plus
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import CodeEditor from '../components/LiveRoom/CodeEditor';
import toast from 'react-hot-toast';
import apiClient from '../api/client';

// 12 Realistic historical keystroke evolution snapshots for the assessment
const EVOLUTION_SNAPSHOTS = [
  {
    timeSec: 0,
    label: "Session Start",
    code: "# Two Sum Optimization Assessment\n# Candidate joined. Setting up function boilerplate...",
    event: "Candidate connected to room"
  },
  {
    timeSec: 15,
    label: "Function Signature",
    code: "def two_sum(nums, target):\n    # Initial linear search thought\n    pass",
    event: "Drafting function signature"
  },
  {
    timeSec: 40,
    label: "Brute Force Draft",
    code: "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]",
    event: "Implemented O(N²) brute force"
  },
  {
    timeSec: 65,
    label: "Interviewer Prompt",
    code: "def two_sum(nums, target):\n    # Interviewer: Can we optimize time to O(N)?\n    # Candidate: Yes, using a hash map for O(1) complements.\n    pass",
    event: "Discussion on Big-O trade-offs"
  },
  {
    timeSec: 85,
    label: "Hash Map Initialization",
    code: "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):",
    event: "Refactoring to single-pass Hash Map"
  },
  {
    timeSec: 110,
    label: "Complement Calculation",
    code: "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]",
    event: "Calculated complement difference"
  },
  {
    timeSec: 135,
    label: "Hash Map Insertion",
    code: "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []",
    event: "Populated hash lookup table"
  },
  {
    timeSec: 155,
    label: "Test Invocation",
    code: "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []\n\n# Verification test cases\nprint(two_sum([2, 7, 11, 15], 9)) # Output: [0, 1]",
    event: "Local test run executed"
  },
  {
    timeSec: 180,
    label: "Edge Case Handling",
    code: "def two_sum(nums, target):\n    \"\"\"\n    Returns indices of two numbers that add up to target.\n    Time Complexity: O(N) single pass\n    Space Complexity: O(N) aux hashmap\n    \"\"\"\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))",
    event: "Docstring and complexity annotations added"
  }
];

const TIMELINE_FLAGS = [
  { timeSec: 42, type: 'anomaly', label: 'Window Blur (2.1s)' },
  { timeSec: 112, type: 'paste', label: 'Paste Detected (48 chars)' }
];

export default function PlaybackPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const sessionId = id || '204';

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef = useRef(null);
  const totalDurationSec = 180; // 3 minutes full session
  const [snapshots, setSnapshots] = useState(EVOLUTION_SNAPSHOTS);
  const [recordingUrl, setRecordingUrl] = useState('https://www.w3schools.com/html/mov_bbb.mp4');

  const [activeSidebarTab, setActiveSidebarTab] = useState('events'); // 'events' | 'notes'
  const [interviewerNotes, setInterviewerNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(`codemeet_notes_${sessionId}`);
      return saved ? JSON.parse(saved) : [
        { id: 'n-1', timeSec: 40, text: 'Candidate demonstrated O(N²) brute force before optimizing.', author: 'Lead Interviewer', timestamp: Date.now() - 3600000 },
        { id: 'n-2', timeSec: 110, text: 'Clean complement computation in single-pass hashmap.', author: 'Lead Interviewer', timestamp: Date.now() - 1800000 }
      ];
    } catch {
      return [];
    }
  });
  const [newNoteText, setNewNoteText] = useState('');

  useEffect(() => {
    if (!id || id === 'demo' || id === '204') return;
    apiClient
      .get(`/sessions/${id}/playback`)
      .then((res) => {
        const data = res.data || res;
        if (Array.isArray(data.snapshots) && data.snapshots.length > 0) {
          setSnapshots(data.snapshots);
        }
        if (Array.isArray(data.notes) && data.notes.length > 0) {
          setInterviewerNotes(data.notes.map((n, idx) => ({ ...n, id: n._id || `db-${idx}` })));
        }
        if (data.recordingUrl) {
          setRecordingUrl(data.recordingUrl);
        }
      })
      .catch(() => {});
  }, [id]);

  const handleAddNote = async (e) => {
    e?.preventDefault();
    if (!newNoteText.trim()) return;
    const newNote = {
      id: `note-${Date.now()}`,
      timeSec: Math.round(currentTimeSec),
      text: newNoteText.trim(),
      author: 'Lead Interviewer',
      timestamp: Date.now()
    };
    const updated = [...interviewerNotes, newNote].sort((a, b) => a.timeSec - b.timeSec);
    setInterviewerNotes(updated);
    try {
      localStorage.setItem(`codemeet_notes_${sessionId}`, JSON.stringify(updated));
    } catch {}
    if (id && id !== 'demo' && id !== '204') {
      try {
        await apiClient.post(`/sessions/${id}/playback/notes`, {
          timeSec: newNote.timeSec,
          text: newNote.text
        });
      } catch {
        // local cache remains intact
      }
    }
    setNewNoteText('');
    toast.success(`Note pinned at ${formatTimestamp(newNote.timeSec)}`);
  };

  const handleDeleteNote = (id) => {
    const updated = interviewerNotes.filter(n => n.id !== id);
    setInterviewerNotes(updated);
    try {
      localStorage.setItem(`codemeet_notes_${sessionId}`, JSON.stringify(updated));
    } catch {}
    toast.success('Note removed from timeline');
  };

  // Find active snapshot based on currentTimeSec
  const currentSnapshot = snapshots.slice().reverse().find(s => currentTimeSec >= s.timeSec) || snapshots[0];

  // Scrub slider handler
  const handleScrubberChange = (e) => {
    const newSec = parseFloat(e.target.value);
    setCurrentTimeSec(newSec);
    if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
      videoRef.current.currentTime = (newSec / totalDurationSec) * videoRef.current.duration;
    }
  };

  const jumpToTime = (sec) => {
    setCurrentTimeSec(sec);
    if (videoRef.current && Number.isFinite(videoRef.current.duration)) {
      videoRef.current.currentTime = (sec / totalDurationSec) * videoRef.current.duration;
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Synchronized playback ticker
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      if (videoRef.current) {
        videoRef.current.playbackRate = playbackSpeed;
        videoRef.current.play().catch(() => {});
      }
      const tickRateMs = 100;
      interval = setInterval(() => {
        setCurrentTimeSec(prev => {
          const next = prev + (0.1 * playbackSpeed);
          if (next >= totalDurationSec) {
            setIsPlaying(false);
            if (videoRef.current) videoRef.current.pause();
            return totalDurationSec;
          }
          return next;
        });
      }, tickRateMs);
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackSpeed, totalDurationSec]);

  const formatTimestamp = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ padding: '24px 32px', color: '#202020', background: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-inter)' }}>
      {/* Top Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button 
            onClick={() => navigate('/dashboard')} 
            className="btn-ghost"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#090c1d', fontFamily: 'var(--font-plus-jakarta-sans)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code2 size={20} color="#6647f0" /> Keystroke &amp; Video DVR Time-Travel Replay: #{sessionId}
            </h2>
            <span style={{ fontSize: '13px', color: '#646464' }}>
              Full-fidelity character delta reconstruction synchronized with WebRTC candidate recording
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="status-pill status-pill-done">
            Sync Ratio: 1:1 Deterministic
          </span>
        </div>
      </header>

      {/* Main Studio View */}
      <div style={{ flex: 1, display: 'flex', gap: '16px', height: 'calc(100vh - 170px)' }}>
        {/* Left: Code Keystroke Replay View */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', background: '#ffffff', borderRadius: '16px', border: '1px solid #e8e8e8', overflow: 'hidden' }}>
          <div style={{ padding: '10px 16px', background: '#f8f9fa', borderBottom: '1px solid #e8e8e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#090c1d', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={14} color="#0091ff" /> solution.py • Snapshot #{EVOLUTION_SNAPSHOTS.indexOf(currentSnapshot) + 1}: {currentSnapshot.label}
            </span>
            <span style={{ fontSize: '12px', color: '#646464', fontFamily: 'var(--font-sometype-mono)' }}>
              {formatTimestamp(currentTimeSec)} / {formatTimestamp(totalDurationSec)}
            </span>
          </div>

          <div style={{ flex: 1, position: 'relative' }}>
            <CodeEditor
              language="python"
              defaultValue={currentSnapshot.code}
              theme="light"
              sessionMode="Replay"
              readOnly={true}
            />
          </div>

          {/* Unified Timeline & Control Bar */}
          <div style={{ padding: '14px 20px', background: '#f8f9fa', borderTop: '1px solid #e8e8e8', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Timeline Slider with Telemetry Dots */}
            <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
              <input 
                type="range" 
                min="0" 
                max={totalDurationSec} 
                step="0.5"
                value={currentTimeSec} 
                onChange={handleScrubberChange}
                style={{ width: '100%', cursor: 'pointer', accentColor: '#6366f1', height: '6px' }}
              />

              {/* Anomaly markers on scrubber */}
              {TIMELINE_FLAGS.map((f, idx) => {
                const pct = (f.timeSec / totalDurationSec) * 100;
                return (
                  <div 
                    key={idx}
                    title={`${f.label} at ${formatTimestamp(f.timeSec)}`}
                    onClick={() => jumpToTime(f.timeSec)}
                    style={{
                      position: 'absolute',
                      left: `${pct}%`,
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: f.type === 'paste' ? '#f59e0b' : '#ef4444',
                      cursor: 'pointer',
                      boxShadow: '0 0 6px rgba(0,0,0,0.8)',
                      zIndex: 10
                    }}
                  />
                );
              })}

              {/* Interviewer Note Pins on Scrubber */}
              {interviewerNotes.map((note) => {
                const pct = (note.timeSec / totalDurationSec) * 100;
                return (
                  <div 
                    key={note.id}
                    title={`📌 [Note @ ${formatTimestamp(note.timeSec)}]: ${note.text}`}
                    onClick={() => jumpToTime(note.timeSec)}
                    style={{
                      position: 'absolute',
                      left: `${pct}%`,
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#06B6D4',
                      border: '2px solid white',
                      cursor: 'pointer',
                      boxShadow: '0 0 8px rgba(6,182,212,0.9)',
                      zIndex: 12
                    }}
                  />
                );
              })}
            </div>

            {/* Playback Controls Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button 
                  onClick={togglePlay} 
                  style={{ background: '#202020', color: '#ffffff', border: 'none', width: '36px', height: '36px', borderRadius: '9999px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  title={isPlaying ? "Pause Playback" : "Play Replay"}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: '2px' }} />}
                </button>
                <button 
                  onClick={() => jumpToTime(0)} 
                  style={{ background: '#ffffff', color: '#202020', border: '1px solid #e8e8e8', width: '32px', height: '32px', borderRadius: '9999px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  title="Rewind to Start"
                >
                  <RotateCcw size={14} />
                </button>
                <span style={{ fontSize: '13px', fontFamily: 'var(--font-sometype-mono)', fontWeight: 600, color: '#090c1d', marginLeft: '6px' }}>
                  {formatTimestamp(currentTimeSec)} <span style={{ color: '#838383' }}>/ {formatTimestamp(totalDurationSec)}</span>
                </span>
              </div>

              {/* Speed Multipliers */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#646464', marginRight: '4px' }}>Speed:</span>
                {[0.5, 1, 2, 5].map(speed => (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    style={{
                      background: playbackSpeed === speed ? '#202020' : '#ffffff',
                      color: playbackSpeed === speed ? '#ffffff' : '#202020',
                      border: '1px solid #e8e8e8',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Synced Video Feed & Telemetry Event Log */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Synchronized Video Stream Box */}
          <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e8e8e8', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '10px 16px', background: '#f8f9fa', borderBottom: '1px solid #e8e8e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#090c1d', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <VideoIcon size={15} color="#0091ff" /> Synced Interview Video Track
              </span>
              <button 
                onClick={() => {
                  setIsMuted(!isMuted);
                  if (videoRef.current) videoRef.current.muted = !isMuted;
                }}
                style={{ background: 'transparent', border: 'none', color: isMuted ? '#94a3b8' : '#10b981', cursor: 'pointer', padding: 0 }}
                title={isMuted ? "Unmute Audio" : "Mute Audio"}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>

            <div style={{ height: '220px', background: 'black', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video 
                ref={videoRef}
                src={recordingUrl} 
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                muted={isMuted}
                controls={false}
              />
              <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(0,0,0,0.65)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem', color: '#10b981', fontWeight: 600 }}>
                ● Synced to Scrubber ({playbackSpeed}x)
              </div>
            </div>
          </div>

          {/* Timestamped Timeline Activity Log & Interviewer Pinned Notes */}
          <div style={{ flex: 1, background: '#ffffff', borderRadius: '16px', border: '1px solid #e8e8e8', padding: '14px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Sidebar View Tabs */}
            <div style={{ display: 'flex', background: '#f8f9fa', borderRadius: '9999px', padding: '4px', border: '1px solid #e8e8e8', marginBottom: '12px' }}>
              <button 
                onClick={() => setActiveSidebarTab('events')}
                style={{
                  flex: 1,
                  background: activeSidebarTab === 'events' ? '#202020' : 'transparent',
                  color: activeSidebarTab === 'events' ? '#ffffff' : '#646464',
                  border: 'none',
                  padding: '6px 10px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px'
                }}
              >
                <Activity size={13} /> Events ({EVOLUTION_SNAPSHOTS.length})
              </button>
              <button 
                onClick={() => setActiveSidebarTab('notes')}
                style={{
                  flex: 1,
                  background: activeSidebarTab === 'notes' ? '#202020' : 'transparent',
                  color: activeSidebarTab === 'notes' ? '#ffffff' : '#646464',
                  border: 'none',
                  padding: '6px 10px',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px'
                }}
              >
                <Pin size={13} /> Pinned Notes ({interviewerNotes.length})
              </button>
            </div>

            {activeSidebarTab === 'events' ? (
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                {EVOLUTION_SNAPSHOTS.map((snap, idx) => {
                  const isPassed = currentTimeSec >= snap.timeSec;
                  return (
                    <div
                      key={idx}
                      onClick={() => jumpToTime(snap.timeSec)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        background: isPassed ? 'rgba(102, 71, 240, 0.08)' : '#f8f9fa',
                        borderLeft: `3px solid ${isPassed ? '#6647f0' : '#d4d4d4'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '12.5px',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: isPassed ? '#090c1d' : '#646464' }}>
                          {snap.label}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#838383' }}>
                          {snap.event}
                        </div>
                      </div>
                      <span style={{ fontSize: '11.5px', color: isPassed ? '#6647f0' : '#838383', fontFamily: 'var(--font-sometype-mono)', fontWeight: 600 }}>
                        {formatTimestamp(snap.timeSec)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Form to Pin Note at Current Timestamp */}
                <form onSubmit={handleAddNote} style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  <input 
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder={`Note at ${formatTimestamp(currentTimeSec)}...`}
                    style={{
                      flex: 1,
                      background: '#ffffff',
                      border: '1px solid #d4d4d4',
                      borderRadius: '9px',
                      padding: '7px 10px',
                      color: '#202020',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ padding: '7px 14px', fontSize: '12.5px' }}
                  >
                    <Plus size={14} /> Pin
                  </button>
                </form>

                {/* Notes List */}
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                  {interviewerNotes.map((note) => (
                    <div 
                      key={note.id}
                      style={{
                        background: 'rgba(6, 182, 212, 0.08)',
                        borderLeft: '3px solid #06b6d4',
                        borderRadius: '6px',
                        padding: '8px 10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button
                          onClick={() => jumpToTime(note.timeSec)}
                          style={{
                            background: 'rgba(6, 182, 212, 0.15)',
                            border: 'none',
                            color: '#38bdf8',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            fontFamily: 'monospace',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}
                          title="Jump player to note timestamp"
                        >
                          <Pin size={10} /> {formatTimestamp(note.timeSec)}
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '2px',
                            opacity: 0.7
                          }}
                          title="Delete note"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#e2e8f0', lineHeight: 1.4 }}>
                        {note.text}
                      </span>
                    </div>
                  ))}
                  {interviewerNotes.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.75rem', marginTop: '20px' }}>
                      No interviewer notes pinned yet. Pause or scrub to any second to pin an observation.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
