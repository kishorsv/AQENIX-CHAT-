import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// -----------------------------------------------------------------------------
// LAZY GEMINI API CLIENT SETUP
// -----------------------------------------------------------------------------
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not set or configured.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// -----------------------------------------------------------------------------
// IN-MEMORY DATABASE & DATA STRUCTURES
// -----------------------------------------------------------------------------
interface User {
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
  role: "admin" | "user";
  readReceipts?: boolean;
}

interface Report {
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

interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  type: "text" | "image" | "audio" | "video" | "document" | "location";
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  duration?: string; // For audio/video
  latitude?: number;
  longitude?: number;
  locationName?: string;
  timestamp: string;
  status: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  readStatus?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  starred: boolean;
  pinned: boolean;
  edited: boolean;
  replyToId?: string; // For replies
  reactions: { userId: string; emoji: string }[];
}

interface Chat {
  id: string;
  name: string;
  type: "one-to-one" | "group";
  avatar?: string;
  avatarColor?: string;
  participants: string[]; // User IDs
  admins: string[]; // For groups
  createdBy?: string;
  createdAt: string;
  pinned: boolean;
  archived: boolean;
  unreadCount: { [userId: string]: number };
  lastMessage?: {
    text: string;
    timestamp: string;
    senderId: string;
    status?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  };
  typingUsers: string[]; // User IDs currently typing
  inviteCode?: string; // For group joins
}

interface Story {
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
  views: string[]; // User IDs who viewed
  reactions: { userId: string; emoji: string }[];
  privacy?: "all" | "except" | "only";
  privacyExcludedContacts?: string[];
  privacyAllowedContacts?: string[];
}

interface CallRecord {
  id: string;
  callerId: string;
  receiverId: string;
  chatName?: string; // For groups
  type: "voice" | "video";
  status: "missed" | "completed" | "declined" | "ongoing" | "scheduled";
  timestamp: string;
  durationSeconds: number;
  scheduledTime?: string;
  title?: string;
  reminderSent?: boolean;
}

interface AuditLog {
  id: string;
  timestamp: string;
  category: "auth" | "message" | "group" | "call" | "admin" | "ai";
  message: string;
  userId?: string;
}

// -----------------------------------------------------------------------------
// SEED INITIAL DATABASE STATE
// -----------------------------------------------------------------------------
const USERS: User[] = [
  {
    id: "user-me",
    username: "kishu",
    name: "Kishu Kishor",
    phone: "+1 (555) 019-2831",
    email: "kishukishorsv123@gmail.com",
    bio: "Enterprise Developer & System Architect | Powered by AYQENIX Chat AI 🚀",
    profileImage: "",
    country: "United States",
    language: "English",
    timezone: "GMT-7",
    status: "online",
    lastSeen: "Just now",
    isFavorite: false,
    isBlocked: false,
    avatarColor: "bg-emerald-600",
    role: "admin",
    readReceipts: true,
  },
  {
    id: "user-zara",
    username: "zara_pm",
    name: "Zara (Product Manager)",
    phone: "+1 (555) 234-9812",
    email: "zara.prod@ayqenix.io",
    bio: "Scrumming global communication features & building roadmaps. Talk to me about Q3 deliverables!",
    profileImage: "",
    country: "Canada",
    language: "English",
    timezone: "GMT-4",
    status: "online",
    lastSeen: "Just now",
    isFavorite: true,
    isBlocked: false,
    avatarColor: "bg-indigo-600",
    role: "user",
  },
  {
    id: "user-daniel",
    username: "daniel_design",
    name: "Daniel (Lead Designer)",
    phone: "+44 20 7946 0912",
    email: "daniel.create@ayqenix.io",
    bio: "Obsessed with perfect ratios, baseline alignment, and gorgeous light themes. 🎨",
    profileImage: "",
    country: "United Kingdom",
    language: "English",
    timezone: "GMT+1",
    status: "away",
    lastSeen: "5m ago",
    isFavorite: true,
    isBlocked: false,
    avatarColor: "bg-pink-600",
    role: "user",
  },
  {
    id: "user-aanya",
    username: "aanya_dev",
    name: "Aanya Sharma",
    phone: "+91 98765 43210",
    email: "aanya.sharma@ayqenix.io",
    bio: "Lead Systems Engineer in Bengaluru 🇮🇳. Building low-latency VoIP & Mesh protocols.",
    profileImage: "",
    country: "India",
    language: "Hindi / English",
    timezone: "GMT+5:30",
    status: "online",
    lastSeen: "Just now",
    isFavorite: true,
    isBlocked: false,
    avatarColor: "bg-amber-600",
    role: "user",
  },
  {
    id: "user-kenji",
    username: "kenji_tokyo",
    name: "Kenji Sato",
    phone: "+81 3 5555 0142",
    email: "kenji.tokyo@ayqenix.io",
    bio: "Tokyo Infrastructure Specialist 🇯🇵. Optimizing 5G satellite relay routes.",
    profileImage: "",
    country: "Japan",
    language: "Japanese / English",
    timezone: "GMT+9",
    status: "online",
    lastSeen: "Just now",
    isFavorite: false,
    isBlocked: false,
    avatarColor: "bg-red-600",
    role: "user",
  },
  {
    id: "user-tariq",
    username: "tariq_dubai",
    name: "Tariq Al-Maktoum",
    phone: "+971 4 321 8899",
    email: "tariq.dubai@ayqenix.io",
    bio: "Enterprise Security Operations in Dubai 🇦🇪. End-to-end encryption auditor.",
    profileImage: "",
    country: "United Arab Emirates",
    language: "Arabic / English",
    timezone: "GMT+4",
    status: "online",
    lastSeen: "12m ago",
    isFavorite: false,
    isBlocked: false,
    avatarColor: "bg-cyan-600",
    role: "user",
  },
  {
    id: "user-sophia",
    username: "sophia_tech",
    name: "Sophia (Tech Support)",
    phone: "+65 6789 0123",
    email: "sophia.support@ayqenix.io",
    bio: "Resolving production issues 24/7. Ask me anything, or let my Gemini Auto-Responder help!",
    profileImage: "",
    country: "Singapore",
    language: "English",
    timezone: "GMT+8",
    status: "online",
    lastSeen: "Just now",
    isFavorite: false,
    isBlocked: false,
    avatarColor: "bg-orange-600",
    role: "user",
  },
  {
    id: "user-gemini",
    username: "ayqenix_ai",
    name: "AYQENIX AI Assistant",
    phone: "+0 (000) 000-0000",
    email: "gemini@ayqenix.io",
    bio: "Official AI Companion. Powered by Gemini 3.6 Flash. I can summarize, translate, answer questions, or generate ideas!",
    profileImage: "",
    country: "Cloud Engine",
    language: "All Languages",
    timezone: "UTC",
    status: "online",
    lastSeen: "Always active",
    isFavorite: true,
    isBlocked: false,
    avatarColor: "bg-purple-600",
    role: "user",
  }
];

