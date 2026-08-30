'use client';

import { CallParticipantData, UserData } from '@/store/useAppStore';
import Image from 'next/image';
import { Mic, MicOff, Video, VideoOff, Monitor } from 'lucide-react';

interface ParticipantGridProps {
  participants: CallParticipantData[];
  currentUser: UserData | null;
  isVideoOn: boolean;
  isMuted: boolean;
}

export function ParticipantGrid({
  participants,
  currentUser,
  isVideoOn,
  isMuted,
}: ParticipantGridProps) {
  if (participants.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-5xl mb-4">📞</div>
          <h3 className="text-lg font-semibold text-hubbr-text mb-2">
            Aguardando participantes...
          </h3>
          <p className="text-sm text-hubbr-text-secondary">
            Compartilhe o link da chamada para convidar outras pessoas
          </p>
        </div>
      </div>
    );
  }

  // Calculate grid layout
  const getGridCols = () => {
    const count = participants.length;
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 6) return 'grid-cols-2 sm:grid-cols-3';
    if (count <= 9) return 'grid-cols-2 sm:grid-cols-3';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
  };

  const renderParticipant = (participant: CallParticipantData) => {
    const isCurrentUser = currentUser?.id === participant.userId;
    const name = participant.user?.profile?.displayName ||
      participant.user?.name || 'Usuário';
    const image = participant.user?.image;
    const muted = isCurrentUser ? isMuted : participant.isMuted;
    const videoOn = isCurrentUser ? isVideoOn : participant.isVideoOn;

    return (
      <div
        key={participant.id}
        className="relative aspect-video bg-hubbr-card rounded-2xl overflow-hidden border border-hubbr-border group"
      >
        {/* Video / Avatar */}
        {videoOn ? (
          <div className="w-full h-full bg-gradient-to-br from-hubbr-950 to-hubbr-bg flex items-center justify-center">
            {/* In a real implementation, this would show the WebRTC video stream */}
            {/* For now, show a simulated video with the user's avatar */}
            {image ? (
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden">
                <Image
                  src={image}
                  alt={name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-hubbr-500 flex items-center justify-center text-white text-3xl sm:text-4xl font-bold">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-hubbr-card">
            {image ? (
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden">
                <Image
                  src={image}
                  alt={name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-hubbr-500 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        )}

        {/* Name and Status Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-white">
                {name} {isCurrentUser && '(Você)'}
              </span>
              {participant.isScreenSharing && (
                <Monitor size={14} className="text-hubbr-400" />
              )}
            </div>
            <div className="flex items-center gap-1">
              {muted ? (
                <div className="p-1 bg-red-500/80 rounded-full">
                  <MicOff size={12} className="text-white" />
                </div>
              ) : (
                <div className="p-1 bg-black/40 rounded-full">
                  <Mic size={12} className="text-white" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Speaking indicator */}
        {!muted && (
          <div className="absolute inset-0 rounded-2xl border-2 border-green-500/0 group-hover:border-green-500/20 transition-all pointer-events-none" />
        )}
      </div>
    );
  };

  return (
    <div className={`grid ${getGridCols()} gap-4 h-full auto-rows-fr`}>
      {participants.map(renderParticipant)}
    </div>
  );
}
