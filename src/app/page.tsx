'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/app');
    }
  }, [status, router]);

  return (
    <div className="min-h-screen bg-hubbr-bg flex items-center justify-center">
      <div className="text-center max-w-lg px-4">
        {/* Logo */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-primary mb-6 shadow-lg shadow-hubbr-500/25">
            <span className="text-3xl font-bold text-white">H</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">
            HubBR
          </h1>
          <p className="text-hubbr-text-secondary text-lg">
            Conecte. Converse. Compartilhe.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="p-4 rounded-xl bg-hubbr-surface border border-hubbr-border">
            <div className="text-2xl mb-2">💬</div>
            <p className="text-sm text-hubbr-text-secondary">Chat em tempo real</p>
          </div>
          <div className="p-4 rounded-xl bg-hubbr-surface border border-hubbr-border">
            <div className="text-2xl mb-2">📞</div>
            <p className="text-sm text-hubbr-text-secondary">Chamadas de vídeo</p>
          </div>
          <div className="p-4 rounded-xl bg-hubbr-surface border border-hubbr-border">
            <div className="text-2xl mb-2">👥</div>
            <p className="text-sm text-hubbr-text-secondary">Grupos e comunidades</p>
          </div>
        </div>

        {/* Buttons */}
        {status === 'loading' ? (
          <div className="flex items-center justify-center gap-2 text-hubbr-text-secondary">
            <div className="w-5 h-5 border-2 border-hubbr-500 border-t-transparent rounded-full animate-spin" />
            <span>Carregando...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Link
              href="/login"
              className="btn btn-primary w-full py-3 text-base"
            >
              Entrar com Google
            </Link>
            <Link
              href="/login"
              className="btn btn-secondary w-full py-3 text-base"
            >
              Criar conta
            </Link>
          </div>
        )}

        {/* Footer */}
        <p className="mt-10 text-sm text-hubbr-text-secondary/60">
          HubBR — Criado por TavinBR
        </p>
      </div>
    </div>
  );
}
