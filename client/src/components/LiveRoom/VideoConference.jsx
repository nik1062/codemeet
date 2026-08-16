import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import {
  LiveKitRoom,
  VideoConference as LiveKitVideoConference,
  RoomAudioRenderer,
  ControlBar,
} from '@livekit/components-react';
import '@livekit/components-styles';

export default function VideoConference({ roomToken, serverUrl }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // If no token or url, we show the native stub UI with LiveKit wrapper
  if (!roomToken || !serverUrl) {
    return (
      <div className="webrtc-box">
        <div className="video-grid">
          <div className="video-feed">
            <div className="video-label">Interviewer (You)</div>
            <div style={{position: 'absolute', bottom: 6, right: 6}}>
              {isMuted && <MicOff size={12} color="#EF4444" />}
            </div>
          </div>
          <div className="video-feed">
            <div className="video-label">Candidate (Alex)</div>
          </div>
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
