'use client';

import { useAppStore } from '@/store/useAppStore';
import { Plus, Users, MessageSquare, Phone, ArrowRight } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';

export function WelcomeView() {
  const { data: session } = useSession();
  const { groups, setSelectedGroupId, setShowCreateGroupModal } = useAppStore();
  const { user } = useAppStore();

  const displayName = user?.profile?.displayName || session?.user?.name || 'Usuário';

  return (
    <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
      <div className="max-w-lg w-full text-center">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="text-5xl mb-4">👋</div>
          <h1 className="text-3xl font-display font-bold text-hubbr-text mb-2">
            Bem-vindo ao HubBR, {displayName}!
          </h1>
          <p className="text-hubbr-text-secondary text-lg">
            Conecte-se com seus grupos, amigos e comunidades.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <button
            onClick={() => setShowCreateGroupModal(true)}
            className="flex-1 btn btn-primary py-3 text-base"
          >
            <Plus size={18} className="mr-2" />
            Criar grupo
          </button>
        </div>

        {/* Recent Groups */}
        {groups.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-hubbr-text-secondary uppercase tracking-wider mb-4">
              Seus grupos
            </h2>
            <div className="space-y-2">
              {groups.slice(0, 5).map((group) => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroupId(group.id)}
                  className="w-full flex items-center gap-3 p-3 bg-hubbr-card border border-hubbr-border rounded-xl hover:bg-hubbr-hover hover:border-hubbr-500/30 transition-all group"
                >
                  <div className="w-10 h-10 bg-hubbr-bg rounded-xl flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                    {group.icon || '🏠'}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h3 className="text-sm font-semibold text-hubbr-text truncate">{group.name}</h3>
                    <p className="text-xs text-hubbr-text-secondary">
                      {group.members?.length || 0} membros · {group.channels?.length || 0} canais
                    </p>
                  </div>
                  <ArrowRight size={16} className="text-hubbr-text-secondary group-hover:text-hubbr-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {groups.length === 0 && (
          <div className="p-6 bg-hubbr-card border border-hubbr-border rounded-xl">
            <div className="text-3xl mb-3">🚀</div>
            <h3 className="text-hubbr-text font-medium mb-1">Comece agora!</h3>
            <p className="text-sm text-hubbr-text-secondary mb-4">
              Crie um grupo ou entre em uma comunidade existente usando um link de convite.
            </p>
            <button
              onClick={() => setShowCreateGroupModal(true)}
              className="btn btn-primary"
            >
              <Plus size={16} className="mr-1" />
              Criar primeiro grupo
            </button>
          </div>
        )}

        {/* Footer */}
        <p className="mt-10 text-xs text-hubbr-text-secondary/40">
          HubBR — Criado por TavinBR
        </p>
      </div>
    </div>
  );
}
