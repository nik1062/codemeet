import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Play, Pause, Video as VideoIcon } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import CodeEditor from '../components/LiveRoom/CodeEditor';

export default function PlaybackPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);

  const snapshots = [
    "def two_sum(nums, target):",
    "def two_sum(nums, target):\n    hashmap = {}",
    "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):",
    "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num",
    "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]",
    "def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []"
  ];

  // Assume each snapshot corresponds to 2 seconds of video
  const SECONDS_PER_SNAPSHOT = 2;

  const handleSliderChange = (e) => {
    const newProgress = parseInt(e.target.value);
    setProgress(newProgress);
    if (videoRef.current) {
      videoRef.current.currentTime = newProgress * SECONDS_PER_SNAPSHOT;
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      if (videoRef.current) videoRef.current.play();
      const timer = setInterval(() => {
        setProgress(p => {
          if (p >= snapshots.length - 1) {
            setIsPlaying(false);
            if (videoRef.current) videoRef.current.pause();
            return p;
          }
          return p + 1;
        });
      }, SECONDS_PER_SNAPSHOT * 1000);
      return () => clearInterval(timer);
    } else {
      if (videoRef.current) videoRef.current.pause();
    }
  }, [isPlaying, snapshots.length]);

  return (
    <div style={{ padding: '2rem', color: 'white', background: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} /> Back
        </button>
        <h2 style={{ margin: 0 }}>Session DVR Replay: #{id}</h2>
      </header>

      <div style={{ flex: 1, display: 'flex', gap: '1rem', height: 'calc(100vh - 120px)' }}>
        {/* Code Player */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', background: '#1e293b', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <CodeEditor
              language="python"
              defaultValue={snapshots[progress]}
              theme="vs-dark"
              sessionMode="Replay"
            />
          </div>
          <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', background: '#0f172a', borderTop: '1px solid #334155' }}>
            <button onClick={togglePlay} style={{ background: '#6366f1', color: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <input 
              type="range" 
              min="0" 
              max={snapshots.length - 1} 
              value={progress} 
              onChange={handleSliderChange}
              style={{ flex: 1, cursor: 'pointer', accentColor: '#6366f1' }}
            />
            <span style={{ fontSize: '14px', fontFamily: 'monospace' }}>Snapshot {progress + 1} / {snapshots.length}</span>
          </div>
        </div>

        {/* Video Player */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#1e293b', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', background: '#0f172a', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <VideoIcon size={16} color="#06B6D4" /> Interview Video Feed
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'black', position: 'relative' }}>
            <video 
              ref={videoRef}
              src="https://www.w3schools.com/html/mov_bbb.mp4" 
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              muted // Muted to avoid autoplay blocks, can be unmuted by user
              controls={false}
              onTimeUpdate={() => {
                // In a real app with precise syncing, we would drive the code snapshot from the video's currentTime.
                // For this demo, the slider drives both.
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
