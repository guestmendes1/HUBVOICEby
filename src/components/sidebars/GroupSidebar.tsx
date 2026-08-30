'use client';

import { useAppStore } from '@/store/useAppStore';
import { Plus, Home, LogOut, Settings, User } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';

export function GroupSidebar() {
  const { data: session } = useSession();
  const {
    groups,
    selectedGroupId,
    setSelectedGroupId,
    setShowCreateGroupModal,
    setShowSettingsModal,
    setShowProfileModal,
    user,
    notificationCount,
  } = useAppStore();
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  const handleHomeClick = () => {
    setSelectedGroupId(null);
    useAppStore.getState().setSelectedChannelId(null);
  };

  return (
    <div className="w-[72px] bg-hubbr-surface border-r border-hubbr-border flex flex-col items-center py-3 gap-2 h-full">
      {/* Home Button */}
      <div className="relative group">
        <button
          onClick={handleHomeClick}
          className={`group-icon bg-hubbr-card ${
            !selectedGroupId ? 'active' : ''
          }`}
          title="Início"
        >
          <Home size={22} className="text-hubbr-text-secondary group-hover:text-hubbr-text transition-colors" />
        </button>
        {!selectedGroupId && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-white rounded-r-full" />
        )}
      </div>

      {/* Divider */}
      <div className="w-8 h-0.5 bg-hubbr-border rounded-full my-1" />

      {/* Groups */}
      <div className="flex-1 flex flex-col gap-2 overflow-y-auto scrollbar-thin w-full items-center">
        {groups.map((group) => (
          <div
            key={group.id}
            className="relative group"
            onMouseEnter={() => setHoveredGroup(group.id)}
            onMouseLeave={() => setHoveredGroup(null)}
          >
            <button
              onClick={() => setSelectedGroupId(group.id)}
              className={`group-icon ${
                selectedGroupId === group.id
                  ? 'bg-hubbr-500 text-white'
                  : 'bg-hubbr-card hover:bg-hubbr-500 hover:text-white text-hubbr-text'
              }`}
              title={group.name}
            >
              {group.icon || group.name.charAt(0).toUpperCase()}
            </button>
            
            {/* Active indicator */}
            {selectedGroupId === group.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-white rounded-r-full" />
            )}

            {/* Tooltip */}
            {hoveredGroup === group.id && (
              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50">
                <div className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
                  {group.name}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="w-8 h-0.5 bg-hubbr-border rounded-full my-1" />

      {/* Create Group */}
      <div className="relative group">
        <button
          onClick={() => setShowCreateGroupModal(true)}
          className="group-icon bg-hubbr-card hover:bg-green-600 hover:text-white text-green-500"
          title="Criar grupo"
        >
          <Plus size={22} />
        </button>
        <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
            Criar grupo
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2 mt-auto">
        {/* Profile */}
        <div className="relative group">
          <button
            onClick={() => setShowProfileModal(true)}
            className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-hubbr-border hover:border-hubbr-500 transition-all"
            title="Perfil"
          >
            {session?.user?.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name || 'User'}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-hubbr-500 flex items-center justify-center text-white font-bold">
                {(user?.profile?.displayName || session?.user?.name || '?').charAt(0).toUpperCase()}
              </div>
            )}
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-hubbr-surface" />
          </button>
        </div>

        {/* Settings */}
        <div className="relative group">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="group-icon bg-hubbr-card hover:bg-hubbr-hover text-hubbr-text-secondary"
            title="Configurações"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* Logout */}
        <div className="relative group">
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="group-icon bg-hubbr-card hover:bg-red-500/20 hover:text-red-400 text-hubbr-text-secondary"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