const CHATS: Chat[] = [
  {
    id: "chat-zara",
    name: "Zara (Product Manager)",
    type: "one-to-one",
    participants: ["user-me", "user-zara"],
    admins: [],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    pinned: true,
    archived: false,
    unreadCount: { "user-me": 0, "user-zara": 0 },
    lastMessage: {
      text: "Can you review the enterprise messaging requirements document? We want to prioritize the server-side metrics.",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      senderId: "user-zara",
    },
    typingUsers: [],
  },
  {
    id: "chat-daniel",
    name: "Daniel (Lead Designer)",
    type: "one-to-one",
    participants: ["user-me", "user-daniel"],
    admins: [],
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    pinned: false,
    archived: false,
    unreadCount: { "user-me": 0, "user-daniel": 0 },
    lastMessage: {
      text: "I finished mapping out the responsive grid spacing for the desktop sidebar view. Inner padding rule checked!",
      timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      senderId: "user-daniel",
    },
    typingUsers: [],
  },
  {
    id: "chat-group-dev",
    name: "🚀 Core Platform Engineering",
    type: "group",
    avatarColor: "bg-emerald-600",
    participants: ["user-me", "user-zara", "user-daniel", "user-sophia"],
    admins: ["user-me", "user-zara"],
    createdBy: "user-zara",
    createdAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    pinned: true,
    archived: false,
    unreadCount: { "user-me": 0, "user-zara": 0, "user-daniel": 0, "user-sophia": 0 },
    lastMessage: {
      text: "Sophia, did you see the server logs for the rate-limiting spikes?",
      timestamp: new Date(Date.now() - 600000).toISOString(),
      senderId: "user-me",
      status: "pending",
    },
    typingUsers: [],
    inviteCode: "ENG-CORE-998",
  },
  {
    id: "chat-gemini",
    name: "🔮 AYQENIX AI Assistant",
    type: "one-to-one",
    participants: ["user-me", "user-gemini"],
    admins: [],
    createdAt: new Date().toISOString(),
    pinned: false,
    archived: false,
    unreadCount: { "user-me": 0, "user-gemini": 0 },
    lastMessage: {
      text: "Greetings Kishu! I am your enterprise-grade AI assistant. Ask me to translate, explain architectural logs, draft responses, or search context.",
      timestamp: new Date().toISOString(),
      senderId: "user-gemini",
    },
    typingUsers: [],
  }
];

let MESSAGES: Message[] = [
  {
    id: "msg-zara-1",
    chatId: "chat-zara",
    senderId: "user-zara",
    text: "Hey Kishu! Excited to kick off the messaging upgrade this week.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-zara-2",
    chatId: "chat-zara",
    senderId: "user-me",
    text: "Likewise! I am setting up the React framework with a tailored server-side Express pipeline.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [{ userId: "user-zara", emoji: "👍" }],
  },
  {
    id: "msg-zara-3",
    chatId: "chat-zara",
    senderId: "user-zara",
    text: "Can you review the enterprise messaging requirements document? We want to prioritize the server-side metrics.",
    type: "text",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    status: "delivered",
    starred: false,
    pinned: true,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-daniel-1",
    chatId: "chat-daniel",
    senderId: "user-daniel",
    text: "Just completed the design system for the dark luxury toggle. 🕶️ Make sure neutrals are at least <5% warm saturated.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    status: "read",
    starred: true,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-daniel-2",
    chatId: "chat-daniel",
    senderId: "user-me",
    text: "Will do! No nested cards or unnecessary shadows either. Keep it ultra-clean.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 3.5).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [{ userId: "user-daniel", emoji: "🔥" }],
  },
  {
    id: "msg-daniel-3",
    chatId: "chat-daniel",
    senderId: "user-daniel",
    text: "I finished mapping out the responsive grid spacing for the desktop sidebar view. Inner padding rule checked!",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-gp-1",
    chatId: "chat-group-dev",
    senderId: "user-zara",
    text: "Welcome team to the official Aether Chat workspace! Please post engineering logs here.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-gp-2",
    chatId: "chat-group-dev",
    senderId: "user-daniel",
    text: "Shared the typography pairings: Plus Jakarta Sans with elegance display. High-fidelity rendering look is stellar.",
    type: "text",
    timestamp: new Date(Date.now() - 3600000 * 15).toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-gp-3",
    chatId: "chat-group-dev",
    senderId: "user-me",
    text: "Sophia, did you see the server logs for the rate-limiting spikes?",
    type: "text",
    timestamp: new Date(Date.now() - 600000).toISOString(),
    status: "delivered",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-gemini-1",
    chatId: "chat-gemini",
    senderId: "user-gemini",
    text: "Greetings Kishu! I am your enterprise-grade AI assistant. Ask me to translate, explain architectural logs, draft responses, or search context.",
    type: "text",
    timestamp: new Date().toISOString(),
    status: "read",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  },
  {
    id: "msg-group-dev-queued-1",
    chatId: "chat-group-dev",
    senderId: "user-me",
    text: "Sophia, did you see the server logs for the rate-limiting spikes?",
    type: "text",
    timestamp: new Date(Date.now() - 600000).toISOString(),
    status: "pending",
    readStatus: "pending",
    starred: false,
    pinned: false,
    edited: false,
    reactions: [],
  }
];

