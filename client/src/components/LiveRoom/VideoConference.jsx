import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import {
  LiveKitRoom,
  VideoConference as LiveKitVideoConference,
  RoomAudioRenderer,
  ControlBar,
} from '@livekit/components-react';
import '@livekit/components-styles';

export default function VideoConference({ roomToken, serverUrl, participants = [] }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // If no token or url, we show the native stub UI with LiveKit wrapper
  if (!roomToken || !serverUrl) {
    const defaultParticipants = [
      { id: 'int-1', name: 'Interviewer (You)' },
      { id: 'cand-1', name: 'Candidate (Alex)' }
    ];
    
    // Default + any added from Zustand
    const allParticipants = [...defaultParticipants, ...(participants || [])];
    
    // Determine grid layout columns
    const columns = allParticipants.length > 2 ? 2 : 1;

    return (
      <div className="webrtc-box">
        <div className="video-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {allParticipants.map((p, idx) => (
            <div key={p.id} className="video-feed" style={{ minHeight: allParticipants.length > 2 ? '100px' : 'auto' }}>
              <div className="video-label" style={{ fontSize: allParticipants.length > 2 ? '0.7rem' : '0.8rem' }}>
                {p.name} {p.role ? `(${p.role})` : ''}
              </div>
              {idx === 0 && (
                <div style={{position: 'absolute', bottom: 6, right: 6}}>
                  {isMuted && <MicOff size={12} color="#EF4444" />}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="video-controls">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`btn-icon ${isMuted ? 'danger' : ''}`}
          >
            {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`btn-icon ${isVideoOff ? 'danger' : ''}`}
          >
            {isVideoOff ? <VideoOff size={16} /> : <Video size={16} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="webrtc-box" style={{ padding: 0, height: '300px', display: 'flex', flexDirection: 'column' }}>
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
