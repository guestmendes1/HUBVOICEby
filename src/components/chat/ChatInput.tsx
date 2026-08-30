'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Smile, Paperclip, X, Image as ImageIcon } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';

interface ChatInputProps {
  channelName: string;
  onSendMessage: (content: string) => void;
  replyTo?: any;
  onCancelReply?: () => void;
}

const quickEmojis = ['👍', '❤️', '😂', '🎉', '🔥', '💯', '👀', '🚀', '✅', '💪', '😍', '🤔', '👏', '🙌', '✨'];

export function ChatInput({ channelName, onSendMessage, replyTo, onCancelReply }: ChatInputProps) {
  const [content, setContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);

  // Close emoji picker on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSendMessage(content.trim());
    setContent('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const insertEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  return (
    <div className="px-4 pb-4 flex-shrink-0">
      {/* Reply Preview */}
      {replyTo && (
        <div className="mb-2 px-3 py-2 bg-hubbr-card border border-hubbr-border rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-hubbr-text-secondary">
              Respondendo a <strong>{replyTo.user?.profile?.displayName || replyTo.user?.name}</strong>
            </span>
            <span className="text-xs text-hubbr-text-secondary/60 truncate">
              {replyTo.content.slice(0, 60)}
            </span>
          </div>
          <button
            onClick={onCancelReply}
            className="text-hubbr-text-secondary hover:text-hubbr-text p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Input Container */}
      <div
        className={`flex items-end gap-2 bg-hubbr-card border border-hubbr-border px-3 py-2 ${
          replyTo ? 'rounded-b-lg rounded-t-none' : 'rounded-xl'
        } focus-within:border-hubbr-500/50 transition-colors`}
      >
        {/* File Upload */}
        <button className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors flex-shrink-0 mb-0.5">
          <Paperclip size={18} />
        </button>

        {/* Textarea */}
        <div className="flex-1 min-w-0">
          <TextareaAutosize
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Enviar mensagem para #${channelName}`}
            className="w-full bg-transparent text-hubbr-text text-sm resize-none focus:outline-none placeholder-hubbr-text-secondary/50 max-h-40 leading-relaxed"
            minRows={1}
            maxRows={8}
          />
        </div>

        {/* Emoji Button */}
        <div className="relative flex-shrink-0 mb-0.5" ref={emojiRef}>
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1.5 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <Smile size={18} />
          </button>

          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div className="absolute bottom-full right-0 mb-2 p-3 bg-hubbr-card border border-hubbr-border rounded-xl shadow-xl z-50">
              <p className="text-xs text-hubbr-text-secondary mb-2">Emojis rápidos</p>
              <div className="grid grid-cols-5 gap-1">
                {quickEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => insertEmoji(emoji)}
                    className="p-1.5 text-lg hover:bg-hubbr-hover rounded-lg transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className={`p-2 rounded-lg transition-all flex-shrink-0 mb-0.5 ${
            content.trim()
              ? 'bg-hubbr-500 text-white hover:bg-hubbr-600'
              : 'bg-hubbr-hover text-hubbr-text-secondary/30 cursor-not-allowed'
          }`}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