let STORIES: Story[] = [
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
  }
];

const CALLS: CallRecord[] = [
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
  {
    id: "call-3",
    callerId: "user-sophia",
    receiverId: "user-me",
    type: "voice",
    status: "missed",
    timestamp: new Date(Date.now() - 3600000 * 50).toISOString(),
    durationSeconds: 0,
  }
];

const REPORTS: Report[] = [
  {
    id: "rep-1",
    messageId: "msg-zara-1",
    messageText: "Hey Kishu! Excited to kick off the messaging upgrade this week.",
    senderName: "Zara (Product Manager)",
    senderId: "user-zara",
    reporterName: "Daniel (Lead Designer)",
    reporterId: "user-daniel",
    reason: "Unsolicited work chat during off-hours",
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    status: "pending"
  },
  {
    id: "rep-2",
    messageId: "msg-gp-2",
    messageText: "Shared the typography pairings: Plus Jakarta Sans with elegance display. High-fidelity rendering look is stellar.",
    senderName: "Daniel (Lead Designer)",
    senderId: "user-daniel",
    reporterName: "Sophia (Tech Support)",
    reporterId: "user-sophia",
    reason: "Spammy design jargon in development channel",
    timestamp: new Date(Date.now() - 3600000 * 10).toISOString(),
    status: "pending"
  }
];

const AUDIT_LOGS: AuditLog[] = [
  { id: "log-1", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), category: "auth", message: "User kishu authenticated via standard session tokens", userId: "user-me" },
  { id: "log-2", timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(), category: "message", message: "Encrypted handshake established for chat-zara" },
  { id: "log-3", timestamp: new Date(Date.now() - 600000).toISOString(), category: "admin", message: "Active server resources: memory allocated: 72MB, health score: 99.8%" },
];

// Server metrics accumulator
const METRICS = {
  totalRequests: 1482,
  apiLatencyMs: 45,
  activeSessionsCount: 5,
  messageDispatched: 429,
  aiQueriesIncurred: 18,
  serverLoadHistory: [
    { time: "08:00", cpu: 12, memory: 54, latency: 42 },
    { time: "09:00", cpu: 18, memory: 56, latency: 45 },
    { time: "10:00", cpu: 22, memory: 58, latency: 48 },
    { time: "11:00", cpu: 15, memory: 59, latency: 39 },
    { time: "12:00", cpu: 29, memory: 61, latency: 50 },
    { time: "13:00", cpu: 25, memory: 63, latency: 46 },
    { time: "14:00", cpu: 14, memory: 62, latency: 44 },
  ]
};

// Auto responses trigger
const REPLIES_PERSONA: { [key: string]: { bio: string; style: string } } = {
  "user-zara": {
    bio: "Product Manager",
    style: "You are Zara, a decisive, energetic Product Manager. Keep replies professional, brief, product-driven, and focused on deliverables and Q3 timelines. Always maintain a helpful corporate posture.",
  },
  "user-daniel": {
    bio: "Lead Designer",
    style: "You are Daniel, a passionate, design-obsessed UI/UX specialist. Talk about typography spacing, margins, pixel perfection, clean layout structures, and cool light schemes. Avoid nested cards and complex glowing drop shadows.",
  },
  "user-sophia": {
    bio: "Tech Support Engineers",
    style: "You are Sophia, a super supportive, patient technical troubleshooting engineer. You talk about rates, logs, error-handling systems, clearing cache, or resetting devices.",
  },
};

// -----------------------------------------------------------------------------
// CORE ROUTE IMPLEMENTATIONS
// -----------------------------------------------------------------------------

// Logger middleware
app.use((req, res, next) => {
  METRICS.totalRequests += 1;
  const start = Date.now();
  res.on("finish", () => {
    const elapsed = Date.now() - start;
    METRICS.apiLatencyMs = Math.round((METRICS.apiLatencyMs * 9 + elapsed) / 10);
  });
  next();
});

// Authentication
app.post("/api/auth/login", (req, res) => {
  const { credential, type, password } = req.body; // supports email or phone
  
  if (!credential || !credential.trim()) {
    return res.status(400).json({ success: false, error: "Please enter a valid credential identifier." });
  }
  if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credential.trim())) {
    return res.status(400).json({ success: false, error: "Invalid corporate email format (e.g. kishu.dev@aether.io)." });
  }
  if (type === "phone" && credential.trim().length < 7) {
    return res.status(400).json({ success: false, error: "Invalid phone line identifier format." });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, error: "Channel key / password must be at least 6 characters long." });
  }

  // Simulated enterprise login
  const logMessage = `User login initiated via ${type}: ${credential}`;
  AUDIT_LOGS.unshift({
    id: "log-" + Date.now(),
    timestamp: new Date().toISOString(),
    category: "auth",
    message: logMessage,
    userId: "user-me",
  });
  res.json({ success: true, user: USERS[0] });
});

app.post("/api/auth/mfa", (req, res) => {
  const { code } = req.body;
  if (!code || code.trim().length !== 6 || !/^\d{6}$/.test(code.trim())) {
    return res.status(400).json({ success: false, error: "Invalid MFA code. Please enter a 6-digit passcode (e.g., 123456)." });
  }
  res.json({ success: true, verified: true });
});

// Users and profile settings
app.get("/api/users", (req, res) => {
  res.json(USERS);
});

