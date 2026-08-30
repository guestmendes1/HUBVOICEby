'use client';

interface TypingIndicatorProps {
  users: string[];
}

export function TypingIndicator({ users }: TypingIndicatorProps) {
  if (users.length === 0) return null;

  const text =
    users.length === 1
      ? `${users[0]} está digitando...`
      : users.length === 2
      ? `${users[0]} e ${users[1]} estão digitando...`
      : `${users[0]} e mais ${users.length - 1} estão digitando...`;

  return (
    <div className="flex items-center gap-2 px-4 py-1 text-xs text-hubbr-text-secondary">
      <div className="flex gap-0.5">
        <div className="w-1.5 h-1.5 bg-hubbr-text-secondary rounded-full typing-dot" />
        <div className="w-1.5 h-1.5 bg-hubbr-text-secondary rounded-full typing-dot" />
        <div className="w-1.5 h-1.5 bg-hubbr-text-secondary rounded-full typing-dot" />
      </div>
      <span>{text}</span>
    </div>
  );
}
