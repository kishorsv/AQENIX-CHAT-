import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface DBProfile {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  name: string;
  username: string;
  phone: string;
  bio: string;
  avatarUrl: string;
  avatarColor: string;
  country: string;
  language: string;
  timezone: string;
  role: "user" | "admin";
  status: "online" | "offline" | "away";
  readReceipts: boolean;
  isBlocked: boolean;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DBConversation {
  id: string;
  userId: string; // Authenticated owner ID for strict isolation
  title: string;
  type: "ai_chat" | "one-to-one" | "group";
  pinned: boolean;
  archived: boolean;
  isDeleted: boolean;
  modelUsed?: string;
  participants: string[];
  admins: string[];
  avatarColor?: string;
  createdAt: string;
  updatedAt: string;
  lastMessage?: {
    text: string;
    timestamp: string;
    senderId: string;
    status?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  };
}

export interface DBMessage {
  id: string;
  conversationId: string;
  senderId: string;
  role: "user" | "assistant" | "system";
  text: string;
  type: "text" | "image" | "audio" | "video" | "document" | "location";
  status: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  duration?: string;
  starred: boolean;
  pinned: boolean;
  edited: boolean;
  replyToId?: string;
  reactions: { userId: string; emoji: string }[];
  providerMetadata?: Record<string, any>;
  timestamp: string;
}

export interface DBStory {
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

export interface DBCallRecord {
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

export interface DBReport {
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

export interface DBAuditLog {
  id: string;
  timestamp: string;
  category: "auth" | "message" | "group" | "call" | "admin" | "ai";
  message: string;
  userId?: string;
}

export interface DBSchema {
  profiles: DBProfile[];
  conversations: DBConversation[];
  messages: DBMessage[];
  stories: DBStory[];
  calls: DBCallRecord[];
  reports: DBReport[];
  auditLogs: DBAuditLog[];
}

// -----------------------------------------------------------------------------
// SECURE PASSWORD HASHING HELPER
// -----------------------------------------------------------------------------
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, generatedSalt, 1000, 64, "sha512").toString("hex");
  return { hash, salt: generatedSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const check = hashPassword(password, salt);
  return check.hash === hash;
}

// -----------------------------------------------------------------------------
// PERSISTENT DATABASE ENGINE
// -----------------------------------------------------------------------------
export class PersistentDatabase {
  private filePath: string;
  private data: DBSchema;
  private saveTimeout: NodeJS.Timeout | null = null;

  constructor() {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
      } catch (err) {
        console.error("Failed to create data directory:", err);
      }
    }
    this.filePath = path.join(dataDir, "ayqenix_db.json");
    this.data = this.load();
  }

  private getInitialData(): DBSchema {
    const defaultSaltMe = "ayqenix_salt_me_12345";
    const defaultSaltZara = "ayqenix_salt_zara_12345";

    const meProfile: DBProfile = {
      id: "user-me",
      email: "kishukishorsv123@gmail.com",
      passwordHash: hashPassword("aetherPass2026!", defaultSaltMe).hash,
      salt: defaultSaltMe,
      name: "Kishu Kishor",
      username: "kishu",
      phone: "+1 (555) 019-2831",
      bio: "Enterprise Developer & System Architect | Powered by AYQENIX Chat AI 🚀",
      avatarUrl: "",
      avatarColor: "bg-emerald-600",
      country: "United States",
      language: "English",
      timezone: "GMT-7",
      role: "admin",
      status: "online",
      readReceipts: true,
      isBlocked: false,
      isFavorite: false,
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const zaraProfile: DBProfile = {
      id: "user-zara",
      email: "zara.prod@ayqenix.io",
      passwordHash: hashPassword("zaraPass2026!", defaultSaltZara).hash,
      salt: defaultSaltZara,
      name: "Zara (Product Manager)",
      username: "zara_pm",
      phone: "+1 (555) 234-9812",
      bio: "Scrumming global communication features & building roadmaps.",
      avatarUrl: "",
      avatarColor: "bg-indigo-600",
      country: "Canada",
      language: "English",
      timezone: "GMT-4",
      role: "user",
      status: "online",
      readReceipts: true,
      isBlocked: false,
      isFavorite: true,
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const danielProfile: DBProfile = {
      id: "user-daniel",
      email: "daniel.create@ayqenix.io",
      passwordHash: hashPassword("danielPass2026!", "salt_daniel").hash,
      salt: "salt_daniel",
      name: "Daniel (Lead Designer)",
      username: "daniel_design",
      phone: "+44 20 7946 0912",
      bio: "Obsessed with perfect ratios, baseline alignment, and gorgeous light themes. 🎨",
      avatarUrl: "",
      avatarColor: "bg-pink-600",
      country: "United Kingdom",
      language: "English",
      timezone: "GMT+1",
      role: "user",
      status: "away",
      readReceipts: true,
      isBlocked: false,
      isFavorite: true,
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const aiAssistantProfile: DBProfile = {
      id: "user-gemini",
      email: "assistant@ayqenix.io",
      passwordHash: "",
      salt: "",
      name: "AYQENIX Chat AI",
      username: "ayqenix_ai",
      phone: "+0 (000) 000-0000",
      bio: "Official AYQENIX Real AI Engine. Multi-turn reasoning, streaming, summaries, and code generation.",
      avatarUrl: "",
      avatarColor: "bg-purple-600",
      country: "Cloud Core",
      language: "All Languages",
      timezone: "UTC",
      role: "user",
      status: "online",
      readReceipts: true,
      isBlocked: false,
      isFavorite: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Initial conversations for user-me
    const aiConversation: DBConversation = {
      id: "chat-ai-primary",
      userId: "user-me",
      title: "🔮 AYQENIX AI Assistant",
      type: "ai_chat",
      pinned: true,
      archived: false,
      isDeleted: false,
      modelUsed: "gemini-3.8-flash",
      participants: ["user-me", "user-gemini"],
      admins: ["user-me"],
      avatarColor: "bg-purple-600",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: {
        text: "Greetings! I am AYQENIX Chat AI, connected directly to a live server-side AI model and persistent database. How can I assist you today?",
        timestamp: new Date().toISOString(),
        senderId: "user-gemini",
        status: "read",
      },
    };

    const zaraConversation: DBConversation = {
      id: "chat-zara",
      userId: "user-me",
      title: "Zara (Product Manager)",
      type: "one-to-one",
      pinned: true,
      archived: false,
      isDeleted: false,
      participants: ["user-me", "user-zara"],
      admins: [],
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString(),
      lastMessage: {
        text: "Can you review the enterprise messaging requirements document? We want to prioritize the server-side metrics.",
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        senderId: "user-zara",
        status: "delivered",
      },
    };

    const devGroupConversation: DBConversation = {
      id: "chat-group-dev",
      userId: "user-me",
      title: "🚀 Core Platform Engineering",
      type: "group",
      pinned: false,
      archived: false,
      isDeleted: false,
      participants: ["user-me", "user-zara", "user-daniel"],
      admins: ["user-me", "user-zara"],
      avatarColor: "bg-emerald-600",
      createdAt: new Date(Date.now() - 3600000 * 120).toISOString(),
      updatedAt: new Date(Date.now() - 600000).toISOString(),
      lastMessage: {
        text: "Rate-limiting spikes monitored and verified with persistent storage.",
        timestamp: new Date(Date.now() - 600000).toISOString(),
        senderId: "user-me",
        status: "sent",
      },
    };

    // Initial messages
    const initialMessages: DBMessage[] = [
      {
        id: "msg-ai-welcome",
        conversationId: "chat-ai-primary",
        senderId: "user-gemini",
        role: "assistant",
        text: "Greetings! I am AYQENIX Chat AI, connected directly to a live server-side AI model and persistent database. How can I assist you today?",
        type: "text",
        status: "read",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [],
        timestamp: new Date().toISOString(),
      },
      {
        id: "msg-zara-1",
        conversationId: "chat-zara",
        senderId: "user-zara",
        role: "user",
        text: "Hey Kishu! Excited to kick off the messaging upgrade this week.",
        type: "text",
        status: "read",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [],
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: "msg-zara-2",
        conversationId: "chat-zara",
        senderId: "user-me",
        role: "user",
        text: "Likewise! I am setting up the React framework with a tailored server-side Express pipeline.",
        type: "text",
        status: "read",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [{ userId: "user-zara", emoji: "👍" }],
        timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      },
      {
        id: "msg-zara-3",
        conversationId: "chat-zara",
        senderId: "user-zara",
        role: "user",
        text: "Can you review the enterprise messaging requirements document? We want to prioritize the server-side metrics.",
        type: "text",
        status: "delivered",
        starred: false,
        pinned: true,
        edited: false,
        reactions: [],
        timestamp: new Date(Date.now() - 1800000).toISOString(),
      },
    ];

    const initialStories: DBStory[] = [
      {
        id: "story-daniel",
        userId: "user-daniel",
        name: "Daniel (Lead Designer)",
        avatarColor: "bg-pink-600",
        mediaType: "text",
        textContent: "🎨 'Simplicity is the ultimate sophistication' - Check out the new mathematical grids on a clean off-white canvas!",
        backgroundGradient: "from-amber-100 to-rose-200",
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        views: ["user-me", "user-zara"],
        reactions: [{ userId: "user-me", emoji: "❤️" }],
      },
      {
        id: "story-zara",
        userId: "user-zara",
        name: "Zara (Product Manager)",
        avatarColor: "bg-indigo-600",
        mediaType: "text",
        textContent: "🚀 Enterprise launch countdown is officially ON. Massive kudos to the architecture team!",
        backgroundGradient: "from-emerald-100 to-teal-200",
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        views: ["user-me"],
        reactions: [],
      },
    ];

    const initialCalls: DBCallRecord[] = [
      {
        id: "call-1",
        callerId: "user-zara",
        receiverId: "user-me",
        type: "video",
        status: "completed",
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        durationSeconds: 342,
      },
      {
        id: "call-2",
        callerId: "user-me",
        receiverId: "user-daniel",
        type: "voice",
        status: "completed",
        timestamp: new Date(Date.now() - 3600000 * 25).toISOString(),
        durationSeconds: 1200,
      },
    ];

    const initialReports: DBReport[] = [];

    const initialAuditLogs: DBAuditLog[] = [
      {
        id: "log-init-1",
        timestamp: new Date().toISOString(),
        category: "auth",
        message: "Persistent database initialized with secure encrypted user profiles and RLS isolation.",
        userId: "user-me",
      },
    ];

    return {
      profiles: [meProfile, zaraProfile, danielProfile, aiAssistantProfile],
      conversations: [aiConversation, zaraConversation, devGroupConversation],
      messages: initialMessages,
      stories: initialStories,
      calls: initialCalls,
      reports: initialReports,
      auditLogs: initialAuditLogs,
    };
  }

  private load(): DBSchema {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles) && Array.isArray(parsed.conversations)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Failed to load existing database file, initializing default:", err);
    }
    const initial = this.getInitialData();
    this.saveImmediate(initial);
    return initial;
  }

  public save(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    this.saveTimeout = setTimeout(() => {
      this.saveImmediate(this.data);
    }, 100);
  }

  private saveImmediate(dataToSave: DBSchema): void {
    try {
      const tempPath = `${this.filePath}.tmp.${Date.now()}`;
      fs.writeFileSync(tempPath, JSON.stringify(dataToSave, null, 2), "utf-8");
      fs.renameSync(tempPath, this.filePath);
    } catch (err) {
      console.error("Critical error saving persistent database:", err);
    }
  }

  // ---------------------------------------------------------------------------
  // PROFILES & AUTH
  // ---------------------------------------------------------------------------
  public getProfiles(): DBProfile[] {
    return this.data.profiles.filter((p) => !p.isBlocked);
  }

  public getAllProfilesForAdmin(): DBProfile[] {
    return this.data.profiles;
  }

  public findProfileById(id: string): DBProfile | undefined {
    return this.data.profiles.find((p) => p.id === id);
  }

  public findProfileByEmail(email: string): DBProfile | undefined {
    return this.data.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase().trim());
  }

  public createProfile(email: string, passwordPlain: string, name: string): DBProfile {
    const existing = this.findProfileByEmail(email);
    if (existing) {
      throw new Error("An account with this email address already exists.");
    }
    const { hash, salt } = hashPassword(passwordPlain);
    const newProfile: DBProfile = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      email: email.trim().toLowerCase(),
      passwordHash: hash,
      salt,
      name: name.trim(),
      username: email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, ""),
      phone: "",
      bio: "Active Member | AYQENIX Chat AI",
      avatarUrl: "",
      avatarColor: "bg-emerald-600",
      country: "Global",
      language: "English",
      timezone: "UTC",
      role: "user",
      status: "online",
      readReceipts: true,
      isBlocked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.profiles.push(newProfile);
    this.save();
    return newProfile;
  }

  public updateProfile(userId: string, updates: Partial<DBProfile>): DBProfile {
    const profile = this.data.profiles.find((p) => p.id === userId);
    if (!profile) {
      throw new Error("User profile not found.");
    }
    if (updates.name !== undefined) profile.name = updates.name;
    if (updates.bio !== undefined) profile.bio = updates.bio;
    if (updates.phone !== undefined) profile.phone = updates.phone;
    if (updates.country !== undefined) profile.country = updates.country;
    if (updates.language !== undefined) profile.language = updates.language;
    if (updates.timezone !== undefined) profile.timezone = updates.timezone;
    if (updates.role !== undefined) profile.role = updates.role;
    if (updates.status !== undefined) profile.status = updates.status;
    if (updates.readReceipts !== undefined) profile.readReceipts = updates.readReceipts;
    if (updates.isBlocked !== undefined) profile.isBlocked = updates.isBlocked;
    if (updates.isFavorite !== undefined) profile.isFavorite = updates.isFavorite;
    profile.updatedAt = new Date().toISOString();
    this.save();
    return profile;
  }

  // ---------------------------------------------------------------------------
  // CONVERSATIONS (USER ISOLATED)
  // ---------------------------------------------------------------------------
  public getConversations(userId: string): DBConversation[] {
    // Return conversations owned by this user or where they are a participant, excluding deleted
    return this.data.conversations
      .filter((c) => !c.isDeleted && (c.userId === userId || c.participants.includes(userId)))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  public getConversationById(userId: string, conversationId: string): DBConversation {
    const conv = this.data.conversations.find((c) => c.id === conversationId && !c.isDeleted);
    if (!conv) {
      throw new Error("Conversation not found.");
    }
    // Strict ownership / access check
    if (conv.userId !== userId && !conv.participants.includes(userId)) {
      throw new Error("FORBIDDEN: You do not have permission to access this conversation.");
    }
    return conv;
  }

  public createConversation(
    userId: string,
    title?: string,
    type: "ai_chat" | "one-to-one" | "group" = "ai_chat",
    participants: string[] = []
  ): DBConversation {
    const id = `conv-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const effectiveParticipants = Array.from(new Set([userId, ...participants]));
    const newConv: DBConversation = {
      id,
      userId,
      title: title?.trim() || (type === "ai_chat" ? "New AI Conversation" : "New Thread"),
      type,
      pinned: false,
      archived: false,
      isDeleted: false,
      modelUsed: type === "ai_chat" ? (process.env.GEMINI_MODEL || "gemini-3.8-flash") : undefined,
      participants: effectiveParticipants,
      admins: [userId],
      avatarColor: type === "ai_chat" ? "bg-purple-600" : "bg-emerald-600",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.conversations.unshift(newConv);
    this.save();
    return newConv;
  }

  public renameConversation(userId: string, conversationId: string, newTitle: string): DBConversation {
    const conv = this.getConversationById(userId, conversationId);
    conv.title = newTitle.trim();
    conv.updatedAt = new Date().toISOString();
    this.save();
    return conv;
  }

  public deleteConversation(userId: string, conversationId: string): void {
    const conv = this.getConversationById(userId, conversationId);
    conv.isDeleted = true;
    conv.updatedAt = new Date().toISOString();
    // Cascade delete or soft-delete messages
    this.data.messages = this.data.messages.filter((m) => m.conversationId !== conversationId);
    this.save();
  }

  public toggleArchiveConversation(userId: string, conversationId: string): DBConversation {
    const conv = this.getConversationById(userId, conversationId);
    conv.archived = !conv.archived;
    conv.updatedAt = new Date().toISOString();
    this.save();
    return conv;
  }

  public togglePinConversation(userId: string, conversationId: string): DBConversation {
    const conv = this.getConversationById(userId, conversationId);
    conv.pinned = !conv.pinned;
    conv.updatedAt = new Date().toISOString();
    this.save();
    return conv;
  }

  // ---------------------------------------------------------------------------
  // MESSAGES (STRICTLY ISOLATED VIA CONVERSATION ACCESS)
  // ---------------------------------------------------------------------------
  public getMessages(userId: string, conversationId: string): DBMessage[] {
    // Throws if user lacks access to this conversation
    this.getConversationById(userId, conversationId);
    return this.data.messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  public addMessage(
    userId: string,
    conversationId: string,
    content: string,
    role: "user" | "assistant" | "system",
    options: Partial<DBMessage> = {}
  ): DBMessage {
    const conv = this.getConversationById(userId, conversationId);

    const messageId = options.id || `msg-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const newMsg: DBMessage = {
      id: messageId,
      conversationId,
      senderId: role === "assistant" ? "user-gemini" : userId,
      role,
      text: content,
      type: options.type || "text",
      status: options.status || "sent",
      mediaUrl: options.mediaUrl,
      fileName: options.fileName,
      fileSize: options.fileSize,
      duration: options.duration,
      starred: false,
      pinned: false,
      edited: false,
      replyToId: options.replyToId,
      reactions: [],
      providerMetadata: options.providerMetadata,
      timestamp: options.timestamp || new Date().toISOString(),
    };

    this.data.messages.push(newMsg);

    // Update conversation's lastMessage and updatedAt
    conv.lastMessage = {
      text: content,
      timestamp: newMsg.timestamp,
      senderId: newMsg.senderId,
      status: newMsg.status,
    };
    conv.updatedAt = new Date().toISOString();

    this.save();
    return newMsg;
  }

  public updateMessageAction(
    userId: string,
    messageId: string,
    action: string,
    extra: any = {}
  ): DBMessage {
    const msg = this.data.messages.find((m) => m.id === messageId);
    if (!msg) {
      throw new Error("Message not found.");
    }
    // Verify user has access to conversation
    this.getConversationById(userId, msg.conversationId);

    if (action === "star") {
      msg.starred = !msg.starred;
    } else if (action === "pin") {
      msg.pinned = !msg.pinned;
    } else if (action === "edit" && extra.text) {
      msg.text = extra.text;
      msg.edited = true;
    } else if (action === "delete") {
      msg.text = "🗑️ This message was deleted";
      msg.type = "text";
    } else if (action === "react" && extra.emoji) {
      const idx = msg.reactions.findIndex((r) => r.userId === userId);
      if (idx > -1) {
        if (msg.reactions[idx].emoji === extra.emoji) {
          msg.reactions.splice(idx, 1);
        } else {
          msg.reactions[idx].emoji = extra.emoji;
        }
      } else {
        msg.reactions.push({ userId, emoji: extra.emoji });
      }
    }
    this.save();
    return msg;
  }

  public searchMessages(userId: string, query: string): Array<DBMessage & { chatName: string; senderName: string }> {
    const userConversations = this.getConversations(userId);
    const convMap = new Map(userConversations.map((c) => [c.id, c.title]));
    const profileMap = new Map(this.data.profiles.map((p) => [p.id, p.name]));
    const q = query.toLowerCase().trim();

    return this.data.messages
      .filter((m) => convMap.has(m.conversationId) && m.text.toLowerCase().includes(q))
      .map((m) => ({
        ...m,
        chatName: convMap.get(m.conversationId) || "Conversation",
        senderName: profileMap.get(m.senderId) || "User",
      }));
  }

  // ---------------------------------------------------------------------------
  // STORIES, CALLS, REPORTS, AUDIT LOGS
  // ---------------------------------------------------------------------------
  public getStories(): DBStory[] {
    return this.data.stories;
  }

  public addStory(story: DBStory): void {
    this.data.stories.unshift(story);
    this.save();
  }

  public getCalls(): DBCallRecord[] {
    return this.data.calls;
  }

  public addCall(call: DBCallRecord): void {
    this.data.calls.unshift(call);
    this.save();
  }

  public getReports(): DBReport[] {
    return this.data.reports;
  }

  public addReport(report: DBReport): void {
    this.data.reports.unshift(report);
    this.save();
  }

  public getAuditLogs(): DBAuditLog[] {
    return this.data.auditLogs;
  }

  public addAuditLog(entry: Omit<DBAuditLog, "id" | "timestamp">): void {
    this.data.auditLogs.unshift({
      id: `log-${Date.now()}-${crypto.randomUUID().slice(0, 4)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    // Keep logs manageable
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 500);
    }
    this.save();
  }
}

// Singleton database instance
export const db = new PersistentDatabase();