app.post("/api/profile/update", (req, res) => {
  const { name, bio, language, country, timezone, role, readReceipts } = req.body;
  const me = USERS.find(u => u.id === "user-me");
  if (me) {
    if (name !== undefined) me.name = name;
    if (bio !== undefined) me.bio = bio;
    if (language !== undefined) me.language = language;
    if (country !== undefined) me.country = country;
    if (timezone !== undefined) me.timezone = timezone;
    if (role !== undefined) me.role = role as any;
    if (readReceipts !== undefined) me.readReceipts = Boolean(readReceipts);
  }
  res.json({ success: true, user: me, users: USERS });
});

app.patch("/api/users/me", (req, res) => {
  const { name, bio, language, country, timezone, role, readReceipts } = req.body;
  const me = USERS.find(u => u.id === "user-me");
  if (me) {
    if (name !== undefined) me.name = name;
    if (bio !== undefined) me.bio = bio;
    if (language !== undefined) me.language = language;
    if (country !== undefined) me.country = country;
    if (timezone !== undefined) me.timezone = timezone;
    if (role !== undefined) me.role = role as any;
    if (readReceipts !== undefined) me.readReceipts = Boolean(readReceipts);
  }
  res.json({ success: true, user: me, users: USERS });
});

app.post("/api/users/me", (req, res) => {
  const { name, bio, language, country, timezone, role, readReceipts } = req.body;
  const me = USERS.find(u => u.id === "user-me");
  if (me) {
    if (name !== undefined) me.name = name;
    if (bio !== undefined) me.bio = bio;
    if (language !== undefined) me.language = language;
    if (country !== undefined) me.country = country;
    if (timezone !== undefined) me.timezone = timezone;
    if (role !== undefined) me.role = role as any;
    if (readReceipts !== undefined) me.readReceipts = Boolean(readReceipts);
  }
  res.json({ success: true, user: me, users: USERS });
});

// Chats
app.get("/api/chats", (req, res) => {
  res.json(CHATS);
});

app.post("/api/chats/create", (req, res) => {
  const { name, type, participants, avatarColor } = req.body;
  const id = `chat-${Date.now()}`;
  const newChat: Chat = {
    id,
    name,
    type,
    participants: ["user-me", ...participants],
    admins: type === "group" ? ["user-me"] : [],
    createdAt: new Date().toISOString(),
    pinned: false,
    archived: false,
    unreadCount: { "user-me": 0 },
    typingUsers: [],
  };
  if (avatarColor) newChat.avatarColor = avatarColor;

  CHATS.unshift(newChat);
  res.json(newChat);
});

// Messages
app.get("/api/messages/pending-queue", (req, res) => {
  const pending = MESSAGES.filter(
    (m) => m.status === "pending" || m.status === "queued" || m.status === "offline"
  ).map((m) => {
    const chat = CHATS.find((c) => c.id === m.chatId);
    const otherParticipantId = chat?.participants.find((p) => p !== "user-me");
    const recipient = otherParticipantId ? USERS.find((u) => u.id === otherParticipantId) : null;
    return {
      ...m,
      chatName: chat ? chat.name : "Conversation",
      chatType: chat ? chat.type : "one-to-one",
      recipientName: recipient ? recipient.name : chat ? chat.name : "Recipient",
      avatarColor: chat?.avatarColor || recipient?.avatarColor || "bg-emerald-600",
    };
  });
  res.json(pending);
});

app.get("/api/messages/search", (req, res) => {
  const query = ((req.query.q as string) || "").toLowerCase().trim();
  if (!query) {
    return res.json([]);
  }
  const results = MESSAGES.filter((m) => m.text.toLowerCase().includes(query)).map((m) => {
    const chat = CHATS.find((c) => c.id === m.chatId);
    const sender = USERS.find((u) => u.id === m.senderId);
    return {
      ...m,
      chatName: chat ? chat.name : "Conversation",
      senderName: sender ? sender.name : "User",
    };
  });
  res.json(results);
});

app.get("/api/chats/:chatId/messages", (req, res) => {
  const { chatId } = req.params;
  const me = USERS.find((u) => u.id === "user-me");
  const readReceipts = me ? me.readReceipts !== false : true;

  if (readReceipts) {
    MESSAGES.forEach((m) => {
      if (m.chatId === chatId && m.senderId !== "user-me" && m.status !== "read") {
        m.status = "read";
        m.readStatus = "read";
      }
    });
  }

  const chat = CHATS.find((c) => c.id === chatId);
  if (chat && chat.unreadCount) {
    chat.unreadCount["user-me"] = 0;
  }

  const chatMessages = MESSAGES.filter((m) => m.chatId === chatId);
  res.json(chatMessages);
});

app.post("/api/chats/:chatId/read", (req, res) => {
  const { chatId } = req.params;
  const me = USERS.find((u) => u.id === "user-me");
  const readReceipts = me ? me.readReceipts !== false : true;

  if (readReceipts) {
    MESSAGES.forEach((m) => {
      if (m.chatId === chatId && m.senderId !== "user-me") {
        m.status = "read";
        m.readStatus = "read";
      }
    });
  }

  const chat = CHATS.find((c) => c.id === chatId);
  if (chat && chat.unreadCount) {
    chat.unreadCount["user-me"] = 0;
  }

  res.json({ success: true, messages: MESSAGES.filter((m) => m.chatId === chatId) });
});

