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
  status: "sending" | "sent" | "delivered" | "read";
  readStatus?: "sending" | "sent" | "delivered" | "read";
  starred: boolean;
  pinned: boolean;
  edited: boolean;
  replyToId?: string;
  reactions: { userId: string; emoji: string }[];
}

export interface Chat {
  id: string;
  name: string;
  type: "one-to-one" | "group";
  avatar?: string;
  avatarColor?: string;
  participants: string[];
  admins: string[];
  createdBy?: string;
  createdAt: string;
  pinned: boolean;
  archived: boolean;
  unreadCount: { [userId: string]: number };
  lastMessage?: {
    text: string;
    timestamp: string;
    senderId: string;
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
}

export interface CallRecord {
  id: string;
  callerId: string;
  receiverId: string;
  chatName?: string;
  type: "voice" | "video";
  status: "missed" | "completed" | "declined" | "ongoing";
  timestamp: string;
  durationSeconds: number;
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
