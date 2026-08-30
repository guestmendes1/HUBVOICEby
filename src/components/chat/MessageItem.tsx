'use client';

import { MessageData, useAppStore } from '@/store/useAppStore';
import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MoreHorizontal, Reply, Edit, Trash2, X, Check } from 'lucide-react';
import Image from 'next/image';

interface MessageItemProps {
  message: MessageData;
  showHeader: boolean;
  onReply: () => void;
  onDelete: () => void;
  onEdit: (content: string) => void;
}

export function MessageItem({ message, showHeader, onReply, onDelete, onEdit }: MessageItemProps) {
  const { user } = useAppStore();
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const isOwn = user?.id === message.userId;
  const displayName = message.user?.profile?.displayName || message.user?.name || 'Usuário';
  const userImage = message.user?.image;

  const formattedTime = format(new Date(message.createdAt), 'HH:mm', {
    locale: ptBR,
  });

  const formattedDate = format(new Date(message.createdAt), 'dd/MM/yyyy', {
    locale: ptBR,
  });

  // Close actions menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setShowActions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit(editContent.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditContent(message.content);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete();
    setShowDeleteConfirm(false);
    setShowActions(false);
  };

  return (
    <div
      className={`message-hover rounded-lg px-2 py-0.5 group relative ${
        showHeader ? 'mt-4' : ''
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        if (!showDeleteConfirm) setShowActions(false);
      }}
    >
      {/* Reply reference */}
      {message.replyTo && (
        <div className="flex items-center gap-2 mb-1 ml-12 text-xs text-hubbr-text-secondary">
          <Reply size={12} className="flex-shrink-0" />
          <span className="truncate">
            Respondendo a <strong>{message.replyTo.user?.profile?.displayName || message.replyTo.user?.name}</strong>
            : {message.replyTo.content.slice(0, 50)}
          </span>
        </div>
      )}

      <div className="flex items-start gap-3">
        {/* Avatar */}
        {showHeader ? (
          <div className="flex-shrink-0 mt-0.5">
            {userImage ? (
              <div className="w-10 h-10 rounded-full overflow-hidden">
                <Image
                  src={userImage}
                  alt={displayName}
                  width={40}
                  height={40}
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-hubbr-500 flex items-center justify-center text-white font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        ) : (
          <div className="w-10 flex-shrink-0 flex items-center justify-center">
            <span className="text-[10px] text-hubbr-text-secondary/40 opacity-0 group-hover:opacity-100 transition-opacity">
              {formattedTime}
            </span>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {showHeader && (
            <div className="flex items-baseline gap-2 mb-0.5">
              <span className="font-semibold text-hubbr-text text-sm hover:underline cursor-pointer">
                {displayName}
              </span>
              <span className="text-xs text-hubbr-text-secondary/60">
                {formattedDate} às {formattedTime}
              </span>
              {message.editedAt && (
                <span className="text-xs text-hubbr-text-secondary/40 italic">(editado)</span>
              )}
            </div>
          )}

          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="input text-sm py-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit();
                  if (e.key === 'Escape') handleCancelEdit();
                }}
              />
              <button onClick={handleSaveEdit} className="text-green-400 hover:text-green-300">
                <Check size={16} />
              </button>
              <button onClick={handleCancelEdit} className="text-red-400 hover:text-red-300">
                <X size={16} />
              </button>
            </div>
          ) : (
            <p className="text-sm text-hubbr-text leading-relaxed break-words whitespace-pre-wrap">
              {message.content}
            </p>
          )}
        </div>
      </div>

      {/* Actions Menu */}
      {showActions && !isEditing && (
        <div
          ref={actionsRef}
          className="absolute -top-3 right-2 flex items-center gap-0.5 bg-hubbr-card border border-hubbr-border rounded-lg shadow-lg px-1 py-0.5 z-10"
        >
          <button
            onClick={onReply}
            className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded transition-colors"
            title="Responder"
          >
            <Reply size={14} />
          </button>
          {isOwn && (
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded transition-colors"
              title="Editar"
            >
              <Edit size={14} />
            </button>
          )}
          {(isOwn || ['owner', 'admin', 'moderator'].includes('member')) && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-1.5 text-hubbr-text-secondary hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
              title="Excluir"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="absolute -top-2 right-2 bg-hubbr-card border border-red-500/30 rounded-lg shadow-lg px-3 py-2 z-20">
          <p className="text-xs text-hubbr-text mb-2">Excluir mensagem?</p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-2 py-1 text-xs bg-hubbr-surface text-hubbr-text-secondary rounded hover:bg-hubbr-hover"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
            >
              Excluir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