app.post("/api/chats/:chatId/messages", (req, res) => {
  const { chatId } = req.params;
  const { text, type, mediaUrl, fileName, fileSize, replyToId, status: reqStatus } = req.body;

  const initialStatus = reqStatus || "sent";

  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    chatId,
    senderId: "user-me",
    text,
    type: type || "text",
    mediaUrl,
    fileName,
    fileSize,
    timestamp: new Date().toISOString(),
    status: initialStatus,
    readStatus: initialStatus,
    starred: false,
    pinned: false,
    edited: false,
    replyToId,
    reactions: [],
  };

  MESSAGES.push(newMessage);
  METRICS.messageDispatched += 1;

  // Update chat last message
  const chat = CHATS.find(c => c.id === chatId);
  if (chat) {
    chat.lastMessage = {
      text: type === "text" ? text : `[${type}] ${fileName || ""}`,
      timestamp: newMessage.timestamp,
      senderId: "user-me",
      status: initialStatus,
    };
  }

  // AUDIT LOG
  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "message",
    message: `Message of type ${type || "text"} (${initialStatus}) dispatched to chat ${chatId}`,
    userId: "user-me",
  });

  // SIMULATE RESPONSIVENESS FROM THE RECIPIENTS IF NOT QUEUED/OFFLINE/PENDING
  if (initialStatus !== "pending" && initialStatus !== "queued" && initialStatus !== "offline") {
    triggerSimulatedRespondent(chatId, newMessage);
  }

  res.json(newMessage);
});

// Voice message upload endpoint
app.post("/api/audio/upload", (req, res) => {
  const { audioData, fileName, duration, fileSize } = req.body;
  
  if (!audioData) {
    return res.status(400).json({ error: "No audio data provided in request payload." });
  }

  const generatedFileName = fileName || `voice_note_${Date.now()}.webm`;
  const estimatedSize = fileSize || `${Math.round((audioData.length * 0.75) / 1024)} KB`;

  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "message",
    message: `Voice recording audio file uploaded (${generatedFileName}, ${duration || "0:00"})`,
    userId: "user-me",
  });

  res.json({
    success: true,
    mediaUrl: audioData,
    fileName: generatedFileName,
    fileSize: estimatedSize,
    duration: duration || "0:05",
    timestamp: new Date().toISOString(),
  });
});

// Flush/sync queued messages
app.get("/api/messages/pending-queue", (req, res) => {
  const pending = MESSAGES.filter(
    (m) => m.status === "pending" || m.status === "queued" || m.status === "offline"
  ).map((m) => {
    const chat = CHATS.find((c) => c.id === m.chatId);
    let recipientName = chat ? chat.name : "Chat";
    let avatarColor = chat ? chat.avatarColor : "bg-emerald-600";
    if (chat && chat.type === "one-to-one") {
      const otherId = chat.participants.find((p) => p !== "user-me");
      const otherUser = USERS.find((u) => u.id === otherId);
      if (otherUser) {
        recipientName = otherUser.name;
        avatarColor = otherUser.avatarColor;
      }
    }
    return {
      ...m,
      chatName: chat ? chat.name : "Chat",
      recipientName,
      avatarColor,
    };
  });
  res.json(pending);
});

app.post("/api/messages/flush-queue", (req, res) => {
  let flushedCount = 0;
  MESSAGES.forEach((m) => {
    if (m.status === "pending" || m.status === "queued" || m.status === "offline") {
      m.status = "sent";
      m.readStatus = "sent";
      flushedCount++;
      const chat = CHATS.find((c) => c.id === m.chatId);
      if (chat && chat.lastMessage?.timestamp === m.timestamp) {
        chat.lastMessage.status = "sent";
      }
    }
  });
  res.json({ success: true, flushedCount });
});

app.post("/api/messages/:messageId/discard", (req, res) => {
  const { messageId } = req.params;
  const idx = MESSAGES.findIndex((m) => m.id === messageId);
  if (idx !== -1) {
    const msg = MESSAGES[idx];
    MESSAGES.splice(idx, 1);
    const chat = CHATS.find((c) => c.id === msg.chatId);
    if (chat) {
      const remainingForChat = MESSAGES.filter((m) => m.chatId === msg.chatId);
      if (remainingForChat.length > 0) {
        const last = remainingForChat[remainingForChat.length - 1];
        chat.lastMessage = {
          text: last.type === "text" ? last.text : `[${last.type}] ${last.fileName || ""}`,
          timestamp: last.timestamp,
          senderId: last.senderId,
          status: last.status,
        };
      } else {
        delete chat.lastMessage;
      }
    }
    return res.json({ success: true, messageId });
  }
  res.status(404).json({ error: "Message not found" });
});

app.post("/api/messages/discard-all", (req, res) => {
  let discardedCount = 0;
  for (let i = MESSAGES.length - 1; i >= 0; i--) {
    const m = MESSAGES[i];
    if (m.status === "pending" || m.status === "queued" || m.status === "offline") {
      MESSAGES.splice(i, 1);
      discardedCount++;
    }
  }
  CHATS.forEach((chat) => {
    const remaining = MESSAGES.filter((m) => m.chatId === chat.id);
    if (remaining.length > 0) {
      const last = remaining[remaining.length - 1];
      chat.lastMessage = {
        text: last.type === "text" ? last.text : `[${last.type}] ${last.fileName || ""}`,
        timestamp: last.timestamp,
        senderId: last.senderId,
        status: last.status,
      };
    } else {
      delete chat.lastMessage;
    }
  });
  res.json({ success: true, discardedCount });
});

app.post("/api/messages/:messageId/sync", (req, res) => {
  const { messageId } = req.params;
  const msg = MESSAGES.find((m) => m.id === messageId);
  if (msg) {
    msg.status = "sent";
    msg.readStatus = "sent";
    const chat = CHATS.find((c) => c.id === msg.chatId);
    if (chat && chat.lastMessage?.timestamp === msg.timestamp) {
      chat.lastMessage.status = "sent";
    }
    return res.json({ success: true, message: msg });
  }
  res.status(404).json({ error: "Message not found" });
});

