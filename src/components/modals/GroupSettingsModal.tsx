'use client';

import { useAppStore } from '@/store/useAppStore';
import { useState, useEffect } from 'react';
import {
  X, Copy, Link, Users, Settings, Trash2, LogOut,
  Crown, Shield, Star, UserMinus, Edit2, Check, Plus
} from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';

export function GroupSettingsModal() {
  const {
    setShowGroupSettingsModal,
    selectedGroupId,
    groups,
    user,
    updateGroup,
    setSelectedGroupId,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'settings' | 'members' | 'invite'>('members');
  const [inviteLink, setInviteLink] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [descriptionValue, setDescriptionValue] = useState('');

  const group = groups.find((g) => g.id === selectedGroupId);

  useEffect(() => {
    if (group) {
      setNameValue(group.name);
      setDescriptionValue(group.description || '');
      generateInvite();
    }
  }, [group]);

  const generateInvite = async () => {
    if (!group) return;
    try {
      const res = await fetch('/api/groups/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: group.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setInviteLink(`${window.location.origin}/invite/${data.code}`);
      }
    } catch {
      toast.error('Erro ao gerar convite');
    }
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(inviteLink);
    toast.success('Link copiado!');
  };

  const handleSaveSettings = async () => {
    if (!group) return;
    try {
      const res = await fetch(`/api/groups/${group.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameValue.trim(),
          description: descriptionValue.trim(),
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateGroup(updated);
        setEditingName(false);
        toast.success('Grupo atualizado!');
      }
    } catch {
      toast.error('Erro ao atualizar grupo');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!group) return;
    try {
      const res = await fetch(`/api/groups/${group.id}/members?memberId=${memberId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Membro removido');
        // Refresh group data
        const groupRes = await fetch(`/api/groups/${group.id}`);
        if (groupRes.ok) {
          const updated = await groupRes.json();
          updateGroup(updated);
        }
      }
    } catch {
      toast.error('Erro ao remover membro');
    }
  };

  const handleLeaveGroup = async () => {
    if (!group || !user) return;
    const membership = group.members?.find((m: any) => m.userId === user.id);
    if (membership?.role === 'owner') {
      toast.error('O dono não pode sair do grupo');
      return;
    }
    try {
      const res = await fetch(`/api/groups/${group.id}/members?memberId=${membership?.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSelectedGroupId(null);
        setShowGroupSettingsModal(false);
        toast.success('Você saiu do grupo');
      }
    } catch {
      toast.error('Erro ao sair do grupo');
    }
  };

  const handleDeleteGroup = async () => {
    if (!group) return;
    if (!confirm('Tem certeza que deseja excluir este grupo? Esta ação não pode ser desfeita.')) return;
    try {
      const res = await fetch(`/api/groups/${group.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSelectedGroupId(null);
        setShowGroupSettingsModal(false);
        toast.success('Grupo excluído');
      }
    } catch {
      toast.error('Erro ao excluir grupo');
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    if (!group) return;
    try {
      const res = await fetch(`/api/groups/${group.id}/members`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, role: newRole }),
      });
      if (res.ok) {
        toast.success('Permissão atualizada');
        const groupRes = await fetch(`/api/groups/${group.id}`);
        if (groupRes.ok) {
          const updated = await groupRes.json();
          updateGroup(updated);
        }
      }
    } catch {
      toast.error('Erro ao atualizar permissão');
    }
  };

  if (!group) return null;

  const myMembership = group.members?.find((m: any) => m.userId === user?.id);
  const isOwner = myMembership?.role === 'owner';
  const isAdmin = myMembership?.role === 'admin' || isOwner;

  const roleLabels: Record<string, string> = {
    owner: 'Dono',
    admin: 'Admin',
    moderator: 'Moderador',
    member: 'Membro',
  };

  const roleIcons: Record<string, any> = {
    owner: Crown,
    admin: Shield,
    moderator: Star,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowGroupSettingsModal(false)} />

      <div className="relative bg-hubbr-surface border border-hubbr-border rounded-2xl w-full max-w-lg max-h-[80vh] shadow-2xl animate-scale-in overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hubbr-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{group.icon || '🏠'}</span>
            <div>
              <h2 className="font-display font-bold text-hubbr-text">{group.name}</h2>
              <p className="text-xs text-hubbr-text-secondary">{group.members?.length || 0} membros</p>
            </div>
          </div>
          <button
            onClick={() => setShowGroupSettingsModal(false)}
            className="p-1 text-hubbr-text-secondary hover:text-hubbr-text hover:bg-hubbr-hover rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-hubbr-border flex-shrink-0">
          {(['members', 'invite', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-hubbr-text border-b-2 border-hubbr-500'
                  : 'text-hubbr-text-secondary hover:text-hubbr-text'
              }`}
            >
              {tab === 'members' && <Users size={14} className="inline mr-1.5" />}
              {tab === 'invite' && <Link size={14} className="inline mr-1.5" />}
              {tab === 'settings' && <Settings size={14} className="inline mr-1.5" />}
              {tab === 'members' ? 'Membros' : tab === 'invite' ? 'Convites' : 'Configurações'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className="space-y-2">
              {group.members?.map((member: any) => {
                const profile = member.user?.profile;
                const name = profile?.displayName || member.user?.name || 'Usuário';
                const RoleIcon = roleIcons[member.role];
                const isCurrentUser = member.userId === user?.id;

                return (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-hubbr-card rounded-xl">
                    <div className="flex items-center gap-3">
                      {member.user?.image ? (
                        <div className="relative w-10 h-10 rounded-full overflow-hidden">
                          <Image src={member.user.image} alt={name} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-hubbr-500 flex items-center justify-center text-white font-bold">
                          {name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-hubbr-text">{name}</span>
                          {isCurrentUser && <span className="text-xs text-hubbr-text-secondary">(você)</span>}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-hubbr-text-secondary">
                          {RoleIcon && <RoleIcon size={10} />}
                          {roleLabels[member.role]}
                        </div>
                      </div>
                    </div>

                    {isAdmin && !isCurrentUser && member.role !== 'owner' && (
                      <div className="flex items-center gap-1">
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          className="bg-hubbr-bg border border-hubbr-border rounded-lg px-2 py-1 text-xs text-hubbr-text"
                        >
                          <option value="member">Membro</option>
                          <option value="moderator">Moderador</option>
                          {isOwner && <option value="admin">Admin</option>}
                        </select>
                        <button
                          onClick={() => handleRemoveMember(member.id)}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Remover"
                        >
                          <UserMinus size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Invite Tab */}
          {activeTab === 'invite' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
                  Link de convite
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteLink}
                    readOnly
                    className="input flex-1 text-sm"
                  />
                  <button
                    onClick={handleCopyInvite}
                    className="btn btn-primary flex-shrink-0"
                  >
                    <Copy size={16} className="mr-1" />
                    Copiar
                  </button>
                </div>
                <p className="mt-2 text-xs text-hubbr-text-secondary">
                  Qualquer pessoa com este link poderá entrar no grupo.
                </p>
              </div>

              <button
                onClick={generateInvite}
                className="btn btn-secondary w-full"
              >
                <Plus size={16} className="mr-1" />
                Gerar novo link
              </button>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
                  Nome do grupo
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                    className="input flex-1"
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-hubbr-text-secondary mb-2">
                  Descrição
                </label>
                <textarea
                  value={descriptionValue}
                  onChange={(e) => setDescriptionValue(e.target.value)}
                  className="input resize-none h-20"
                  disabled={!isAdmin}
                />
              </div>

              {isAdmin && (
                <button onClick={handleSaveSettings} className="btn btn-primary w-full">
                  <Check size={16} className="mr-1" />
                  Salvar alterações
                </button>
              )}

              <div className="border-t border-hubbr-border pt-4 mt-4">
                {!isOwner ? (
                  <button onClick={handleLeaveGroup} className="btn btn-danger w-full">
                    <LogOut size={16} className="mr-1" />
                    Sair do grupo
                  </button>
                ) : (
                  <button onClick={handleDeleteGroup} className="btn btn-danger w-full">
                    <Trash2 size={16} className="mr-1" />
                    Excluir grupo
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
