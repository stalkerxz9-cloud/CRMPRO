// ============================================
// Основные типы данных CRM системы
// ============================================

export type UserRole = 'admin' | 'manager' | 'operator';
export type CallType = 'incoming' | 'outgoing';
export type CallStatus = 'pending' | 'active' | 'completed' | 'missed' | 'failed';
export type RecordingStatus = 'pending' | 'downloaded' | 'processed' | 'failed';
export type AnalysisStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type ActivityType = 'call' | 'meeting' | 'task' | 'note' | 'import' | 'system' | 'telegram' | 'email' | 'whatsapp';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt: string;
}

export interface ContactPhone {
  number: string;
  type: 'mobile' | 'work' | 'home' | 'other';
  isPrimary?: boolean;
}

// ============================================
// Чат-сообщение (Telegram / Email / WhatsApp)
// ============================================
export type MessageChannel = 'telegram' | 'email' | 'whatsapp';
export type MessageDirection = 'inbound' | 'outbound';

export interface ChatMessage {
  id: string;
  contactId: string;
  channel: MessageChannel;
  direction: MessageDirection;
  text: string;
  subject?: string;
  from?: string;
  to?: string;
  timestamp: string;
  read: boolean;
  attachments?: string[];
  aiSentiment?: Sentiment;
  aiSummary?: string;
  aiTags?: string[];
}

export interface AiAnalysis {
  summary: string;
  sentiment: Sentiment;
  score: number;
  keyTopics: string[];
  suggestedActions: string[];
  processedAt: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  company?: string;
  position?: string;
  emails: string[];
  phones: ContactPhone[];
  tags: string[];
  source?: string;
  website?: string;
  telegramHandle?: string;
  telegramChatId?: string;
  emailAddress?: string;
  whatsappNumber?: string;
  notes?: string;
  score: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  customFields?: Record<string, string>;
  communicationAnalysis?: AiAnalysis;
}

export interface Call {
  id: string;
  contactId?: string;
  contact?: Contact;
  userId: string;
  user?: User;
  type: CallType;
  status: CallStatus;
  phoneNumber: string;
  duration: number;
  startedAt: string;
  endedAt?: string;
  recordingUrl?: string;
  recordingStatus: RecordingStatus;
  providerCallId?: string;
  providerName: string;
  analysisStatus: AnalysisStatus;
  analysis?: CallAnalysis;
  notes?: string;
}

export interface TranscriptSegment {
  speaker: 'operator' | 'client';
  text: string;
  startTime: number;
  endTime: number;
  confidence?: number;
}

export interface ExtractedEntities {
  product?: string;
  amount?: string;
  date?: string;
  nextAction?: string;
}

export interface CallAnalysis {
  id: string;
  callId: string;
  transcription: TranscriptSegment[];
  summary: string;
  sentiment: Sentiment;
  score: number;
  objections: string[];
  checklistPassed: string[];
  checklistFailed: string[];
  entities: ExtractedEntities;
  modelUsed: string;
  processedAt: string;
  rawText?: string;
}

export interface Activity {
  id: string;
  contactId: string;
  userId: string;
  user?: User;
  type: ActivityType;
  callId?: string;
  messageId?: string;
  title?: string;
  description: string;
  dueDate?: string;
  completed: boolean;
  priority: TaskPriority;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface DashboardStats {
  totalContacts: number;
  totalCalls: number;
  callsToday: number;
  avgCallDuration: number;
  conversionRate: number;
  activeManagers: number;
}

export interface CallsByDay {
  date: string;
  incoming: number;
  outgoing: number;
  missed: number;
}

export interface ManagerStats {
  userId: string;
  name: string;
  totalCalls: number;
  avgScore: number;
  avgDuration: number;
  conversionRate: number;
  positiveCalls: number;
}

export type WSEventType =
  | 'incoming_call'
  | 'call_started'
  | 'call_ended'
  | 'analysis_complete'
  | 'notification';

export interface WSEvent {
  type: WSEventType;
  payload: WSIncomingCall | WSCallStarted | WSCallEnded | WSAnalysisComplete | WSNotification;
}

export interface WSIncomingCall {
  callId: string;
  phone: string;
  contactId?: string;
  contact?: Contact;
}

export interface WSCallStarted {
  callId: string;
  contactId?: string;
}

export interface WSCallEnded {
  callId: string;
  duration: number;
  recordingUrl?: string;
}

export interface WSAnalysisComplete {
  callId: string;
  summary: string;
  score: number;
  sentiment: Sentiment;
}

export interface WSNotification {
  title: string;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Excel Import types
export interface ImportedContact {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  position?: string;
  source?: string;
  [key: string]: string | undefined;
}