// Reactions, editing, pinning, deleting
app.post("/api/messages/:messageId/action", (req, res) => {
  const { messageId } = req.params;
  const { action, emoji, text } = req.body;
  const message = MESSAGES.find(m => m.id === messageId);

  if (message) {
    if (action === "star") {
      message.starred = !message.starred;
    } else if (action === "pin") {
      message.pinned = !message.pinned;
    } else if (action === "edit" && text) {
      message.text = text;
      message.edited = true;
    } else if (action === "delete") {
      message.text = "🗑️ This message was deleted";
      message.type = "text";
    } else if (action === "react" && emoji) {
      const idx = message.reactions.findIndex(r => r.userId === "user-me");
      if (idx > -1) {
        if (message.reactions[idx].emoji === emoji) {
          message.reactions.splice(idx, 1); // remove
        } else {
          message.reactions[idx].emoji = emoji; // change
        }
      } else {
        message.reactions.push({ userId: "user-me", emoji });
      }
    }
    return res.json({ success: true, message });
  }
  res.status(404).json({ error: "Message not found" });
});

// Stories
app.get("/api/stories", (req, res) => {
  res.json(STORIES);
});

app.post("/api/stories", (req, res) => {
  const { textContent, backgroundGradient, mediaUrl, mediaType, privacy, privacyExcludedContacts, privacyAllowedContacts } = req.body;
  const newStory: Story = {
    id: `story-${Date.now()}`,
    userId: "user-me",
    name: "Kishu Kishor",
    avatarColor: "bg-emerald-600",
    mediaType: mediaType || "text",
    textContent,
    backgroundGradient: backgroundGradient || "from-emerald-400 to-indigo-500",
    mediaUrl,
    timestamp: new Date().toISOString(),
    views: [],
    reactions: [],
    privacy: privacy || "all",
    privacyExcludedContacts: privacyExcludedContacts || [],
    privacyAllowedContacts: privacyAllowedContacts || [],
  };
  STORIES.unshift(newStory);
  res.json(newStory);
});

app.post("/api/stories/:storyId/reaction", (req, res) => {
  const { storyId } = req.params;
  const { emoji, userId } = req.body;
  const targetUserId = userId || "user-me";
  const story = STORIES.find((s) => s.id === storyId);

  if (story) {
    if (!story.reactions) story.reactions = [];
    const existingIndex = story.reactions.findIndex(
      (r) => r.userId === targetUserId && r.emoji === emoji
    );
    if (existingIndex >= 0) {
      story.reactions.splice(existingIndex, 1);
    } else {
      story.reactions.push({ userId: targetUserId, emoji });
    }
    return res.json({ success: true, story, stories: STORIES });
  }
  res.status(404).json({ error: "Story not found" });
});

// Call execution
app.get("/api/calls", (req, res) => {
  res.json(CALLS);
});

app.post("/api/calls/trigger", (req, res) => {
  const { receiverId, type } = req.body;
  const newCall: CallRecord = {
    id: `call-${Date.now()}`,
    callerId: "user-me",
    receiverId,
    type,
    status: "ongoing",
    timestamp: new Date().toISOString(),
    durationSeconds: 0,
  };
  CALLS.unshift(newCall);
  res.json(newCall);
});

app.post("/api/calls/schedule", (req, res) => {
  const { receiverId, type, scheduledTime, title } = req.body;
  const newCall: CallRecord = {
    id: `call-sch-${Date.now()}`,
    callerId: "user-me",
    receiverId: receiverId || "user-zara",
    type: type || "voice",
    status: "scheduled",
    timestamp: new Date().toISOString(),
    scheduledTime: scheduledTime || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    durationSeconds: 0,
    title: title || "Scheduled Call",
    reminderSent: false,
  };
  CALLS.unshift(newCall);

  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "call",
    message: `Scheduled ${newCall.type} call '${newCall.title}' for ${new Date(newCall.scheduledTime).toLocaleString()}`,
    userId: "user-me"
  });

  res.json({ success: true, call: newCall, calls: CALLS });
});

app.post("/api/calls/:callId/reminder-triggered", (req, res) => {
  const { callId } = req.params;
  const call = CALLS.find(c => c.id === callId);
  if (call) {
    call.reminderSent = true;
  }
  res.json({ success: true, call, calls: CALLS });
});

app.post("/api/calls/:callId/end", (req, res) => {
  const { callId } = req.params;
  const { durationSeconds } = req.body;
  const call = CALLS.find(c => c.id === callId);
  if (call) {
    call.status = "completed";
    call.durationSeconds = durationSeconds || 35;
  }
  res.json({ success: true, call, calls: CALLS });
});

// Admin Monitoring and logs
app.get("/api/admin/metrics", (req, res) => {
  res.json({
    ...METRICS,
    cpuUsage: Math.floor(Math.sin(Date.now() / 10000) * 10 + 20),
    memoryUsageMB: Math.floor(Math.sin(Date.now() / 20000) * 5 + 72),
  });
});

app.get("/api/admin/logs", (req, res) => {
  res.json(AUDIT_LOGS);
});

// -----------------------------------------------------------------------------
// REPORT AND ABUSE / RBAC MODERATION ENDPOINTS
// -----------------------------------------------------------------------------
app.get("/api/reports", (req, res) => {
  res.json(REPORTS);
});

app.post("/api/reports", (req, res) => {
  const { messageId, reporterId, reason } = req.body;
  const msg = MESSAGES.find(m => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found" });
  }
  const sender = USERS.find(u => u.id === msg.senderId);
  const reporter = USERS.find(u => u.id === reporterId);

  const newReport: Report = {
    id: `rep-${Date.now()}`,
    messageId,
    messageText: msg.text,
    senderName: sender ? sender.name : "Unknown User",
    senderId: msg.senderId,
    reporterId,
    reporterName: reporter ? reporter.name : "Reporter",
    reason: reason || "Spam/Abuse",
    timestamp: new Date().toISOString(),
    status: "pending"
  };

  REPORTS.unshift(newReport);

  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "admin",
    message: `Abuse report ${newReport.id} submitted by ${newReport.reporterName} against ${newReport.senderName}`,
    userId: reporterId
  });

  res.json({ success: true, report: newReport });
});

