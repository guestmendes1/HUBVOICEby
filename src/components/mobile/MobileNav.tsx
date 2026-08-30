'use client';

import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { Menu, X, Hash, Volume2, Plus, Home, Settings, User, LogOut } from 'lucide-react';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';

export function MobileNav() {
  const { data: session } = useSession();
  const {
    groups,
    selectedGroupId,
    setSelectedGroupId,
    channels,
    selectedChannelId,
    setSelectedChannelId,
    setShowCreateGroupModal,
    setShowSettingsModal,
    setShowProfileModal,
    user,
    currentCall,
    sidebarOpen,
    setSidebarOpen,
  } = useAppStore();

  const [menuOpen, setMenuOpen] = useState(false);

  if (currentCall) return null; // Hide nav during calls

  const selectedGroup = groups.find((g) => g.id === selectedGroupId);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-12 bg-hubbr-surface border-b border-hubbr-border flex items-center px-3 gap-2">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 text-hubbr-text-secondary hover:text-hubbr-text"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {selectedGroup && (
          <>
            <span className="text-lg">{selectedGroup.icon || '🏠'}</span>
            <span className="font-semibold text-hubbr-text truncate">{selectedGroup.name}</span>
          </>
        )}

        {!selectedGroup && (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-xs font-bold text-white">H</span>
            </div>
            <span className="font-semibold text-hubbr-text">HubBR</span>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setShowProfileModal(true)}
            className="p-2"
          >
            {session?.user?.image ? (
              <div className="w-7 h-7 rounded-full overflow-hidden">
                <Image src={session.user.image} alt="User" width={28} height={28} className="object-cover" />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-hubbr-500 flex items-center justify-center text-white text-xs font-bold">
                {(user?.profile?.displayName || '?').charAt(0).toUpperCase()}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-out Menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute left-0 top-12 bottom-0 w-72 bg-hubbr-surface border-r border-hubbr-border flex flex-col animate-slide-up overflow-hidden">
            {/* Groups */}
            <div className="flex-1 overflow-y-auto py-2">
              {/* Home */}
              <button
                onClick={() => {
                  setSelectedGroupId(null);
                  setSelectedChannelId(null);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover transition-colors"
              >
                <Home size={18} />
                <span className="text-sm font-medium">Início</span>
              </button>

              <div className="px-4 py-2 text-xs font-semibold text-hubbr-text-secondary uppercase tracking-wider">
                Grupos
              </div>

              {groups.map((group) => (
                <div key={group.id}>
                  <button
                    onClick={() => {
                      setSelectedGroupId(group.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors ${
                      selectedGroupId === group.id
                        ? 'bg-hubbr-500/10 text-hubbr-text'
                        : 'text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover'
                    }`}
                  >
                    <span className="text-lg">{group.icon || '🏠'}</span>
                    <span className="text-sm font-medium truncate">{group.name}</span>
                  </button>

                  {/* Show channels when group is selected */}
                  {selectedGroupId === group.id && (
                    <div className="pl-4">
                      {channels.map((channel) => (
                        <button
                          key={channel.id}
                          onClick={() => {
                            setSelectedChannelId(channel.id);
                            setMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
                            selectedChannelId === channel.id
                              ? 'text-hubbr-text bg-hubbr-hover'
                              : 'text-hubbr-text-secondary hover:text-hubbr-text'
                          }`}
                        >
                          {channel.type === 'text' ? (
                            <Hash size={14} />
                          ) : (
                            <Volume2 size={14} />
                          )}
                          <span className="truncate">{channel.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <button
                onClick={() => {
                  setShowCreateGroupModal(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-green-500 hover:bg-green-500/10 transition-colors"
              >
                <Plus size={18} />
                <span className="text-sm font-medium">Criar grupo</span>
              </button>
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-hubbr-border p-3 space-y-1">
              <button
                onClick={() => {
                  setShowProfileModal(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
              >
                <User size={18} />
                <span className="text-sm">Perfil</span>
              </button>
              <button
                onClick={() => {
                  setShowSettingsModal(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
              >
                <Settings size={18} />
                <span className="text-sm">Configurações</span>
              </button>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <LogOut size={18} />
                <span className="text-sm">Sair</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spacer for mobile top bar */}
      <div className="md:hidden h-12" />
    </>
  );
}
