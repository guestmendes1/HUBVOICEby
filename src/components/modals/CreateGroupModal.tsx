'use client';

import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export function CreateGroupModal() {
  const { setShowCreateGroupModal, addGroup, setSelectedGroupId } = useAppStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('🏠');
  const [loading, setLoading] = useState(false);

  const icons = ['🏠', '🎮', '💻', '🎵', '🎨', '📚', '⚽', '🎬', '🚀', '🌟', '💡', '🔧', '🎯', '🎲', '🔥'];

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Digite um nome para o grupo');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, icon }),
      });

      if (res.ok) {
        const group = await res.json();
        addGroup(group);
        setSelectedGroupId(group.id);
        setShowCreateGroupModal(false);
        toast.success(`Grupo "${group.name}" criado!`);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao criar grupo');
      }
    } catch {
      toast.error('Erro ao criar grupo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setShowCreateGroupModal(false)}
      />

      {/* Modal */}
      <div className="relative bg-hubbr-surface border border-hubbr-border rounded-2xl w-full max-w-md shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hubbr-border">
          <h2 className="text-lg font-display font-bold text-hubbr-text">
            Criar seu grupo
          </h2>
          <button
            onClick={() => setShowCreateGroupModal(false)}
            className="p-1 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-4">
          {/* Icon Selector */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Ícone do grupo
            </label>
            <div className="flex flex-wrap gap-2">
              {icons.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setIcon(emoji)}
                  className={`w-10 h-10 text-xl rounded-xl flex items-center justify-center transition-all ${
                    icon === emoji
                      ? 'bg-hubbr-500 scale-110 ring-2 ring-hubbr-500/50'
                      : 'bg-hubbr-card hover:bg-hubbr-hover'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Nome do grupo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Gamers Brasil"
              className="input"
              autoFocus
              maxLength={50}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
              Descrição <span className="text-hubbr-text-secondary/50">(opcional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o propósito do grupo..."
              className="input resize-none h-20"
              maxLength={200}
            />
          </div>

          {/* Preview */}
          <div className="p-4 bg-hubbr-card rounded-xl border border-hubbr-border">
            <p className="text-xs text-hubbr-text-secondary mb-2">Pré-visualização</p>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-hubbr-bg rounded-xl flex items-center justify-center text-2xl">
                {icon}
              </div>
              <div>
                <h3 className="font-semibold text-hubbr-text">{name || 'Nome do grupo'}</h3>
                <p className="text-xs text-hubbr-text-secondary truncate">
                  {description || 'Sem descrição'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-hubbr-border flex items-center justify-end gap-3">
          <button
            onClick={() => setShowCreateGroupModal(false)}
            className="btn btn-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || loading}
            className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Criando...' : 'Criar grupo'}
          </button>
        </div>
      </div>
    </div>
  );
}