app.post("/api/reports/:id/action", (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // "dismiss" | "delete_message" | "ban_user"

  const report = REPORTS.find(r => r.id === id);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  if (action === "dismiss") {
    report.status = "dismissed";
    AUDIT_LOGS.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: "admin",
      message: `Abuse report ${id} was dismissed by administrator`,
      userId: "user-me"
    });
  } else if (action === "delete_message") {
    report.status = "resolved";
    const msg = MESSAGES.find(m => m.id === report.messageId);
    if (msg) {
      msg.text = "🗑️ This message was deleted by administrator as spam/abuse";
      msg.type = "text";
    }
    AUDIT_LOGS.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: "admin",
      message: `Abuse report ${id} resolved: Offensive message ${report.messageId} deleted`,
      userId: "user-me"
    });
  } else if (action === "ban_user") {
    report.status = "resolved";
    // Ban the sender
    const sender = USERS.find(u => u.id === report.senderId);
    if (sender) {
      sender.isBlocked = true;
    }
    // Also delete message
    const msg = MESSAGES.find(m => m.id === report.messageId);
    if (msg) {
      msg.text = "🗑️ This message was deleted by administrator as spam/abuse";
      msg.type = "text";
    }
    AUDIT_LOGS.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: "admin",
      message: `Abuse report ${id} resolved: User ${report.senderName} (${report.senderId}) was deactivated/banned`,
      userId: "user-me"
    });
  }

  res.json({ success: true, reports: REPORTS, users: USERS });
});

app.post("/api/users/:userId/edit", (req, res) => {
  const { userId } = req.params;
  const { name, phone, email, bio, status, role } = req.body;

  const user = USERS.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (email !== undefined) user.email = email;
  if (bio !== undefined) user.bio = bio;
  if (status !== undefined) user.status = status as any;
  if (role !== undefined) user.role = role as any;

  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "admin",
    message: `User ${userId} profiles and role (${user.role}) modified by administrator`,
    userId: "user-me"
  });

  res.json({ success: true, user, users: USERS });
});

app.post("/api/users/:userId/block", (req, res) => {
  const { userId } = req.params;
  const user = USERS.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  user.isBlocked = !user.isBlocked;

  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    category: "admin",
    message: `User ${userId} deactivation status toggled to: ${user.isBlocked}`,
    userId: "user-me"
  });

  res.json({ success: true, user, users: USERS });
});

// -----------------------------------------------------------------------------
// INTELLIGENT AI ENDPOINTS (GEMINI API)
// -----------------------------------------------------------------------------

// Summarize Chats
app.post("/api/ai/summarize", async (req, res) => {
  const { chatId } = req.body;
  const relevantMessages = MESSAGES.filter(m => m.chatId === chatId).slice(-20);
  const contextText = relevantMessages.map(m => `${m.senderId === "user-me" ? "Me" : m.senderId}: ${m.text}`).join("\n");

  if (!contextText.trim()) {
    return res.json({ summary: "No messages in thread to summarize yet." });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are a system metrics & briefing assistant. Provide a brief, bulleted executive summary of the following conversation logs:\n\n${contextText}\n\nKeep it elegant, structured, professional, and very objective.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });
    METRICS.aiQueriesIncurred += 1;
    res.json({ summary: response.text });
  } catch (err: any) {
    console.error("Gemini summarizing error:", err);
    res.json({
      summary: "⚠️ AI Summarization failed. Make sure your GEMINI_API_KEY is configured in the secrets menu. Below is a raw summary of recent chats:\n\n" +
        `• Total messages scanned: ${relevantMessages.length}\n` +
        `• Recent statement: "${relevantMessages[relevantMessages.length - 1]?.text || ""}"`
    });
  }
});

