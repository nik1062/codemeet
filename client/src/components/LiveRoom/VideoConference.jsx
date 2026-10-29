import React, { useState } from 'react';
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
  MoreVertical 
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

  // Fallback / native multi-participant grid UI when LiveKit cloud is not configured or in dev
  if (!roomToken || !serverUrl) {
    const defaultParticipants = [
      { id: 'usr-lead', name: 'Lead Interviewer (You)', role: 'interviewer', canEdit: true, isMuted: isMuted, isVideoOff: isVideoOff },
      { id: 'usr-cand', name: 'Alex Johnson (Candidate)', role: 'candidate', canEdit: true, isMuted: false, isVideoOff: false }
    ];
    
    // Combine defaults with Zustand participants, avoiding duplicate IDs
    const mergedList = [...participants];
    if (mergedList.length === 0) {
      mergedList.push(...defaultParticipants);
    }

    const count = mergedList.length;
    const gridCols = count <= 2 ? 1 : count <= 4 ? 2 : 3;

    return (
      <div className="webrtc-box" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Dynamic Video Grid */}
        <div 
          className="video-grid" 
          style={{ 
            display: 'grid',
            gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
            gap: '8px',
            flex: 1,
            overflowY: 'auto',
            padding: '4px'
          }}
        >
          {mergedList.map((p, idx) => {
            const role = (p.role || 'candidate').toLowerCase();
            const roleColor = role === 'interviewer' ? '#6366F1' : role === 'observer' ? '#F59E0B' : '#10B981';
            const roleBg = role === 'interviewer' ? 'rgba(99,102,241,0.15)' : role === 'observer' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)';
            const initials = (p.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

            return (
              <div 
                key={p.id || p.socketId || idx} 
                className="video-feed" 
                style={{ 
                  position: 'relative',
                  minHeight: count > 2 ? '110px' : '140px',
                  background: '#0d1117',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}
              >
                {/* Simulated Avatar / Camera Feed */}
                <div style={{
                  width: count > 4 ? '36px' : '44px',
                  height: count > 4 ? '36px' : '44px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${roleColor}, #0f172a)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: count > 4 ? '0.75rem' : '0.9rem',
                  color: 'white',
                  boxShadow: `0 0 16px ${roleBg}`
                }}>
                  {initials}
                </div>

                {/* Name & Role Badge Overlay */}
                <div 
                  className="video-label" 
                  style={{ 
                    position: 'absolute',
                    bottom: '6px',
                    left: '6px',
                    fontSize: '0.72rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(0,0,0,0.7)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    backdropFilter: 'blur(4px)'
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#f1f5f9' }}>{p.name}</span>
                  <span style={{ 
                    color: roleColor, 
                    background: roleBg, 
                    padding: '1px 5px', 
                    borderRadius: '3px',
                    fontSize: '0.65rem',
                    textTransform: 'capitalize',
                    fontWeight: 700
                  }}>
                    {role}
                  </span>
                </div>

                {/* Status Pills: Mute & CanEdit */}
                <div style={{ position: 'absolute', top: '6px', right: '6px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                  {p.canEdit === false ? (
                    <span title="Observer: View Only (Editor Locked)" style={{ background: 'rgba(245,158,11,0.2)', padding: '3px', borderRadius: '4px', color: '#f59e0b' }}>
                      <Eye size={12} />
                    </span>
                  ) : (
                    <span title="Editor Permissions Active" style={{ background: 'rgba(16,185,129,0.2)', padding: '3px', borderRadius: '4px', color: '#10b981' }}>
                      <Edit3 size={12} />
                    </span>
                  )}
                  {p.isMuted && (
                    <span style={{ background: 'rgba(239,68,68,0.25)', padding: '3px', borderRadius: '4px', color: '#ef4444' }}>
                      <MicOff size={12} />
                    </span>
                  )}
                </div>

                {/* Host Control Actions */}
                {currentUserRole === 'interviewer' && idx !== 0 && (
                  <div style={{ position: 'absolute', bottom: '6px', right: '6px', display: 'flex', gap: '3px' }}>
                    <button 
                      onClick={() => onToggleParticipantEdit && onToggleParticipantEdit(p.id || p.socketId, !p.canEdit)}
                      title={p.canEdit ? "Revoke code edit permission" : "Grant code edit permission"}
                      style={{ 
                        background: 'rgba(0,0,0,0.6)', 
                        border: '1px solid rgba(255,255,255,0.1)', 
                        color: p.canEdit ? '#10b981' : '#f59e0b', 
                        borderRadius: '3px', 
                        padding: '2px 5px', 
                        cursor: 'pointer',
                        fontSize: '0.62rem'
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
        <div className="video-controls" style={{ padding: '8px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`btn-icon ${isMuted ? 'danger' : ''}`}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`btn-icon ${isVideoOff ? 'danger' : ''}`}
            title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
          >
            {isVideoOff ? <VideoOff size={16} /> : <Video size={16} />}
          </button>
          <button
            onClick={() => setIsScreenSharing(!isScreenSharing)}
            className={`btn-icon ${isScreenSharing ? 'active' : ''}`}
            style={{ color: isScreenSharing ? '#10b981' : 'white' }}
            title={isScreenSharing ? "Stop Screen Share" : "Share Screen"}
          >
            <Monitor size={16} />
          </button>
        </div>
      </div>
    );
  }

  // LiveKit production WebRTC multi-track conference
  return (
    <div className="webrtc-box" style={{ padding: 0, height: '320px', display: 'flex', flexDirection: 'column' }}>
      <LiveKitRoom
        video={!isVideoOff}
        audio={!isMuted}
        token={roomToken}
        serverUrl={serverUrl}
        data-lk-theme="default"
        style={{ height: '100%', flex: 1 }}
      >
        <LiveKitVideoConference />
        <RoomAudioRenderer />
        <ControlBar variation="minimal" />
      </LiveKitRoom>
    </div>
  );
}
