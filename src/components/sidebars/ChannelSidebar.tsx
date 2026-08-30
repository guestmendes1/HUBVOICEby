'use client';

import { useAppStore } from '@/store/useAppStore';
import { GroupData, ChannelData } from '@/store/useAppStore';
import { Hash, Volume2, Plus, Settings, Phone, Users, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface ChannelSidebarProps {
  group: GroupData | null;
}

export function ChannelSidebar({ group }: ChannelSidebarProps) {
  const {
    channels,
    selectedChannelId,
    setSelectedChannelId,
    setShowGroupSettingsModal,
    currentCall,
  } = useAppStore();
  
  const [textChannelsOpen, setTextChannelsOpen] = useState(true);
  const [voiceChannelsOpen, setVoiceChannelsOpen] = useState(true);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelType, setNewChannelType] = useState<'text' | 'voice'>('text');

  if (!group) return null;

  const textChannels = channels.filter((c) => c.type === 'text');
  const voiceChannels = channels.filter((c) => c.type === 'voice');

  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return;

    try {
      const res = await fetch(`/api/groups/${group.id}/channels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newChannelName.trim(),
          type: newChannelType,
        }),
      });

      if (res.ok) {
        const channel = await res.json();
        useAppStore.getState().addChannel(channel);
        setNewChannelName('');
        setShowCreateChannel(false);
        toast.success(`Canal "${channel.name}" criado!`);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar canal');
      }
    } catch {
      toast.error('Erro ao criar canal');
    }
  };

  const handleJoinCall = async (channelId: string) => {
    try {
      const res = await fetch('/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId }),
      });

      if (res.ok) {
        const meetSpace = await res.json();
        useAppStore.getState().setCurrentCall(meetSpace);
        setSelectedChannelId(channelId);
        toast.success('Entrou na chamada!');
      }
    } catch {
      toast.error('Erro ao entrar na chamada');
    }
  };

  return (
    <div className="w-60 bg-hubbr-surface border-r border-hubbr-border flex flex-col h-full">
      {/* Group Header */}
      <div className="px-4 py-3 border-b border-hubbr-border">
        <button
          onClick={() => setShowGroupSettingsModal(true)}
          className="w-full flex items-center justify-between group"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">{group.icon || '🏠'}</span>
            <span className="font-semibold text-hubbr-text truncate">
              {group.name}
            </span>
          </div>
          <Settings size={14} className="text-hubbr-text-secondary group-hover:text-hubbr-text transition-colors flex-shrink-0" />
        </button>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto py-3">
        {/* Text Channels */}
        <div className="mb-4">
          <button
            onClick={() => setTextChannelsOpen(!textChannelsOpen)}
            className="w-full flex items-center gap-1 px-4 py-1 text-xs font-semibold text-hubbr-text-secondary uppercase tracking-wider hover:text-hubbr-text transition-colors"
          >
            {textChannelsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Canais de texto
          </button>
          
          {textChannelsOpen && (
            <div className="mt-1">
              {textChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannelId(channel.id)}
                  className={`channel-item w-[calc(100%-16px)] ${
                    selectedChannelId === channel.id ? 'active' : ''
                  }`}
                >
                  <Hash size={16} className="flex-shrink-0 text-hubbr-text-secondary" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Voice Channels */}
        <div className="mb-4">
          <button
            onClick={() => setVoiceChannelsOpen(!voiceChannelsOpen)}
            className="w-full flex items-center gap-1 px-4 py-1 text-xs font-semibold text-hubbr-text-secondary uppercase tracking-wider hover:text-hubbr-text transition-colors"
          >
            {voiceChannelsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Canais de voz
          </button>
          
          {voiceChannelsOpen && (
            <div className="mt-1">
              {voiceChannels.map((channel) => {
                const isInCall = currentCall?.channelId === channel.id;
                return (
                  <div key={channel.id}>
                    <button
                      onClick={() => {
                        setSelectedChannelId(channel.id);
                        if (!isInCall) {
                          handleJoinCall(channel.id);
                        }
                      }}
                      className={`channel-item w-[calc(100%-16px)] group ${
                        isInCall ? 'text-green-400' : ''
                      }`}
                    >
                      <Volume2 size={16} className={`flex-shrink-0 ${isInCall ? 'text-green-400' : 'text-hubbr-text-secondary'}`} />
                      <span className="truncate">{channel.name}</span>
                      {isInCall && (
                        <Phone size={12} className="ml-auto text-green-400 animate-pulse" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create Channel */}
      <div className="px-2 py-2 border-t border-hubbr-border">
        {showCreateChannel ? (
          <div className="space-y-2 p-2 bg-hubbr-card rounded-lg">
            <input
              type="text"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="Nome do canal"
              className="input text-sm py-1.5"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateChannel();
                if (e.key === 'Escape') setShowCreateChannel(false);
              }}
            />
            <div className="flex gap-1">
              <button
                onClick={() => setNewChannelType('text')}
                className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                  newChannelType === 'text'
                    ? 'bg-hubbr-500 text-white'
                    : 'bg-hubbr-surface text-hubbr-text-secondary'
                }`}
              >
                # Texto
              </button>
              <button
                onClick={() => setNewChannelType('voice')}
                className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                  newChannelType === 'voice'
                    ? 'bg-hubbr-500 text-white'
                    : 'bg-hubbr-surface text-hubbr-text-secondary'
                }`}
              >
                🔊 Voz
              </button>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setShowCreateChannel(false)}
                className="flex-1 px-2 py-1 rounded text-xs bg-hubbr-surface text-hubbr-text-secondary hover:bg-hubbr-hover"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateChannel}
                className="flex-1 px-2 py-1 rounded text-xs bg-hubbr-500 text-white hover:bg-hubbr-600"
              >
                Criar
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateChannel(true)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-all"
          >
            <Plus size={16} />
            <span>Criar canal</span>
          </button>
        )}
      </div>
    </div>
  );
}
