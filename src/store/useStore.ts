// ============================================
// Глобальное состояние приложения (Zustand)
// ============================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User, Contact, Call, Activity, WSIncomingCall,
  ChatMessage, Sentiment, AiAnalysis,
} from '../types';
import {
  MOCK_USERS, MOCK_CONTACTS, MOCK_CALLS, MOCK_ACTIVITIES, MOCK_MESSAGES,
} from '../data/mockData';

interface NotificationItem {
  id: string;
  type: 'incoming_call' | 'call_ended' | 'analysis_complete' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  payload?: WSIncomingCall;
  timestamp: string;
  read: boolean;
}

interface CRMStore {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => Contact;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  getContactById: (id: string) => Contact | undefined;
  importContacts: (contacts: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>[], fileName?: string) => number;

  calls: Call[];
  addCall: (call: Omit<Call, 'id'>) => Call;
  updateCall: (id: string, updates: Partial<Call>) => void;
  getCallById: (id: string) => Call | undefined;
  makeCall: (phoneNumber: string, contactId?: string) => Call;
  activeCallId: string | null;
  setActiveCall: (callId: string | null) => void;

  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => Activity;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  getActivitiesByContact: (contactId: string) => Activity[];

  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id'>) => ChatMessage;
  markMessageRead: (id: string) => void;
  getMessagesByContact: (contactId: string) => ChatMessage[];
  getUnreadMessageCount: (contactId?: string) => number;
  analyzeContactCommunication: (contactId: string) => void;

