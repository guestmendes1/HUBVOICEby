'use client';

import { useAppStore, ChannelData, GroupData, CallParticipantData } from '@/store/useAppStore';
import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Mic, MicOff, Video, VideoOff, Monitor, Phone, PhoneOff,
  Settings, Maximize2, Minimize2, Users, MessageSquare
} from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { CallControls } from './CallControls';
import { ParticipantGrid } from './ParticipantGrid';

interface CallAreaProps {
  channel: ChannelData;
  group: GroupData | null;
}

export function CallArea({ channel, group }: CallAreaProps) {
  const {
    currentCall,
    setCurrentCall,
    user,
    isMuted,
    isVideoOn,
    isScreenSharing,
    setIsMuted,
    setIsVideoOn,
    setIsScreenSharing,
    setSelectedChannelId,
  } = useAppStore();

  const [callDuration, setCallDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Call timer
  useEffect(() => {
    if (!currentCall) return;
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentCall]);

  // Update call state periodically
  useEffect(() => {
    if (!currentCall) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/calls?channelId=${channel.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setCurrentCall(data);
          } else {
            setCurrentCall(null);
            toast('A chamada foi encerrada');
          }
        }
      } catch {
        // Silent fail
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [currentCall?.id, channel.id]);

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLeaveCall = async () => {
    if (!currentCall) return;
    try {
      const res = await fetch(`/api/calls/${currentCall.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leave' }),
      });
      if (res.ok) {
        setCurrentCall(null);
        setCallDuration(0);
        toast.success('Você saiu da chamada');
      }
    } catch {
      toast.error('Erro ao sair da chamada');
    }
  };

  const handleEndCall = async () => {
    if (!currentCall) return;
    try {
      const res = await fetch(`/api/calls/${currentCall.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCurrentCall(null);
        setCallDuration(0);
        toast.success('Chamada encerrada');
      }
    } catch {
      toast.error('Erro ao encerrar chamada');
    }
  };

  const handleToggleMute = async () => {
    if (!currentCall) return;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    try {
      await fetch(`/api/calls/${currentCall.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isMuted: newMuted }),
      });
    } catch {
      setIsMuted(!newMuted);
    }
  };

  const handleToggleVideo = async () => {
    if (!currentCall) return;
    const newVideoOn = !isVideoOn;
    setIsVideoOn(newVideoOn);
    try {
      await fetch(`/api/calls/${currentCall.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVideoOn: newVideoOn }),
      });
    } catch {
      setIsVideoOn(!newVideoOn);
    }
  };

  const handleToggleScreenShare = async () => {
    if (!currentCall) return;

    if (!isScreenSharing) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        stream.getVideoTracks()[0].onended = () => setIsScreenSharing(false);
        setIsScreenSharing(true);
        await fetch(`/api/calls/${currentCall.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isScreenSharing: true }),
        });
      } catch {
        toast.error('Permissão de compartilhamento negada');
      }
    } else {
      setIsScreenSharing(false);
      try {
        await fetch(`/api/calls/${currentCall.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isScreenSharing: false }),
        });
      } catch {
        // Silent fail
      }
    }
  };

  const handleBackToChat = () => {
    setCurrentCall(null);
  };

  if (!currentCall) return null;

  const participants = currentCall.participants || [];

  return (
    <div className="flex-1 flex flex-col h-full bg-hubbr-bg">
      {/* Call Header */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-hubbr-border bg-hubbr-surface/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToChat}
            className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <MessageSquare size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="font-semibold text-hubbr-text">Chamada Ativa</span>
            <span className="text-sm text-hubbr-text-secondary">
              — {channel.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-hubbr-text-secondary">
            {formatDuration(callDuration)}
          </span>
          <div className="flex items-center gap-1.5 text-hubbr-text-secondary">
            <Users size={14} />
            <span className="text-sm">{participants.length}</span>
          </div>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* Participant Grid */}
      <div className="flex-1 overflow-auto p-4">
        <ParticipantGrid
          participants={participants}
          currentUser={user}
          isVideoOn={isVideoOn}
          isMuted={isMuted}
        />
      </div>

      {/* Call Controls */}
      <CallControls
        isMuted={isMuted}
        isVideoOn={isVideoOn}
        isScreenSharing={isScreenSharing}
        onToggleMute={handleToggleMute}
        onToggleVideo={handleToggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onLeaveCall={handleLeaveCall}
        onEndCall={handleEndCall}
        isOwner={currentCall.createdBy === user?.id}
      />
    </div>
  );
}
