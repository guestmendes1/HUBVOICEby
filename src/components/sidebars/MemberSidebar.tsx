'use client';

import { useAppStore, GroupData } from '@/store/useAppStore';
import Image from 'next/image';
import { Crown, Shield, Star, Users } from 'lucide-react';

interface MemberSidebarProps {
  group: GroupData | null;
}

const statusColors: Record<string, string> = {
  online: 'bg-green-500',
  away: 'bg-yellow-500',
  busy: 'bg-red-500',
  invisible: 'bg-gray-500',
};

const roleIcons: Record<string, any> = {
  owner: Crown,
  admin: Shield,
  moderator: Star,
};

const roleColors: Record<string, string> = {
  owner: 'text-yellow-400',
  admin: 'text-blue-400',
  moderator: 'text-green-400',
};

export function MemberSidebar({ group }: MemberSidebarProps) {
  const { user } = useAppStore();

  if (!group) return null;

  const members = group.members || [];
  const onlineMembers = members.filter(
    (m) => m.user?.profile?.status === 'online' || !m.user?.profile?.status
  );
  const offlineMembers = members.filter(
    (m) => m.user?.profile?.status && m.user.profile.status !== 'online'
  );

  const renderMember = (member: any) => {
    const profile = member.user?.profile;
    const displayName = profile?.displayName || member.user?.name || 'Usuário';
    const status = profile?.status || 'online';
    const role = member.role;
    const RoleIcon = roleIcons[role];

    return (
      <div
        key={member.id}
        className="member-item group"
      >
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {member.user?.image ? (
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image
                src={member.user.image}
                alt={displayName}
                width={32}
                height={32}
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-hubbr-500 flex items-center justify-center text-white text-sm font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          {/* Status indicator */}
          <div
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-hubbr-surface ${statusColors[status] || statusColors.online}`}
          />
        </div>

        {/* Name */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`text-sm truncate ${role === 'owner' ? 'text-yellow-400 font-medium' : 'text-hubbr-text-secondary'}`}>
            {displayName}
          </span>
          {RoleIcon && (
            <RoleIcon size={12} className={`flex-shrink-0 ${roleColors[role] || ''}`} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-60 bg-hubbr-surface border-l border-hubbr-border flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-hubbr-border">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-hubbr-text-secondary" />
          <span className="text-sm font-semibold text-hubbr-text">
            Membros — {members.length}
          </span>
        </div>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto py-2">
        {/* Online */}
        {onlineMembers.length > 0 && (
          <div className="mb-4">
            <p className="px-4 py-1 text-xs font-semibold text-hubbr-text-secondary uppercase tracking-wider">
              Online — {onlineMembers.length}
            </p>
            {onlineMembers.map(renderMember)}
          </div>
        )}

        {/* Offline */}
        {offlineMembers.length > 0 && (
          <div>
            <p className="px-4 py-1 text-xs font-semibold text-hubbr-text-secondary uppercase tracking-wider">
              Offline — {offlineMembers.length}
            </p>
            {offlineMembers.map(renderMember)}
          </div>
        )}
      </div>
    </div>
  );
}
