export interface User {
  id: string;
  username: string;
  name: string;
  phone: string;
  email: string;
  bio: string;
  profileImage: string;
  country: string;
  language: string;
  timezone: string;
  status: "online" | "offline" | "away";
  lastSeen: string;
  isFavorite: boolean;
  isBlocked: boolean;
  avatarColor: string;
  role?: "admin" | "user";
  readReceipts?: boolean;
}

export interface Report {
  id: string;
  messageId: string;
  messageText: string;
  senderName: string;
  senderId: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  timestamp: string;
  status: "pending" | "resolved" | "dismissed";
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  role?: "user" | "assistant" | "system";
  text: string;
  type: "text" | "image" | "audio" | "video" | "document" | "location";
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  duration?: string;
  latitude?: number;
  longitude?: number;
  locationName?: string;
  timestamp: string;
  status: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  readStatus?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  starred: boolean;
  pinned: boolean;
  edited: boolean;
  replyToId?: string;
  reactions: { userId: string; emoji: string }[];
  providerMetadata?: Record<string, any>;
}

export interface Chat {
  id: string;
  name: string;
  title?: string;
  type: "one-to-one" | "group" | "ai_chat";
  avatar?: string;
  avatarColor?: string;
  participants: string[];
  admins: string[];
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
  pinned: boolean;
  archived: boolean;
  isDeleted?: boolean;
  modelUsed?: string;
  userId?: string;
  unreadCount: { [userId: string]: number };
  lastMessage?: {
    text: string;
    timestamp: string;
    senderId: string;
    status?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  };
  typingUsers: string[];
  inviteCode?: string;
}

export interface Story {
  id: string;
  userId: string;
  name: string;
  profileImage?: string;
  avatarColor: string;
  mediaType: "text" | "image";
  mediaUrl?: string;
  textContent?: string;
  backgroundGradient?: string;
  timestamp: string;
  views: string[];
  reactions: { userId: string; emoji: string }[];
  privacy?: "all" | "except" | "only";
  privacyExcludedContacts?: string[];
  privacyAllowedContacts?: string[];
}

export interface CallRecord {
  id: string;
  callerId: string;
  receiverId: string;
  chatName?: string;
  type: "voice" | "video";
  status: "missed" | "completed" | "declined" | "ongoing" | "scheduled";
  timestamp: string;
  durationSeconds: number;
  scheduledTime?: string;
  title?: string;
  reminderSent?: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  category: "auth" | "message" | "group" | "call" | "admin" | "ai";
  message: string;
  userId?: string;
}

export interface ServerMetrics {
  totalRequests: number;
  apiLatencyMs: number;
  activeSessionsCount: number;
  messageDispatched: number;
  aiQueriesIncurred: number;
  cpuUsage: number;
  memoryUsageMB: number;
  serverLoadHistory: {
    time: string;
    cpu: number;
    memory: number;
    latency: number;
  }[];
}

export interface AIStatus {
  activeProvider: "openai" | "gemini" | "none";
  activeModel: string;
  providers: {
    openai: { configured: boolean; model: string };
    gemini: { configured: boolean; model: string };
  };
  database: {
    type: string;
    status: string;
    storagePath: string;
    tablesCount: number;
  };
  version: string;
}
