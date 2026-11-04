import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Eye, 
  Edit3, 
  Shield, 
  UserCheck, 
  Monitor, 
  AlertTriangle,
  RefreshCw,
  Code
} from 'lucide-react';
import {
  LiveKitRoom,
  VideoConference as LiveKitVideoConference,
  RoomAudioRenderer,
  ControlBar,
} from '@livekit/components-react';
import '@livekit/components-styles';

export default function VideoConference({ 
  roomToken, 
  serverUrl, 
  participants = [], 
  onToggleParticipantEdit,
  onToggleParticipantMute,
  currentUserRole = 'interviewer'
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isCodeOnlyMode, setIsCodeOnlyMode] = useState(false);
  const [permissionError, setPermissionError] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [liveKitFailed, setLiveKitFailed] = useState(false);

  const localVideoRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize or toggle local media stream via browser getUserMedia
  const initLocalMedia = async () => {
    try {
      setPermissionError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Media devices API not supported in this environment');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      streamRef.current = stream;
      setLocalStream(stream);
      setIsCodeOnlyMode(false);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Webcam/Mic access unavailable, continuing in Code-Only mode:', err.message);
      setPermissionError(
        err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
          ? 'Camera/Mic permission denied by browser.'
          : 'No camera or microphone device detected.'
      );
      setIsCodeOnlyMode(true);
      setIsVideoOff(true);
      setIsMuted(true);
    }
  };

  useEffect(() => {
    // Attempt device initialization in fallback mode if not explicitly in code-only mode
    if (!roomToken || !serverUrl) {
      initLocalMedia();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [roomToken, serverUrl]);

  // Handle local video mute/unmute
  useEffect(() => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoOff;
      }
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isMuted;
      }
    }
  }, [isVideoOff, isMuted]);

  // Attach local stream to video ref whenever localStream updates
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, isVideoOff]);

  // If LiveKit is available and has not failed
  if (roomToken && serverUrl && !liveKitFailed) {
    return (
      <div className="webrtc-box" style={{ padding: 0, height: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <LiveKitRoom
          video={!isVideoOff}
          audio={!isMuted}
          token={roomToken}
          serverUrl={serverUrl}
          data-lk-theme="default"
          onError={(err) => {
            console.warn('LiveKit room connection error, falling back to Code-Only mode:', err);
            setLiveKitFailed(true);
            setIsCodeOnlyMode(true);
          }}
          style={{ height: '100%', flex: 1 }}
        >
          <LiveKitVideoConference />
          <RoomAudioRenderer />
          <ControlBar variation="minimal" />
        </LiveKitRoom>
      </div>
    );
  }

  // Native Multi-Participant Grid with Resilient Fallback
  const defaultParticipants = [
    { id: 'usr-lead', name: 'Lead Interviewer (You)', role: 'interviewer', canEdit: true, isMuted: isMuted, isVideoOff: isVideoOff },
    { id: 'usr-cand', name: 'Alex Johnson (Candidate)', role: 'candidate', canEdit: true, isMuted: false, isVideoOff: false }
  ];
  
  const mergedList = [...participants];
  if (mergedList.length === 0) {
    mergedList.push(...defaultParticipants);
  }

  const count = mergedList.length;
  const gridCols = count <= 2 ? 2 : count <= 4 ? 2 : 3;

  return (
    <div className="webrtc-box" style={{ display: 'flex', flexDirection: 'column', height: '260px', flexShrink: 0, overflow: 'hidden' }}>
      {/* Code-Only Mode & Device Warning Banner */}
      {isCodeOnlyMode && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(245, 158, 11, 0.12)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: '6px',
          padding: '4px 8px',
          marginBottom: '6px',
          fontSize: '0.68rem',
          color: '#fbbf24'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Code size={13} color="#fbbf24" />
            <span><strong>Code-Only Mode:</strong> {permissionError || 'Running without camera feed.'}</span>
          </div>
          <button
            onClick={initLocalMedia}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              fontSize: '0.65rem',
              padding: '2px 6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '3px'
            }}
            title="Retry connecting camera and microphone"
          >
            <RefreshCw size={10} /> Retry
          </button>
        </div>
      )}

      {/* Dynamic Video Grid */}
      <div 
        className="video-grid" 
        style={{ 
          display: 'grid',
          gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
          gap: '6px',
          flex: 1,
          overflowY: 'auto',
          padding: '2px',
          margin: 0
        }}
      >
        {mergedList.map((p, idx) => {
          const role = (p.role || 'candidate').toLowerCase();
          const roleColor = role === 'interviewer' ? '#6366F1' : role === 'observer' ? '#F59E0B' : '#10B981';
          const roleBg = role === 'interviewer' ? 'rgba(99,102,241,0.15)' : role === 'observer' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)';
          const initials = (p.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
          const isCurrentUser = idx === 0 || p.id === 'usr-lead';
          const showLocalCamera = isCurrentUser && localStream && !isVideoOff;

          return (
            <div 
              key={p.id || p.socketId || idx} 
              className="video-feed" 
              style={{ 
                position: 'relative',
                height: count <= 2 ? '150px' : '95px',
                background: '#0d1117',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              {showLocalCamera ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)'
                  }}
                />
              ) : (
                <div style={{
                  width: count > 2 ? '32px' : '40px',
                  height: count > 2 ? '32px' : '40px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${roleColor}, #0f172a)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: count > 2 ? '0.75rem' : '0.85rem',
                  color: 'white',
                  boxShadow: `0 0 12px ${roleBg}`
                }}>
                  {initials}
                </div>
              )}

              {/* Name & Role Badge Overlay */}
              <div 
                className="video-label" 
                style={{ 
                  position: 'absolute',
                  bottom: '4px',
                  left: '4px',
                  fontSize: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'rgba(0,0,0,0.75)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backdropFilter: 'blur(4px)',
                  maxWidth: '85%',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                <span style={{ fontWeight: 600, color: '#f1f5f9' }}>{p.name}</span>
                <span style={{ 
                  color: roleColor, 
                  background: roleBg, 
                  padding: '1px 4px', 
                  borderRadius: '3px',
                  fontSize: '0.6rem',
                  textTransform: 'capitalize',
                  fontWeight: 700
                }}>
                  {role}
                </span>
              </div>

              {/* Status Pills: Mute & CanEdit */}
              <div style={{ position: 'absolute', top: '4px', right: '4px', display: 'flex', gap: '3px', alignItems: 'center' }}>
                {p.canEdit === false ? (
                  <span title="Observer: View Only (Editor Locked)" style={{ background: 'rgba(245,158,11,0.25)', padding: '2px 4px', borderRadius: '3px', color: '#f59e0b', fontSize: '10px' }}>
                    <Eye size={10} />
                  </span>
                ) : (
                  <span title="Editor Permissions Active" style={{ background: 'rgba(16,185,129,0.25)', padding: '2px 4px', borderRadius: '3px', color: '#10b981', fontSize: '10px' }}>
                    <Edit3 size={10} />
                  </span>
                )}
                {(isCurrentUser ? isMuted : p.isMuted) && (
                  <span style={{ background: 'rgba(239,68,68,0.3)', padding: '2px 4px', borderRadius: '3px', color: '#ef4444', fontSize: '10px' }}>
                    <MicOff size={10} />
                  </span>
                )}
              </div>

              {/* Host Control Actions */}
              {currentUserRole === 'interviewer' && idx !== 0 && (
                <div style={{ position: 'absolute', bottom: '4px', right: '4px', display: 'flex', gap: '2px' }}>
                  <button 
                    onClick={() => onToggleParticipantEdit && onToggleParticipantEdit(p.id || p.socketId, !p.canEdit)}
                    title={p.canEdit ? "Revoke code edit permission" : "Grant code edit permission"}
                    style={{ 
                      background: 'rgba(0,0,0,0.7)', 
                      border: '1px solid rgba(255,255,255,0.15)', 
                      color: p.canEdit ? '#10b981' : '#f59e0b', 
                      borderRadius: '3px', 
                      padding: '1px 4px', 
                      cursor: 'pointer',
                      fontSize: '0.58rem'
                    }}
                  >
                    {p.canEdit ? 'Lock' : 'Allow'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Global Toolbar Controls */}
      <div className="video-controls" style={{ padding: '6px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`btn-icon ${isMuted ? 'danger' : ''}`}
          style={{ padding: '4px 8px' }}
          title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
        >
          {isMuted ? <MicOff size={14} /> : <Mic size={14} />}
        </button>
        <button
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`btn-icon ${isVideoOff ? 'danger' : ''}`}
          style={{ padding: '4px 8px' }}
          title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
        >
          {isVideoOff ? <VideoOff size={14} /> : <Video size={14} />}
        </button>
        <button
          onClick={() => setIsScreenSharing(!isScreenSharing)}
          className={`btn-icon ${isScreenSharing ? 'active' : ''}`}
          style={{ color: isScreenSharing ? '#10b981' : 'white', padding: '4px 8px' }}
          title={isScreenSharing ? "Stop Screen Share" : "Share Screen"}
        >
          <Monitor size={14} />
        </button>
      </div>
    </div>
  );
}
