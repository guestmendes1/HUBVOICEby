'use client';

import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { X, Check } from 'lucide-react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

const statusOptions = [
  { value: 'online', label: 'Online', icon: '🟢', color: 'text-green-400' },
  { value: 'away', label: 'Ausente', icon: '🟡', color: 'text-yellow-400' },
  { value: 'busy', label: 'Ocupado', icon: '🔴', color: 'text-red-400' },
  { value: 'invisible', label: 'Invisível', icon: '⚫', color: 'text-gray-400' },
];

export function ProfileModal() {
  const { data: session } = useSession();
  const { setShowProfileModal, user, setUser } = useAppStore();
  const [displayName, setDisplayName] = useState(user?.profile?.displayName || user?.name || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [status, setStatus] = useState(user?.profile?.status || 'online');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio: bio.trim(),
          status,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        toast.success('Perfil atualizado!');
        setShowProfileModal(false);
      } else {
        toast.error('Erro ao atualizar perfil');
      }
    } catch {
      toast.error('Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowProfileModal(false)} />

      <div className="relative bg-hubbr-surface border border-hubbr-border rounded-2xl w-full max-w-md shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hubbr-border">
          <h2 className="text-lg font-display font-bold text-hubbr-text">
            Meu Perfil
          </h2>
          <button
            onClick={() => setShowProfileModal(false)}
            className="p-1 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-5">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            {session?.user?.image ? (
              <div className="relative w-20 h-20 rounded-full overflow-hidden ring-4 ring-hubbr-500/20">
                <Image src={session.user.image} alt="Profile" fill className="object-cover" />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-full bg-hubbr-500 flex items-center justify-center text-white text-2xl font-bold ring-4 ring-hubbr-500/20">
                {(displayName || '?').charAt(0).toUpperCase()}
              </div>
            )}
            <p className="mt-2 text-xs text-hubbr-text-secondary">{session?.user?.email}</p>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Nome de exibição
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Como os outros te verão"
              className="input"
              maxLength={30}
            />
            <p className="mt-1 text-xs text-hubbr-text-secondary/60">
              Este é o nome que aparece para outros usuários no HubBR
            </p>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Conte um pouco sobre você..."
              className="input resize-none h-20"
              maxLength={200}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStatus(opt.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all ${
                    status === opt.value
                      ? 'bg-hubbr-500/20 border border-hubbr-500/50 text-hubbr-text'
                      : 'bg-hubbr-card border border-hubbr-border text-hubbr-text-secondary hover:bg-hubbr-hover'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                  {status === opt.value && <Check size={14} className="ml-auto text-hubbr-500" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-hubbr-border flex items-center justify-end gap-3">
          <button
            onClick={() => setShowProfileModal(false)}
            className="btn btn-secondary"
          >
            Cancelar
          </button>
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
