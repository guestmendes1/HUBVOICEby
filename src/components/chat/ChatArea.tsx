'use client';

import { useAppStore, ChannelData, GroupData } from '@/store/useAppStore';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Hash, Users, Phone, Menu, ChevronDown } from 'lucide-react';
import { MessageItem } from './MessageItem';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';
import toast from 'react-hot-toast';

interface ChatAreaProps {
  channel: ChannelData;
  group: GroupData | null;
}

export function ChatArea({ channel, group }: ChatAreaProps) {
  const {
    messages,
    setMessages,
    addMessage,
    typingUsers,
    memberSidebarOpen,
    setMemberSidebarOpen,
  } = useAppStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [replyTo, setReplyTo] = useState<any>(null);

  const channelMessages = messages[channel.id] || [];
  const channelTyping = typingUsers[channel.id] || [];

  // Fetch messages
  useEffect(() => {
    if (!channel.id) return;
    fetchMessages();
  }, [channel.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [channelMessages.length]);

  // Poll for new messages every 3 seconds (simplified real-time)
  useEffect(() => {
    const interval = setInterval(() => {
      if (channel.id) {
        fetchNewMessages();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [channel.id, channelMessages.length]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/channels/${channel.id}/messages?limit=50`);
      if (res.ok) {
        const data = await res.json();
        setMessages(channel.id, data);
        setHasMore(data.length === 50);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNewMessages = async () => {
    try {
      const currentMessages = useAppStore.getState().messages[channel.id] || [];
      const lastMessage = currentMessages[currentMessages.length - 1];
      
      const res = await fetch(`/api/channels/${channel.id}/messages?limit=20`);
      if (res.ok) {
        const data = await res.json();
        const existingIds = new Set(currentMessages.map((m) => m.id));
        const newMessages = data.filter((m: any) => !existingIds.has(m.id));
        
        if (newMessages.length > 0) {
          newMessages.forEach((msg: any) => addMessage(channel.id, msg));
        }
      }
    } catch {
      // Silent fail for polling
    }
  };

  const handleSendMessage = async (content: string) => {
    try {
      const res = await fetch(`/api/channels/${channel.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          replyToId: replyTo?.id || null,
        }),
      });

      if (res.ok) {
        const message = await res.json();
        addMessage(channel.id, message);
        setReplyTo(null);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao enviar mensagem');
      }
    } catch {
      toast.error('Erro ao enviar mensagem');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const res = await fetch(
        `/api/channels/${channel.id}/messages?messageId=${messageId}`,
        { method: 'DELETE' }
      );

      if (res.ok) {
        useAppStore.getState().removeMessage(channel.id, messageId);
        toast.success('Mensagem excluída');
      }
    } catch {
      toast.error('Erro ao excluir mensagem');
    }
  };

  const handleEditMessage = async (messageId: string, content: string) => {
    try {
      const res = await fetch(`/api/channels/${channel.id}/messages`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, content }),
      });

      if (res.ok) {
        const updated = await res.json();
        useAppStore.getState().updateMessage(channel.id, updated);
      }
    } catch {
      toast.error('Erro ao editar mensagem');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      {/* Channel Header */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-hubbr-border bg-hubbr-surface/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-2">
          <Hash size={18} className="text-hubbr-text-secondary flex-shrink-0" />
          <span className="font-semibold text-hubbr-text truncate">{channel.name}</span>
          {channel.description && (
            <>
              <span className="text-hubbr-text-secondary/40">|</span>
              <span className="text-sm text-hubbr-text-secondary truncate hidden sm:inline">
                {channel.description}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMemberSidebarOpen(!memberSidebarOpen)}
            className="p-2 text-hubbr-text-secondary hover:text-hubbr-text rounded-lg hover:bg-hubbr-hover transition-all"
            title="Membros"
          >
            <Users size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
      >
        {loading && channelMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex items-center gap-2 text-hubbr-text-secondary">
              <div className="w-4 h-4 border-2 border-hubbr-500 border-t-transparent rounded-full animate-spin" />
              <span>Carregando mensagens...</span>
            </div>
          </div>
        ) : channelMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-3">💬</div>
              <h3 className="text-lg font-semibold text-hubbr-text mb-1">
                Bem-vindo ao #{channel.name}
              </h3>
              <p className="text-sm text-hubbr-text-secondary">
                Esta é o início do canal. Envie a primeira mensagem!
              </p>
            </div>
          </div>
        ) : (
          <>
            {channelMessages.map((message, index) => {
              const prevMessage = index > 0 ? channelMessages[index - 1] : null;
              const showHeader =
                !prevMessage ||
                prevMessage.userId !== message.userId ||
                new Date(message.createdAt).getTime() -
                  new Date(prevMessage.createdAt).getTime() >
                  300000; // 5 minutes

              return (
                <MessageItem
                  key={message.id}
                  message={message}
                  showHeader={showHeader}
                  onReply={() => setReplyTo(message)}
                  onDelete={() => handleDeleteMessage(message.id)}
                  onEdit={(content) => handleEditMessage(message.id, content)}
                />
              );
            })}
          </>
        )}

        {channelTyping.length > 0 && (
          <TypingIndicator users={channelTyping} />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <ChatInput
        channelName={channel.name}
        onSendMessage={handleSendMessage}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />
    </div>
  );
}
