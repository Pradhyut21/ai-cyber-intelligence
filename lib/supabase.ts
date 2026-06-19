import { createClient } from '@supabase/supabase-js';
import {
  SEED_CASES,
  SEED_ACCUSED,
  SEED_VICTIMS,
  SEED_CASE_ACCUSED,
  SEED_RELATIONSHIPS,
  SEED_TRANSACTIONS,
  SEED_CRIME_TRENDS,
  SEED_USERS,
  SEED_CONVERSATIONS,
  SEED_MESSAGES,
  Case,
  Accused,
  Victim,
  CaseAccused,
  Relationship,
  Transaction,
  CrimeTrend,
  User,
  Conversation,
  Message
} from './db-seed';

// Supabase environment variables check
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isLiveSupabase = supabaseUrl !== '' && supabaseAnonKey !== '';

export const supabase = isLiveSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local Mock Database Engine
// Initializes state in localStorage if running locally
const getStoredData = <T>(key: string, initialData: T[]): T[] => {
  if (typeof window === 'undefined') return initialData;
  const stored = localStorage.getItem(`anvesha_${key}`);
  if (!stored) {
    localStorage.setItem(`anvesha_${key}`, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(stored);
};

const setStoredData = <T>(key: string, data: T[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`anvesha_${key}`, JSON.stringify(data));
  }
};

// Database APIs
export const db = {
  getCases: (): Case[] => getStoredData('cases', SEED_CASES),
  
  getCaseById: (id: string): Case | undefined => {
    return db.getCases().find(c => c.id === id);
  },

  getAccused: (): Accused[] => getStoredData('accused', SEED_ACCUSED),

  getAccusedById: (id: string): Accused | undefined => {
    return db.getAccused().find(a => a.id === id);
  },

  getVictims: (): Victim[] => getStoredData('victims', SEED_VICTIMS),

  getVictimsByCaseId: (caseId: string): Victim[] => {
    return db.getVictims().filter(v => v.case_id === caseId);
  },

  getCaseAccused: (): CaseAccused[] => getStoredData('case_accused', SEED_CASE_ACCUSED),

  getAccusedForCase: (caseId: string): (Accused & { role: string })[] => {
    const caseAccused = db.getCaseAccused().filter(ca => ca.case_id === caseId);
    const accused = db.getAccused();
    return caseAccused.map(ca => {
      const acc = accused.find(a => a.id === ca.accused_id)!;
      return { ...acc, role: ca.role };
    }).filter(Boolean);
  },

  getCasesForAccused: (accusedId: string): (Case & { role: string })[] => {
    const caseAccused = db.getCaseAccused().filter(ca => ca.accused_id === accusedId);
    const cases = db.getCases();
    return caseAccused.map(ca => {
      const c = cases.find(cs => cs.id === ca.case_id)!;
      return { ...c, role: ca.role };
    }).filter(Boolean);
  },

  getRelationships: (): Relationship[] => getStoredData('relationships', SEED_RELATIONSHIPS),

  getTransactions: (): Transaction[] => getStoredData('transactions', SEED_TRANSACTIONS),

  getTransactionsByAccusedId: (accusedId: string): Transaction[] => {
    return db.getTransactions().filter(t => t.accused_id === accusedId);
  },

  getCrimeTrends: (): CrimeTrend[] => getStoredData('crime_trends', SEED_CRIME_TRENDS),

  getUsers: (): User[] => getStoredData('users', SEED_USERS),

  getUserById: (id: string): User | undefined => {
    return db.getUsers().find(u => u.id === id);
  },

  getConversations: (userId: string): Conversation[] => {
    return getStoredData('conversations', SEED_CONVERSATIONS).filter(c => c.user_id === userId);
  },

  getMessages: (conversationId: string): Message[] => {
    return getStoredData('messages', SEED_MESSAGES).filter(m => m.conversation_id === conversationId);
  },

  createConversation: (userId: string, title: string): Conversation => {
    const convs = getStoredData('conversations', SEED_CONVERSATIONS);
    const newConv: Conversation = {
      id: `conv_${Date.now()}`,
      user_id: userId,
      title,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    convs.push(newConv);
    setStoredData('conversations', convs);
    return newConv;
  },

  addMessage: (
    conversationId: string, 
    role: 'user' | 'assistant', 
    content: string, 
    language: 'EN' | 'KN', 
    citations: string[]
  ): Message => {
    const messages = getStoredData('messages', SEED_MESSAGES);
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      conversation_id: conversationId,
      role,
      content,
      language,
      citations,
      created_at: new Date().toISOString()
    };
    messages.push(newMessage);
    setStoredData('messages', messages);

    // Update conversation's updated_at timestamp
    const convs = getStoredData('conversations', SEED_CONVERSATIONS);
    const convIndex = convs.findIndex(c => c.id === conversationId);
    if (convIndex !== -1) {
      convs[convIndex].updated_at = new Date().toISOString();
      setStoredData('conversations', convs);
    }

    return newMessage;
  },

  deleteConversation: (conversationId: string): void => {
    const convs = getStoredData('conversations', SEED_CONVERSATIONS);
    const filteredConvs = convs.filter(c => c.id !== conversationId);
    setStoredData('conversations', filteredConvs);

    const msgs = getStoredData('messages', SEED_MESSAGES);
    const filteredMsgs = msgs.filter(m => m.conversation_id !== conversationId);
    setStoredData('messages', filteredMsgs);
  },

  // Early warning Alerts system
  getAlerts: () => {
    if (typeof window === 'undefined') return [];
    const alertsKey = 'anvesha_alerts';
    const stored = localStorage.getItem(alertsKey);
    if (stored) return JSON.parse(stored);

    // Seed alert list if not present
    const seedAlerts = [
      {
        id: 'alert_1',
        severity: 'CRITICAL',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45m ago
        district: 'Bengaluru Urban',
        description: 'Sudden spike in high-value cybercrime transactions flagged from Cuban Park jurisdiction.',
        linked_type: 'case',
        linked_id: 'c_3',
        read: false
      },
      {
        id: 'alert_2',
        severity: 'CRITICAL',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2h ago
        district: 'Davanagere',
        description: 'Organized sand smuggling activity suspected at checkpost #4. Threat reports logged by environmental inspectors.',
        linked_type: 'accused',
        linked_id: 'acc_2',
        read: false
      },
      {
        id: 'alert_3',
        severity: 'WARNING',
        timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(), // 6h ago
        district: 'Mangaluru',
        description: 'Repeat offender Anjali D’Souza reported back in vicinity of local engineering colleges.',
        linked_type: 'accused',
        linked_id: 'acc_5',
        read: false
      },
      {
        id: 'alert_4',
        severity: 'WATCH',
        timestamp: new Date(Date.now() - 1000 * 60 * 720).toISOString(), // 12h ago
        district: 'Mysuru',
        description: 'Forensic audit flags transaction amounting to ₹15 Lakhs under Golden Ranga Finance accounts.',
        linked_type: 'case',
        linked_id: 'c_4',
        read: false
      },
      {
        id: 'alert_5',
        severity: 'WARNING',
        timestamp: new Date(Date.now() - 1000 * 60 * 1440).toISOString(), // 24h ago
        district: 'Kalaburagi',
        description: 'High number of cattle theft reports (3 in last 48 hours) registered under Chowk Station limits.',
        linked_type: 'case',
        linked_id: 'c_6',
        read: false
      }
    ];

    localStorage.setItem(alertsKey, JSON.stringify(seedAlerts));
    return seedAlerts;
  },

  dismissAlert: (id: string) => {
    const alerts = db.getAlerts();
    const updated = alerts.map((a: any) => a.id === id ? { ...a, read: true } : a);
    localStorage.setItem('anvesha_alerts', JSON.stringify(updated));
    return updated;
  },

  markAllAlertsRead: () => {
    const alerts = db.getAlerts();
    const updated = alerts.map((a: any) => ({ ...a, read: true }));
    localStorage.setItem('anvesha_alerts', JSON.stringify(updated));
    return updated;
  }
};
