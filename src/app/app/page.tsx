'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { GroupSidebar } from '@/components/sidebars/GroupSidebar';
import { ChannelSidebar } from '@/components/sidebars/ChannelSidebar';
import { MemberSidebar } from '@/components/sidebars/MemberSidebar';
import { ChatArea } from '@/components/chat/ChatArea';
import { CallArea } from '@/components/call/CallArea';
import { WelcomeView } from '@/components/views/WelcomeView';
import { CreateGroupModal } from '@/components/modals/CreateGroupModal';
import { GroupSettingsModal } from '@/components/modals/GroupSettingsModal';
import { ProfileModal } from '@/components/modals/ProfileModal';
import { SettingsModal } from '@/components/modals/SettingsModal';
import { MobileNav } from '@/components/mobile/MobileNav';

export default function AppPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const {
    user,
    setUser,
    groups,
    setGroups,
    selectedGroupId,
    setSelectedGroupId,
    selectedChannelId,
    channels,
    setChannels,
    currentCall,
    showCreateGroupModal,
    setShowCreateGroupModal,
    showGroupSettingsModal,
    showProfileModal,
    showSettingsModal,
  } = useAppStore();

  const [loading, setLoading] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch user data and groups
  useEffect(() => {
    if (status === 'authenticated') {
      fetchUserData();
    }
  }, [status]);

  // Fetch channels when group is selected
  useEffect(() => {
    if (selectedGroupId) {
      fetchChannels(selectedGroupId);
    } else {
      setChannels([]);
    }
  }, [selectedGroupId]);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/user');
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      }

      const groupsRes = await fetch('/api/groups');
      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData);
        
        // Auto-select first group
        if (groupsData.length > 0 && !selectedGroupId) {
          setSelectedGroupId(groupsData[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChannels = async (groupId: string) => {
    try {
      const res = await fetch(`/api/groups/${groupId}/channels`);
      if (res.ok) {
        const channelsData = await res.json();
        setChannels(channelsData);
        
        // Auto-select first text channel
        const textChannel = channelsData.find((c: any) => c.type === 'text');
        if (textChannel) {
          useAppStore.getState().setSelectedChannelId(textChannel.id);
        }
      }
    } catch (error) {
      console.error('Error fetching channels:', error);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="h-screen bg-hubbr-bg flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl gradient-primary mb-4 shadow-lg shadow-hubbr-500/25">
            <span className="text-2xl font-bold text-white">H</span>
          </div>
          <div className="flex items-center gap-2 text-hubbr-text-secondary">
            <div className="w-4 h-4 border-2 border-hubbr-500 border-t-transparent rounded-full animate-spin" />
            <span>Carregando HubBR...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null;
  const selectedChannel = channels.find((c) => c.id === selectedChannelId) || null;
  const isInCall = currentCall !== null;

  return (
    <div className="h-screen bg-hubbr-bg flex overflow-hidden">
      {/* Mobile Navigation */}
      <MobileNav />

      {/* Group Sidebar */}
      <div className="hidden md:flex">
        <GroupSidebar />
      </div>

      {/* Channel Sidebar */}
      <div className={`hidden md:flex ${!selectedGroupId ? 'hidden' : ''}`}>
        {selectedGroupId && <ChannelSidebar group={selectedGroup} />}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedChannelId && selectedChannel ? (
          isInCall ? (
            <CallArea channel={selectedChannel} group={selectedGroup} />
          ) : (
            <ChatArea channel={selectedChannel} group={selectedGroup} />
          )
        ) : (
          <WelcomeView />
        )}
      </div>

      {/* Member Sidebar */}
      {selectedGroupId && selectedChannelId && !isInCall && (
        <div className="hidden lg:flex">
          <MemberSidebar group={selectedGroup} />
        </div>
      )}

      {/* Modals */}
      {showCreateGroupModal && <CreateGroupModal />}
      {showGroupSettingsModal && <GroupSettingsModal />}
      {showProfileModal && <ProfileModal />}
      {showSettingsModal && <SettingsModal />}
    </div>
  );
}
