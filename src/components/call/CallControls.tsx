'use client';

import { Mic, MicOff, Video, VideoOff, Monitor, PhoneOff } from 'lucide-react';

interface CallControlsProps {
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeaveCall: () => void;
  onEndCall: () => void;
  isOwner: boolean;
}

export function CallControls({
  isMuted,
  isVideoOn,
  isScreenSharing,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onLeaveCall,
  onEndCall,
  isOwner,
}: CallControlsProps) {
  return (
    <div className="px-4 py-4 border-t border-hubbr-border bg-hubbr-surface/50 backdrop-blur-sm flex-shrink-0">
      <div className="flex items-center justify-center gap-3">
        {/* Microphone */}
        <button
          onClick={onToggleMute}
          className={`call-control ${isMuted ? 'muted' : 'bg-hubbr-card hover:bg-hubbr-hover text-hubbr-text'}`}
          title={isMuted ? 'Ativar microfone' : 'Desativar microfone'}
        >
          {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        {/* Camera */}
        <button
          onClick={onToggleVideo}
          className={`call-control ${!isVideoOn ? 'muted' : 'bg-hubbr-card hover:bg-hubbr-hover text-hubbr-text'}`}
          title={isVideoOn ? 'Desativar câmera' : 'Ativar câmera'}
        >
          {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
        </button>

        {/* Screen Share */}
        <button
          onClick={onToggleScreenShare}
          className={`call-control ${isScreenSharing ? 'active' : 'bg-hubbr-card hover:bg-hubbr-hover text-hubbr-text'}`}
          title={isScreenSharing ? 'Parar compartilhamento' : 'Compartilhar tela'}
        >
          <Monitor size={20} />
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-hubbr-border mx-2" />

        {/* Leave / End Call */}
        {isOwner ? (
          <button
            onClick={onEndCall}
            className="call-control bg-red-500 hover:bg-red-600 text-white"
            title="Encerrar chamada"
          >
            <PhoneOff size={20} />
          </button>
        ) : (
          <button
            onClick={onLeaveCall}
            className="call-control bg-red-500 hover:bg-red-600 text-white"
            title="Sair da chamada"
          >
            <PhoneOff size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