  notifications: NotificationItem[];
  addNotification: (n: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  unreadCount: number;

  simulateIncomingCall: () => void;
  simulateAnalysisComplete: (callId: string) => void;
  simulateIncomingMessage: (contactId?: string) => void;

  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

const MOCK_PASSWORDS: Record<string, string> = {
  'admin@crmpro.ru': 'admin123',
  'manager1@crmpro.ru': 'manager123',
  'manager2@crmpro.ru': 'manager123',
  'operator@crmpro.ru': 'operator123',
};

export const useStore = create<CRMStore>()(
  persist(
    (set, get) => ({
      // Аутентификация
      currentUser: null,
      isAuthenticated: false,
      login: (email, password) => {
        const expectedPwd = MOCK_PASSWORDS[email];
        if (!expectedPwd || expectedPwd !== password) return false;
        const user = MOCK_USERS.find((u) => u.email === email);
        if (!user) return false;
        set({ currentUser: user, isAuthenticated: true });
        return true;
      },
      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },

      // Контакты
      contacts: MOCK_CONTACTS,
      addContact: (contactData) => {
        const newContact: Contact = {
          ...contactData,
          id: generateId(),
          score: contactData.score ?? 0,
          tags: contactData.tags ?? [],
          emails: contactData.emails ?? [],
          phones: contactData.phones ?? [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ contacts: [newContact, ...state.contacts] }));
        return newContact;
      },
      updateContact: (id, updates) => {
        set((state) => ({
          contacts: state.contacts.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },
      deleteContact: (id) => {
        set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) }));
      },
      getContactById: (id) => get().contacts.find((c) => c.id === id),

      // Excel Import
      importContacts: (newContacts, fileName = 'Excel') => {
        const { currentUser } = get();
        const now = new Date().toISOString();
        const imported: Contact[] = newContacts.map((c) => ({
          ...c,
          id: generateId(),
          score: c.score ?? 50,
          tags: c.tags ?? ['Импорт'],
          emails: c.emails ?? [],
          phones: c.phones ?? [],
          createdBy: currentUser?.id ?? 'u1',
          createdAt: now,
          updatedAt: now,
        }));
        set((state) => ({ contacts: [...imported, ...state.contacts] }));

        const activities: Activity[] = imported.map((contact) => {
          const customFieldNames = Object.keys(contact.customFields ?? {});
          const standardFields = ['имя', 'фамилия', 'телефон', 'email', 'компания', 'должность'];
          const allFields = [...standardFields, ...customFieldNames];
          return {
            id: generateId(),
            contactId: contact.id,
            userId: currentUser?.id ?? 'u1',
            type: 'import' as const,
            title: 'Импорт из Excel',
            description: `Контакт импортирован из файла "${fileName}". Загружены поля: ${allFields.join(', ')}.`,
            completed: true,
            priority: 'low' as const,
            createdAt: now,
            metadata: { fileName, fields: allFields },
          };
        });
        set((state) => ({ activities: [...activities, ...state.activities] }));
        return imported.length;
      },

      // Звонки
      calls: MOCK_CALLS,
      activeCallId: null,
      addCall: (callData) => {
        const newCall: Call = { ...callData, id: generateId() };
        set((state) => ({ calls: [newCall, ...state.calls] }));
        return newCall;
      },
      updateCall: (id, updates) => {
        set((state) => ({
          calls: state.calls.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        }));
      },
      getCallById: (id) => get().calls.find((c) => c.id === id),
      setActiveCall: (callId) => set({ activeCallId: callId }),
      makeCall: (phoneNumber, contactId) => {
        const { currentUser, contacts } = get();
        const contact = contactId ? contacts.find((c) => c.id === contactId) : undefined;
        const newCall: Call = {
          id: generateId(),
          contactId,
          contact,
          userId: currentUser?.id ?? 'unknown',
          type: 'outgoing',
          status: 'active',
          phoneNumber,
          duration: 0,
          startedAt: new Date().toISOString(),
          recordingStatus: 'pending',
          providerCallId: `mcn-mock-${generateId()}`,
          providerName: 'MCN Telecom (Mock)',
          analysisStatus: 'pending',
        };
        set((state) => ({ calls: [newCall, ...state.calls], activeCallId: newCall.id }));
        const duration = Math.floor(Math.random() * 420) + 60;
        setTimeout(() => {
          get().updateCall(newCall.id, {
            status: 'completed',
            duration,
            endedAt: new Date().toISOString(),
            recordingStatus: 'downloaded',
            recordingUrl: `https://mock-storage.crmpro.ru/recordings/${newCall.id}.mp3`,
          });
          get().setActiveCall(null);
          if (contactId) {
            get().addActivity({
              contactId,
              userId: currentUser?.id ?? 'u1',
              type: 'call',
              callId: newCall.id,
              title: 'Исходящий звонок',
              description: `Исходящий звонок на ${phoneNumber}. Длительность: ${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}.`,
              completed: true,
              priority: 'medium',
              metadata: { duration, phoneNumber, callId: newCall.id },
            });
          }
          get().addNotification({
            type: 'call_ended',
            title: 'Звонок завершён',
            message: `Звонок на ${phoneNumber} завершён. Длительность: ${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`,
          });
          setTimeout(() => {
            get().simulateAnalysisComplete(newCall.id);
          }, 5000);
        }, 8000);
        return newCall;
      },

      // Активности
      activities: MOCK_ACTIVITIES,
      addActivity: (activityData) => {
        const newActivity: Activity = {
          ...activityData,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ activities: [newActivity, ...state.activities] }));
        return newActivity;
      },
      updateActivity: (id, updates) => {
        set((state) => ({
          activities: state.activities.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        }));
      },
      deleteActivity: (id) => {
        set((state) => ({ activities: state.activities.filter((a) => a.id !== id) }));
      },
      getActivitiesByContact: (contactId) => get().activities.filter((a) => a.contactId === contactId),

