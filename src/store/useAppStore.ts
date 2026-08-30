import { create } from 'zustand';

export interface UserProfile {
  id: string;
  displayName: string | null;
  bio: string | null;
  status: string;
}

export interface UserSettingsData {
  theme: string;
  notifications: boolean;
  soundEnabled: boolean;
  language: string;
}

export interface UserData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  profile: UserProfile | null;
  userSettings?: UserSettingsData | null;
}

export interface GroupData {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  ownerId: string;
  inviteCode: string;
  members: any[];
  channels: ChannelData[];
  owner: any;
}

export interface ChannelData {
  id: string;
  groupId: string;
  name: string;
  type: 'text' | 'voice';
  description: string | null;
  meetSpaces?: any[];
}

export interface MessageData {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  type: string;
  attachments: string;
  replyToId: string | null;
  editedAt: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
    profile: UserProfile | null;
  };
  replyTo?: MessageData | null;
  reactions?: any[];
}

export interface CallParticipantData {
  id: string;
  meetSpaceId: string;
  userId: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  joinedAt: string;
  user: UserData;
}

export interface MeetSpaceData {
  id: string;
  channelId: string;
  meetUrl: string | null;
  status: string;
  createdBy: string;
  participants: CallParticipantData[];
}

interface AppState {
  // User
  user: UserData | null;
  setUser: (user: UserData | null) => void;

  // Groups
  groups: GroupData[];
  setGroups: (groups: GroupData[]) => void;
  addGroup: (group: GroupData) => void;
  updateGroup: (group: GroupData) => void;

  // Selected group
  selectedGroupId: string | null;
  setSelectedGroupId: (id: string | null) => void;

  // Channels
  channels: ChannelData[];
  setChannels: (channels: ChannelData[]) => void;
  addChannel: (channel: ChannelData) => void;

  // Selected channel
  selectedChannelId: string | null;
  setSelectedChannelId: (id: string | null) => void;

  // Messages
  messages: Record<string, MessageData[]>;
  setMessages: (channelId: string, messages: MessageData[]) => void;
  addMessage: (channelId: string, message: MessageData) => void;
  updateMessage: (channelId: string, message: MessageData) => void;
  removeMessage: (channelId: string, messageId: string) => void;

  // Call
  currentCall: MeetSpaceData | null;
  setCurrentCall: (call: MeetSpaceData | null) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  isVideoOn: boolean;
  setIsVideoOn: (videoOn: boolean) => void;
  isScreenSharing: boolean;
  setIsScreenSharing: (sharing: boolean) => void;

  // Typing indicators
  typingUsers: Record<string, string[]>;
  setTypingUsers: (channelId: string, users: string[]) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  channelSidebarOpen: boolean;
  setChannelSidebarOpen: (open: boolean) => void;
  memberSidebarOpen: boolean;
  setMemberSidebarOpen: (open: boolean) => void;
  showCreateGroupModal: boolean;
  setShowCreateGroupModal: (show: boolean) => void;
  showGroupSettingsModal: boolean;
  setShowGroupSettingsModal: (show: boolean) => void;
  showProfileModal: boolean;
  setShowProfileModal: (show: boolean) => void;
  showSettingsModal: boolean;
  setShowSettingsModal: (show: boolean) => void;

  // Notifications
  notificationCount: number;
  incrementNotifications: () => void;
  clearNotifications: () => void;

  // Helpers
  getSelectedGroup: () => GroupData | null;
  getSelectedChannel: () => ChannelData | null;
}

export const useAppStore = create<AppState>((set, get) => ({
  // User
  user: null,
  setUser: (user) => set({ user }),

  // Groups
  groups: [],
  setGroups: (groups) => set({ groups }),
  addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
  updateGroup: (group) =>
    set((state) => ({
      groups: state.groups.map((g) => (g.id === group.id ? group : g)),
    })),

  // Selected group
  selectedGroupId: null,
  setSelectedGroupId: (id) => set({ selectedGroupId: id, selectedChannelId: null }),

  // Channels
  channels: [],
  setChannels: (channels) => set({ channels }),
  addChannel: (channel) => set((state) => ({ channels: [...state.channels, channel] })),

  // Selected channel
  selectedChannelId: null,
  setSelectedChannelId: (id) => set({ selectedChannelId: id }),

  // Messages
  messages: {},
  setMessages: (channelId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [channelId]: messages },
    })),
  addMessage: (channelId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: [...(state.messages[channelId] || []), message],
      },
    })),
  updateMessage: (channelId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).map((m) =>
          m.id === message.id ? message : m
        ),
      },
    })),
  removeMessage: (channelId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).filter(
          (m) => m.id !== messageId
        ),
      },
    })),

  // Call
  currentCall: null,
  setCurrentCall: (call) => set({ currentCall: call }),
  isMuted: false,
  setIsMuted: (muted) => set({ isMuted: muted }),
  isVideoOn: true,
  setIsVideoOn: (videoOn) => set({ isVideoOn: videoOn }),
  isScreenSharing: false,
  setIsScreenSharing: (sharing) => set({ isScreenSharing: sharing }),

  // Typing indicators
  typingUsers: {},
  setTypingUsers: (channelId, users) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [channelId]: users },
    })),

  // UI State
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  channelSidebarOpen: true,
  setChannelSidebarOpen: (open) => set({ channelSidebarOpen: open }),
  memberSidebarOpen: true,
  setMemberSidebarOpen: (open) => set({ memberSidebarOpen: open }),
  showCreateGroupModal: false,
  setShowCreateGroupModal: (show) => set({ showCreateGroupModal: show }),
  showGroupSettingsModal: false,
  setShowGroupSettingsModal: (show) => set({ showGroupSettingsModal: show }),
  showProfileModal: false,
  setShowProfileModal: (show) => set({ showProfileModal: show }),
  showSettingsModal: false,
  setShowSettingsModal: (show) => set({ showSettingsModal: show }),

  // Notifications
  notificationCount: 0,
  incrementNotifications: () =>
    set((state) => ({ notificationCount: state.notificationCount + 1 })),
  clearNotifications: () => set({ notificationCount: 0 }),

  // Helpers
  getSelectedGroup: () => {
    const state = get();
    return state.groups.find((g) => g.id === state.selectedGroupId) || null;
  },
  getSelectedChannel: () => {
    const state = get();
    return state.channels.find((c) => c.id === state.selectedChannelId) || null;
  },
}));