// Smart replies / Translate / Grammar correction
app.post("/api/ai/assistant", async (req, res) => {
  const { action, text, targetLang, chatId } = req.body;
  try {
    const ai = getGeminiClient();
    let prompt = "";

    if (action === "translate") {
      prompt = `Translate the following text to ${targetLang || "Spanish"}. Provide ONLY the translation:\n\n"${text}"`;
    } else if (action === "rewrite") {
      prompt = `Rewrite the following message in a professional, enterprise-grade tone suitable for business collaboration. Provide ONLY the rewritten text:\n\n"${text}"`;
    } else if (action === "grammar") {
      prompt = `Correct the grammar of the following message while keeping its tone. Provide ONLY the corrected message:\n\n"${text}"`;
    } else if (action === "smart-reply") {
      // Get some recent chat messages
      const chatLogs = MESSAGES.filter(m => m.chatId === chatId).slice(-10);
      const formattedLogs = chatLogs.map(m => `${m.senderId}: ${m.text}`).join("\n");
      prompt = `Based on the following recent enterprise chat messages, generate 3 short, professional, highly context-aware smart replies that the user can choose to click and send instantly. Return them strictly as a JSON array of strings e.g. ["Yes, I will review it", "Let's schedule a call for this", "Sounds great, on it"]. Do NOT include markdown backticks or any explanations. Just the raw valid JSON array:\n\n${formattedLogs}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });
    METRICS.aiQueriesIncurred += 1;

    let result: any = response.text || "";
    if (action === "smart-reply") {
      try {
        // Clean possible markdown wrappers from Gemini
        const cleanJson = result.replace(/```json/g, "").replace(/```/g, "").trim();
        result = JSON.parse(cleanJson);
      } catch (err) {
        result = ["Got it, thanks!", "Let me check this.", "Sounds good!"];
      }
    }

    res.json({ result });
  } catch (err: any) {
    console.error("Gemini Assistant error:", err);
    // Graceful fallback
    let fallback: any = "";
    if (action === "translate") fallback = `[Translated to ${targetLang || "Spanish"} (Fallback)]: ${text}`;
    else if (action === "rewrite") fallback = `[Professional Fallback]: ${text} (Please verify Gemini key)`;
    else if (action === "grammar") fallback = text;
    else if (action === "smart-reply") fallback = ["Absolutely!", "Perfect, thank you.", "Let me review the log."];

    res.json({ result: fallback, error: "Missing or invalid GEMINI_API_KEY config." });
  }
});

// -----------------------------------------------------------------------------
// HELPER: SIMULATED CHAT INTERACTION (AUTOMATION)
// -----------------------------------------------------------------------------
function triggerSimulatedRespondent(chatId: string, userMsg: Message) {
  const me = USERS.find((u) => u.id === "user-me");
  const meReadReceipts = !me || me.readReceipts !== false;

  // If it's the Gemini AI Chat
  if (chatId === "chat-gemini") {
    // Schedule a true Gemini assistant response
    setTimeout(async () => {
      // Mark user message as read
      if (meReadReceipts) {
        userMsg.status = "read";
        userMsg.readStatus = "read";
      }

      // Update chat typing indicator on the server
      const chat = CHATS.find(c => c.id === chatId);
      if (chat) chat.typingUsers = ["user-gemini"];

      try {
        const ai = getGeminiClient();
        // Load some past messages for context
        const history = MESSAGES.filter(m => m.chatId === chatId).slice(-10);
        const contents = history.map(m => ({
          role: m.senderId === "user-me" ? "user" as const : "model" as const,
          parts: [{ text: m.text }],
        }));

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: contents,
          config: {
            systemInstruction: "You are the AYQENIX AI Assistant, an integrated AI agent embedded in this global internet communication platform. You provide smart, helpful, professional answers. Use clean bullet points where appropriate.",
          }
        });

        const replyMsg: Message = {
          id: `msg-${Date.now()}`,
          chatId,
          senderId: "user-gemini",
          text: response.text || "Hello! How can I support your global communication goals today?",
          type: "text",
          timestamp: new Date().toISOString(),
          status: "read",
          starred: false,
          pinned: false,
          edited: false,
          reactions: [],
        };

        MESSAGES.push(replyMsg);
        if (chat) {
          chat.typingUsers = [];
          chat.lastMessage = {
            text: replyMsg.text,
            timestamp: replyMsg.timestamp,
            senderId: "user-gemini",
          };
        }
      } catch (err) {
        console.error("Gemini chat automation failure:", err);
        const replyMsg: Message = {
          id: `msg-${Date.now()}`,
          chatId,
          senderId: "user-gemini",
          text: `⚠️ AYQENIX AI Assistant is offline. Please configure your **GEMINI_API_KEY** in the AI Studio Secrets panel.\n\nReceived your request: "${userMsg.text}"`,
          type: "text",
          timestamp: new Date().toISOString(),
          status: "read",
          starred: false,
          pinned: false,
          edited: false,
          reactions: [],
        };
        MESSAGES.push(replyMsg);
        if (chat) {
          chat.typingUsers = [];
          chat.lastMessage = {
            text: replyMsg.text,
            timestamp: replyMsg.timestamp,
            senderId: "user-gemini",
          };
        }
      }
    }, 1500);
    return;
  }

  // If it's a 1-to-1 or group thread
  const senderId = chatId === "chat-group-dev" ? "user-zara" : chatId.replace("chat-", "");
  const persona = REPLIES_PERSONA[senderId];

  if (!persona) return; // Unhandled participant or group

  // Schedule typing indicators and responses
  setTimeout(() => {
    const chat = CHATS.find(c => c.id === chatId);
    if (chat) chat.typingUsers = [senderId];

    // Mark user message as read when recipient opens/types
    const recipient = USERS.find((u) => u.id === senderId);
    const recipientReadReceipts = !recipient || recipient.readReceipts !== false;
    if (meReadReceipts && recipientReadReceipts) {
      userMsg.status = "read";
      userMsg.readStatus = "read";
      if (chat && chat.lastMessage?.timestamp === userMsg.timestamp) {
        chat.lastMessage.status = "read";
      }
    }

    setTimeout(async () => {
      let replyText = "Understood. Let me sync with the engineering team.";

      try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `A user sent a message: "${userMsg.text}". Responding persona instruction: ${persona.style}. Respond directly to the user message in character. Keep the response to 1-2 sentences.`,
        });
        replyText = response.text || replyText;
      } catch (err) {
        // Safe, highly realistic offline simulation responses
        if (senderId === "user-zara") {
          replyText = `Thanks for the update, Kishu. Let me add this to the roadmap backlog so we can track it during sprint planning.`;
        } else if (senderId === "user-daniel") {
          replyText = `Excellent! I'm reviewing the visual margins and container corners now. Let's make sure our padding scale is strictly proportional.`;
        } else if (senderId === "user-sophia") {
          replyText = `Got it. The test container has booted cleanly. I'm verifying the telemetry stack and cache logs. Let me know if you hit any rate limits.`;
        }
      }

      const replyMsg: Message = {
        id: `msg-${Date.now()}`,
        chatId,
        senderId,
        text: replyText,
        type: "text",
        timestamp: new Date().toISOString(),
        status: "delivered",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [],
      };

      MESSAGES.push(replyMsg);
      if (chat) {
        chat.typingUsers = [];
        chat.lastMessage = {
          text: replyMsg.text,
          timestamp: replyMsg.timestamp,
          senderId,
        };
      }
    }, 2000);
  }, 1000);
}

// -----------------------------------------------------------------------------
// VITE OR STATIC SERVING MIDDLEWARE
// -----------------------------------------------------------------------------
async function bootstrap() {
  // Ensure any unmatched /api/* request returns a 404 JSON rather than falling through to HTML index
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.url}` });
  });

  if (process.env.NODE_ENV !== "production") {
    console.log("Mounting Vite middleware for Development environment...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production build from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Aether Server successfully running on http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error("Critical error bootstrapping full-stack server:", err);
});
