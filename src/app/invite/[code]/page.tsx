'use client';

import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface InviteData {
  group: {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
    memberCount: number;
  };
  invitation: {
    code: string;
    expiresAt: string | null;
  };
}

export default function InvitePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const code = params.code as string;

  const [invite, setInvite] = useState<InviteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    fetchInvite();
  }, [code]);

  const fetchInvite = async () => {
    try {
      const res = await fetch(`/api/groups/invite/${code}`);
      if (res.ok) {
        const data = await res.json();
        setInvite(data);
      } else {
        const data = await res.json();
        setError(data.error || 'Convite inválido');
      }
    } catch {
      setError('Erro ao carregar convite');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!session) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/invite/${code}`)}`);
      return;
    }

    setJoining(true);
    try {
      const res = await fetch(`/api/groups/invite/${code}`, {
        method: 'POST',
      });

      if (res.ok) {
        setJoined(true);
        toast.success(`Você entrou no grupo ${invite?.group.name}!`);
        setTimeout(() => {
          router.push('/app');
        }, 1500);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao entrar no grupo');
      }
    } catch {
      toast.error('Erro ao entrar no grupo');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-hubbr-bg flex items-center justify-center">
        <div className="flex items-center gap-2 text-hubbr-text-secondary">
          <div className="w-5 h-5 border-2 border-hubbr-500 border-t-transparent rounded-full animate-spin" />
          <span>Carregando convite...</span>
        </div>
      </div>
    );
  }

  if (error || !invite) {
    return (
      <div className="min-h-screen bg-hubbr-bg flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">😔</div>
          <h1 className="text-2xl font-display font-bold text-hubbr-text mb-2">
            Convite inválido
          </h1>
          <p className="text-hubbr-text-secondary mb-6">
            {error || 'Este convite não existe ou expirou.'}
          </p>
          <Link href="/" className="btn btn-primary">
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  if (joined) {
    return (
      <div className="min-h-screen bg-hubbr-bg flex items-center justify-center p-4">
        <div className="text-center max-w-md animate-bounce-in">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-display font-bold text-hubbr-text mb-2">
            Você entrou!
          </h1>
          <p className="text-hubbr-text-secondary mb-4">
            Redirecionando para o HubBR...
          </p>
          <div className="flex items-center justify-center gap-2 text-hubbr-text-secondary">
            <div className="w-4 h-4 border-2 border-hubbr-500 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hubbr-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Invite Card */}
        <div className="bg-hubbr-surface border border-hubbr-border rounded-2xl p-8 shadow-xl text-center">
          <div className="text-sm text-hubbr-text-secondary mb-6">
            Você foi convidado para:
          </div>

          {/* Group Info */}
          <div className="mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-hubbr-card rounded-2xl flex items-center justify-center text-3xl">
              {invite.group.icon || '🏠'}
            </div>
            <h1 className="text-2xl font-display font-bold text-hubbr-text mb-1">
              {invite.group.name}
            </h1>
            {invite.group.description && (
              <p className="text-sm text-hubbr-text-secondary mb-3">
                {invite.group.description}
              </p>
            )}
            <p className="text-xs text-hubbr-text-secondary/60">
              {invite.group.memberCount} {invite.group.memberCount === 1 ? 'membro' : 'membros'}
            </p>
          </div>

          {/* Join Button */}
          {status === 'unauthenticated' ? (
            <div className="space-y-3">
              <p className="text-sm text-hubbr-text-secondary">
                Faça login para entrar no grupo
              </p>
              <button
                onClick={() => router.push(`/login?callbackUrl=${encodeURIComponent(`/invite/${code}`)}`)}
                className="btn btn-primary w-full py-3"
              >
                Fazer login e entrar
              </button>
              <Link href="/" className="btn btn-secondary w-full py-3">
                Voltar
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                onClick={handleJoin}
                disabled={joining}
                className="btn btn-primary w-full py-3 text-base disabled:opacity-50"
              >
                {joining ? 'Entrando...' : 'Entrar no grupo'}
              </button>
              <Link href="/app" className="btn btn-secondary w-full py-3">
                Ir para o HubBR
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center mt-6 text-sm text-hubbr-text-secondary/40">
          HubBR — Criado por TavinBR
        </p>
      </div>
    </div>
  );
}
