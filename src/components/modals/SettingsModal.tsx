'use client';

import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { X, Moon, Sun, Bell, BellOff, Volume2, VolumeX } from 'lucide-react';
import toast from 'react-hot-toast';
import { signOut } from 'next-auth/react';

export function SettingsModal() {
  const { setShowSettingsModal, user, setUser } = useAppStore();
  const [theme, setTheme] = useState(user?.userSettings?.theme || 'dark');
  const [notifications, setNotifications] = useState(user?.userSettings?.notifications ?? true);
  const [soundEnabled, setSoundEnabled] = useState(user?.userSettings?.soundEnabled ?? true);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme, notifications, soundEnabled }),
      });

      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        
        // Apply theme
        if (theme === 'light') {
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        } else {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        }
        
        toast.success('Configurações salvas!');
        setShowSettingsModal(false);
      }
    } catch {
      toast.error('Erro ao salvar configurações');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSettingsModal(false)} />

      <div className="relative bg-hubbr-surface border border-hubbr-border rounded-2xl w-full max-w-md shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hubbr-border">
          <h2 className="text-lg font-display font-bold text-hubbr-text">
            Configurações
          </h2>
          <button
            onClick={() => setShowSettingsModal(false)}
            className="p-1 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-5">
          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-3">
              Tema
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                  theme === 'dark'
                    ? 'bg-hubbr-500/20 border-2 border-hubbr-500/50'
                    : 'bg-hubbr-card border-2 border-hubbr-border hover:border-hubbr-hover'
                }`}
              >
                <Moon size={20} className={theme === 'dark' ? 'text-hubbr-400' : 'text-hubbr-text-secondary'} />
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-hubbr-text' : 'text-hubbr-text-secondary'}`}>
                  Escuro
                </span>
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                  theme === 'light'
                    ? 'bg-hubbr-500/20 border-2 border-hubbr-500/50'
                    : 'bg-hubbr-card border-2 border-hubbr-border hover:border-hubbr-hover'
                }`}
              >
                <Sun size={20} className={theme === 'light' ? 'text-yellow-400' : 'text-hubbr-text-secondary'} />
                <span className={`text-sm font-medium ${theme === 'light' ? 'text-hubbr-text' : 'text-hubbr-text-secondary'}`}>
                  Claro
                </span>
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between p-3 bg-hubbr-card rounded-xl">
            <div className="flex items-center gap-3">
              {notifications ? (
                <Bell size={20} className="text-hubbr-400" />
              ) : (
                <BellOff size={20} className="text-hubbr-text-secondary" />
              )}
              <div>
                <span className="text-sm font-medium text-hubbr-text">Notificações</span>
                <p className="text-xs text-hubbr-text-secondary">Receber notificações de mensagens</p>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                notifications ? 'bg-hubbr-500' : 'bg-hubbr-border'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  notifications ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Sound */}
          <div className="flex items-center justify-between p-3 bg-hubbr-card rounded-xl">
            <div className="flex items-center gap-3">
              {soundEnabled ? (
                <Volume2 size={20} className="text-hubbr-400" />
              ) : (
                <VolumeX size={20} className="text-hubbr-text-secondary" />
              )}
              <div>
                <span className="text-sm font-medium text-hubbr-text">Sons</span>
                <p className="text-xs text-hubbr-text-secondary">Reproduzir sons de notificação</p>
              </div>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                soundEnabled ? 'bg-hubbr-500' : 'bg-hubbr-border'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  soundEnabled ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Account */}
          <div className="border-t border-hubbr-border pt-4">
            <h3 className="text-sm font-medium text-hubbr-text-secondary mb-3">Conta</h3>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="btn btn-danger w-full"
            >
              Sair da conta
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-hubbr-border flex items-center justify-between">
          <p className="text-xs text-hubbr-text-secondary/60">HubBR — Criado por TavinBR</p>
          <button
            onClick={handleSave}
            disabled={loading}
            className="btn btn-primary disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
