import { create } from 'zustand';
import { User, Conversation, Message } from './db-seed';
import { db } from './supabase';

interface AppState {
  currentLanguage: 'EN' | 'KN';
  setLanguage: (lang: 'EN' | 'KN') => void;
  
  currentUser: User;
  setCurrentUser: (userId: string) => void;
  
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  
  sidebarExpanded: boolean;
  toggleSidebar: () => void;
  setSidebarExpanded: (expanded: boolean) => void;
  
  alerts: any[];
  loadAlerts: () => void;
  dismissAlert: (id: string) => void;
  markAllAlertsRead: () => void;
  
  voiceMode: boolean;
  setVoiceMode: (mode: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentLanguage: 'EN',
  setLanguage: (lang) => set({ currentLanguage: lang }),
  
  // Default to Investigator Praveen Kumar
  currentUser: typeof window !== 'undefined' && localStorage.getItem('anvesha_current_user')
    ? JSON.parse(localStorage.getItem('anvesha_current_user')!)
    : db.getUsers()[0],

  setCurrentUser: (userId) => {
    const user = db.getUserById(userId);
    if (user) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('anvesha_current_user', JSON.stringify(user));
      }
      set({ currentUser: user });
    }
  },
  
  activeConversationId: null,
  setActiveConversationId: (id) => set({ activeConversationId: id }),
  
  sidebarExpanded: true,
  toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  
  alerts: typeof window !== 'undefined' ? db.getAlerts() : [],
  loadAlerts: () => set({ alerts: db.getAlerts() }),
  dismissAlert: (id) => {
    const updated = db.dismissAlert(id);
    set({ alerts: updated });
  },
  markAllAlertsRead: () => {
    const updated = db.markAllAlertsRead();
    set({ alerts: updated });
  },
  
  voiceMode: false,
  setVoiceMode: (mode) => set({ voiceMode: mode })
}));