      // Chat messages
      messages: MOCK_MESSAGES,
      addMessage: (messageData) => {
        const newMessage: ChatMessage = { ...messageData, id: generateId() };
        set((state) => ({ messages: [newMessage, ...state.messages] }));
        const channelLabel = messageData.channel === 'telegram' ? 'Telegram'
          : messageData.channel === 'email' ? 'Email' : 'WhatsApp';
        get().addActivity({
          contactId: messageData.contactId,
          userId: get().currentUser?.id ?? 'u1',
          type: messageData.channel,
          messageId: newMessage.id,
          title: `${messageData.direction === 'outbound' ? 'Исходящее' : 'Входящее'} сообщение ${channelLabel}`,
          description: messageData.text.slice(0, 120),
          completed: true,
          priority: 'low',
          metadata: { channel: messageData.channel, direction: messageData.direction },
        });
        return newMessage;
      },
      markMessageRead: (id) => {
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
        }));
      },
      getMessagesByContact: (contactId) => get().messages.filter((m) => m.contactId === contactId),
      getUnreadMessageCount: (contactId) => {
        const msgs = get().messages;
        if (contactId) return msgs.filter((m) => m.contactId === contactId && !m.read && m.direction === 'inbound').length;
        return msgs.filter((m) => !m.read && m.direction === 'inbound').length;
      },

      analyzeContactCommunication: (contactId) => {
        const messages = get().messages.filter((m) => m.contactId === contactId);
        if (messages.length === 0) return;
        const positiveCount = messages.filter((m) => m.aiSentiment === 'positive').length;
        const negativeCount = messages.filter((m) => m.aiSentiment === 'negative').length;
        const totalAnalyzed = messages.filter((m) => m.aiSentiment).length;
        let sentiment: Sentiment = 'neutral';
        if (totalAnalyzed > 0) {
          const ratio = positiveCount / totalAnalyzed;
          if (ratio > 0.6) sentiment = 'positive';
          else if (negativeCount / totalAnalyzed > 0.4) sentiment = 'negative';
        }
        const allTags = messages.flatMap((m) => m.aiTags ?? []);
        const tagCounts: Record<string, number> = {};
        allTags.forEach((t) => { tagCounts[t] = (tagCounts[t] ?? 0) + 1; });
        const keyTopics = Object.entries(tagCounts)
          .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag]) => tag);
        const score = Math.min(95, Math.max(20, 50 + positiveCount * 10 - negativeCount * 15 + messages.length * 2));
        const suggestedActions: string[] = [];
        if (sentiment === 'positive') suggestedActions.push('Предложить расширение контракта');
        if (keyTopics.includes('цена')) suggestedActions.push('Подготовить специальное предложение по цене');
        if (keyTopics.includes('демо')) suggestedActions.push('Назначить демонстрацию продукта');
        if (suggestedActions.length === 0) suggestedActions.push('Продолжить диалог', 'Уточнить потребности клиента');
        const analysis: AiAnalysis = {
          summary: `Проанализировано ${messages.length} сообщений. Клиент настроен ${sentiment === 'positive' ? 'позитивно' : sentiment === 'negative' ? 'негативно' : 'нейтрально'}.`,
          sentiment, score, keyTopics, suggestedActions, processedAt: new Date().toISOString(),
        };
        get().updateContact(contactId, { communicationAnalysis: analysis });
        get().addNotification({
          type: 'analysis_complete',
          title: 'ИИ-анализ завершён',
          message: `Анализ переписки завершён. Настроение: ${sentiment === 'positive' ? 'позитивное' : sentiment === 'negative' ? 'негативное' : 'нейтральное'}.`,
        });
      },

      // Уведомления
      notifications: [],
      addNotification: (n) => {
        const newNotif: NotificationItem = {
          ...n,
          id: generateId(),
          timestamp: new Date().toISOString(),
          read: false,
        };
        set((state) => ({
          notifications: [newNotif, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1,
        }));
      },
      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }));
      },
      clearNotifications: () => {
        set({ notifications: [], unreadCount: 0 });
      },
      unreadCount: 0,

      simulateIncomingCall: () => {
        const { contacts } = get();
        const randomContact = contacts[Math.floor(Math.random() * contacts.length)];
        const phone = randomContact?.phones[0]?.number ?? '+7 (999) 000-00-00';
        const newCall: Call = {
          id: generateId(),
          contactId: randomContact?.id,
          contact: randomContact,
          userId: get().currentUser?.id ?? 'u1',
          type: 'incoming',
          status: 'active',
          phoneNumber: phone,
          duration: 0,
          startedAt: new Date().toISOString(),
          recordingStatus: 'pending',
          providerCallId: `mcn-incoming-${generateId()}`,
          providerName: 'MCN Telecom (Mock)',
          analysisStatus: 'pending',
        };
        set((state) => ({ calls: [newCall, ...state.calls], activeCallId: newCall.id }));
        get().addNotification({
          type: 'incoming_call',
          title: 'Входящий звонок',
          message: `${randomContact ? randomContact.firstName + ' ' + randomContact.lastName : 'Неизвестный'} — ${phone}`,
          payload: { callId: newCall.id, phone, contactId: randomContact?.id, contact: randomContact },
        });
        setTimeout(() => {
          const duration = Math.floor(Math.random() * 300) + 60;
          get().updateCall(newCall.id, {
            status: 'completed', duration, endedAt: new Date().toISOString(), recordingStatus: 'downloaded',
          });
          get().setActiveCall(null);
          setTimeout(() => get().simulateAnalysisComplete(newCall.id), 4000);
        }, 30000);
      },

      simulateAnalysisComplete: (callId) => {
        const sentiments: Array<Sentiment> = ['positive', 'neutral', 'negative'];
        const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
        const score = Math.floor(Math.random() * 60) + 30;
        const mockAnalysis = {
          id: generateId(),
          callId,
          transcription: [
            { speaker: 'operator' as const, text: 'Здравствуйте, как могу помочь?', startTime: 0, endTime: 4 },
            { speaker: 'client' as const, text: 'Да, хотел узнать подробнее о вашем продукте.', startTime: 5, endTime: 10 },
          ],
          summary: 'Клиент интересовался продуктом. Получена базовая информация.',
          sentiment, score,
          objections: score < 50 ? ['Высокая цена'] : [],
          checklistPassed: ['Приветствие', 'Выявление потребности'],
          checklistFailed: score < 50 ? ['Назначение следующего шага'] : [],
          entities: { nextAction: 'Отправить КП' },
          modelUsed: 'YandexGPT (Mock)',
          processedAt: new Date().toISOString(),
        };
        get().updateCall(callId, { analysisStatus: 'completed', analysis: mockAnalysis });
        get().addNotification({
          type: 'analysis_complete',
          title: 'Анализ звонка готов',
          message: `Оценка: ${score}/100. Настроение: ${sentiment === 'positive' ? 'позитивное' : sentiment === 'negative' ? 'негативное' : 'нейтральное'}.`,
        });
      },

      simulateIncomingMessage: (contactId) => {
        const { contacts } = get();
        const contact = contactId ? contacts.find(c => c.id === contactId) : contacts[Math.floor(Math.random() * contacts.length)];
        if (!contact) return;
        const channels = ['telegram', 'email', 'whatsapp'] as const;
        const channel = channels[Math.floor(Math.random() * channels.length)];
        const texts = [
          'Добрый день! Хотел уточнить по нашему вопросу.',
          'Когда сможете ответить по поводу договора?',
          'Спасибо за информацию! Рассмотрим и сообщим.',
          'Нас интересует ваше предложение. Можем обсудить?',
        ];
        const text = texts[Math.floor(Math.random() * texts.length)];
        get().addMessage({
          contactId: contact.id,
          channel,
          direction: 'inbound',
          text,
          timestamp: new Date().toISOString(),
          read: false,
          aiSentiment: 'neutral',
        });
        const channelLabel = channel === 'telegram' ? 'Telegram' : channel === 'email' ? 'Email' : 'WhatsApp';
        get().addNotification({
          type: 'info',
          title: `Новое сообщение ${channelLabel}`,
          message: `${contact.firstName} ${contact.lastName}: ${text.slice(0, 60)}`,
        });
      },

      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      searchQuery: '',
      setSearchQuery: (q) => set({ searchQuery: q }),
    }),
    {
      name: 'crm-pro-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        contacts: state.contacts,
        calls: state.calls,
        activities: state.activities,
        messages: state.messages,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
