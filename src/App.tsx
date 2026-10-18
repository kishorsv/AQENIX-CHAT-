import React, { useState, useEffect, useRef } from "react";
import { Sparkles, CheckCircle2, ShieldCheck, Mail, Phone, Lock, Activity, RefreshCw, AlertCircle, ShieldAlert, KeyRound, Eye, EyeOff, ArrowLeft, RotateCw, Check, Loader2 } from "lucide-react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import AIAssistantTab from "./components/AIAssistantTab";
import StatusViewer from "./components/StatusViewer";
import CallScreen from "./components/CallScreen";
import AdminDashboard from "./components/AdminDashboard";
import DesignSystemPlaybook from "./components/DesignSystemPlaybook";
import { Chat, Message, User, Story, CallRecord, ServerMetrics, AuditLog, AIStatus } from "./types";

export default function App() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [sessionToken, setSessionToken] = useState<string>(() => {
    try {
      return localStorage.getItem("ayqenix_session_token") || "";
    } catch {
      return "";
    }
  });
  const [loginCredential, setLoginCredential] = useState("");
  const [loginType, setLoginType] = useState<"email" | "phone">("email");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [showMfa, setShowMfa] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authStageText, setAuthStageText] = useState("Initiating Channel Auth...");
  const [authError, setAuthError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ credential?: string; password?: string; mfa?: string }>({});
  const [resendTimer, setResendTimer] = useState(0);
  const [resendNotification, setResendNotification] = useState<string | null>(null);

  // Core database states
  const [users, setUsers] = useState<User[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  // AI & Streaming States
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessageText, setStreamingMessageText] = useState("");
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const activeAbortControllerRef = useRef<AbortController | null>(null);

  // View state triggers
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isDesignSystemOpen, setIsDesignSystemOpen] = useState(false);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [activeCallRecord, setActiveCallRecord] = useState<{
    callId: string;
    receiverId: string;
    type: "voice" | "video";
  } | null>(null);

  // System monitoring & network condition states
  const [adminMetrics, setAdminMetrics] = useState<ServerMetrics | null>(null);
  const [adminLogs, setAdminLogs] = useState<AuditLog[]>([]);
  const [networkMode, setNetworkMode] = useState<"online" | "poor" | "offline">("online");

  // Helper for authenticated requests
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (sessionToken) {
      headers["Authorization"] = `Bearer ${sessionToken}`;
    }
    return headers;
  };

  // Initial Seed fetches
  useEffect(() => {
    fetchUsers();
    fetchChats();
    fetchStories();
    fetchCalls();
    fetchReports();
    fetchAdminLogs();
    fetchAdminMetrics();
    fetchAIStatus();
  }, [sessionToken]);

  // Select first chat if activeChatId not set and chats exist
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      const defaultChat = chats[0];
      setActiveChatId(defaultChat.id);
      fetchMessages(defaultChat.id);
    }
  }, [chats, activeChatId]);

  // Continuous real-time simulated WebSocket / polling sync intervals (every 2.5 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchChats();
      fetchStories();
      fetchCalls();
      fetchReports();
      if (activeChatId && !isStreaming) {
        fetchMessages(activeChatId);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [activeChatId, isStreaming]);

  // Fetch helpers
  const fetchAIStatus = async () => {
    try {
      const res = await fetch("/api/chat/status");
      if (res.ok) {
        const data = await res.json();
        setAiStatus(data);
      }
    } catch (e) {
      console.warn("Fetch AI status error:", e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.warn("Fetch users offline or retrying", e);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/conversations", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      const mapped = data.map((c: any) => ({
        ...c,
        name: c.title || "Conversation",
        unreadCount: { "user-me": 0 },
        typingUsers: [],
      }));
      setChats(mapped);
    } catch (e) {
      console.warn("Fetch chats offline or retrying", e);
    }
  };

  const fetchStories = async () => {
    try {
      const res = await fetch("/api/stories", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setStories(data);
    } catch (e) {
      console.warn("Fetch stories offline or retrying", e);
    }
  };

  const fetchCalls = async () => {
    try {
      const res = await fetch("/api/calls", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setCalls(data);
    } catch (e) {
      console.warn("Fetch calls offline or retrying", e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setReports(data);
    } catch (e) {
      console.warn("Fetch reports offline or retrying", e);
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/conversations/${chatId}/messages`, { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setMessages(
        data.map((m: any) => ({
          ...m,
          chatId: m.conversationId,
        }))
      );
    } catch (e) {
      console.warn("Fetch messages offline or retrying", e);
    }
  };

  const fetchAdminMetrics = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      if (!res.ok) return;
      const data = await res.json();
      setAdminMetrics(data);
    } catch (e) {
      console.warn("Fetch admin metrics offline or retrying", e);
    }
  };

  const fetchAdminLogs = async () => {
    try {
      const res = await fetch("/api/admin/logs");
      if (!res.ok) return;
      const data = await res.json();
      setAdminLogs(data);
    } catch (e) {
      console.warn("Fetch admin logs offline or retrying", e);
    }
  };

  const handleSelectChat = (chatId: string) => {
    if (isStreaming) {
      handleCancelGeneration();
    }
    setActiveChatId(chatId);
    setChatError(null);
    fetchMessages(chatId);
  };

  // Resend Timer Countdown Effect
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const validateLoginForm = (): boolean => {
    const errors: { credential?: string; password?: string } = {};
    const trimmedCred = loginCredential.trim();

    if (!trimmedCred) {
      errors.credential = loginType === "email"
        ? "Corporate email address is required."
        : "Phone line identifier is required.";
    } else if (loginType === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedCred)) {
      errors.credential = "Invalid email format. Must be e.g. user@aether.io";
    } else if (loginType === "phone" && trimmedCred.length < 7) {
      errors.credential = "Invalid phone line identifier (min 7 characters).";
    }

    if (!loginPassword) {
      errors.password = "Channel key / password is required.";
    } else if (loginPassword.length < 6) {
      errors.password = "Channel key / password must be at least 6 characters long.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateMfaForm = (): boolean => {
    const errors: { mfa?: string } = {};
    const trimmedCode = mfaCode.trim();

    if (!trimmedCode) {
      errors.mfa = "6-digit MFA passcode is required.";
    } else if (trimmedCode.length !== 6 || !/^\d{6}$/.test(trimmedCode)) {
      errors.mfa = "MFA passcode must be exactly 6 numeric digits (e.g. 123456).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Auth Submit Handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!validateLoginForm()) return;

    setAuthLoading(true);
    setAuthStageText("Validating line credentials...");

    const stage1 = setTimeout(() => setAuthStageText("Executing TLS 1.3 Key Exchange..."), 350);
    const stage2 = setTimeout(() => setAuthStageText("Authenticating Channel Session..."), 700);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: loginCredential.trim(), type: loginType, password: loginPassword }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (data.token) {
          setSessionToken(data.token);
          localStorage.setItem("ayqenix_session_token", data.token);
        }
        setShowMfa(true);
        setFieldErrors({});
        setAuthError(null);
        setMfaCode("123456");
      } else {
        setAuthError(data.error || "Authentication failed. Please verify your credentials.");
      }
    } catch (err) {
      setAuthError("Authentication server unreachable or network timed out.");
    } finally {
      clearTimeout(stage1);
      clearTimeout(stage2);
      setAuthLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!validateMfaForm()) return;

    setAuthLoading(true);
    setAuthStageText("Checking 6-digit passcode...");

    const stage1 = setTimeout(() => setAuthStageText("Verifying Line Identity..."), 350);

    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setAuthError(null);
        fetchUsers();
        fetchChats();
        fetchAdminLogs();
      } else {
        setAuthError(data.error || "Invalid MFA code. Please enter a valid 6-digit passcode.");
      }
    } catch (err) {
      setAuthError("Verification request failed. Please check network connection.");
    } finally {
      clearTimeout(stage1);
      setAuthLoading(false);
    }
  };

  const handleResendMfa = () => {
    if (resendTimer > 0) return;
    setResendTimer(30);
    setResendNotification(`New 6-digit MFA passcode sent to ${loginCredential}! (Use: 123456)`);
    setMfaCode("123456");
    setFieldErrors({});
    setTimeout(() => setResendNotification(null), 5000);
  };

  const handleSignOut = () => {
    setSessionToken("");
    localStorage.removeItem("ayqenix_session_token");
    setIsAuthenticated(false);
    setShowMfa(false);
    setActiveChatId(null);
    setMessages([]);
  };

  // ---------------------------------------------------------------------------
  // CONVERSATION CRUD OPERATIONS
  // ---------------------------------------------------------------------------
  const handleCreateNewAIChat = async () => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: "New AI Chat",
          type: "ai_chat",
          participants: ["user-gemini"],
        }),
      });
      const newConv = await res.json();
      const mapped: Chat = {
        ...newConv,
        name: newConv.title,
        unreadCount: { "user-me": 0 },
        typingUsers: [],
      };
      setChats((prev) => [mapped, ...prev]);
      setActiveChatId(mapped.id);
      setMessages([]);
      setChatError(null);
    } catch (err) {
      console.error("Create AI Chat error:", err);
    }
  };

  const handleRenameChat = async (chatId: string, newTitle: string) => {
    try {
      const res = await fetch(`/api/conversations/${chatId}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newTitle }),
      });
      const data = await res.json();
      if (data.success) {
        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, title: newTitle, name: newTitle } : c))
        );
      }
    } catch (err) {
      console.error("Rename chat error:", err);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      const res = await fetch(`/api/conversations/${chatId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setChats((prev) => prev.filter((c) => c.id !== chatId));
        if (activeChatId === chatId) {
          const remaining = chats.filter((c) => c.id !== chatId);
          if (remaining.length > 0) {
            setActiveChatId(remaining[0].id);
            fetchMessages(remaining[0].id);
          } else {
            setActiveChatId(null);
            setMessages([]);
          }
        }
      }
    } catch (err) {
      console.error("Delete chat error:", err);
    }
  };

  // ---------------------------------------------------------------------------
  // REAL AI STREAMING CHAT DISPATCH
  // ---------------------------------------------------------------------------
  const handleSendMessage = async (text: string, type: string, extra: any = {}) => {
    if (!activeChatId) return;

    const currentChat = chats.find((c) => c.id === activeChatId);
    const isAIChat =
      currentChat?.type === "ai_chat" ||
      currentChat?.participants.includes("user-gemini") ||
      activeChatId === "chat-gemini" ||
      activeChatId === "chat-ai-primary";

    if (type !== "text" || !isAIChat) {
      // Standard peer message or attachment
      const initialStatus = networkMode === "offline" ? "offline" : networkMode === "poor" ? "pending" : (extra.status || "sent");
      try {
        const res = await fetch(`/api/chats/${activeChatId}/messages`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            text,
            type,
            status: initialStatus,
            ...extra,
          }),
        });
        const data = await res.json();
        setMessages((prev) => [...prev, { ...data, chatId: activeChatId }]);
        fetchChats();
      } catch (err) {
        console.error("Post message error", err);
      }
      return;
    }

    // AI STREAMING REQUEST (/api/chat)
    setChatError(null);
    setIsStreaming(true);
    setStreamingMessageText("");

    // 1. Optimistic user message in UI
    const tempUserMsg: Message = {
      id: `temp-user-${Date.now()}`,
      chatId: activeChatId,
      senderId: "user-me",
      text,
      type: "text",
      timestamp: new Date().toISOString(),
      status: "sent",
      starred: false,
      pinned: false,
      edited: false,
      reactions: [],
      role: "user",
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          conversationId: activeChatId,
          message: text,
          stream: true,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${response.status}: Failed to reach AI service`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Unable to establish stream reader.");
      }

      const decoder = new TextDecoder();
      let accumulatedAssistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const rawData = line.slice(6).trim();
            if (!rawData) continue;

            try {
              const parsed = JSON.parse(rawData);

              if (parsed.type === "chunk" && parsed.text) {
                accumulatedAssistantText += parsed.text;
                setStreamingMessageText(accumulatedAssistantText);
              } else if (parsed.type === "done") {
                // Finalize assistant message in message state
                const finalAssistantMsg: Message = {
                  id: parsed.messageId || `msg-ai-${Date.now()}`,
                  chatId: activeChatId,
                  senderId: "user-gemini",
                  text: accumulatedAssistantText,
                  type: "text",
                  timestamp: new Date().toISOString(),
                  status: "read",
                  starred: false,
                  pinned: false,
                  edited: false,
                  reactions: [],
                  role: "assistant",
                };
                setMessages((prev) => [...prev, finalAssistantMsg]);
                setStreamingMessageText("");

                // Update conversation title if updated
                if (parsed.conversationTitle) {
                  setChats((prev) =>
                    prev.map((c) =>
                      c.id === activeChatId
                        ? { ...c, title: parsed.conversationTitle, name: parsed.conversationTitle }
                        : c
                    )
                  );
                }
                fetchChats();
              } else if (parsed.type === "error") {
                setChatError(parsed.error || "AI service returned an error.");
              }
            } catch (e) {
              // Ignore partial JSON parses across chunks
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("AI Generation aborted by user.");
      } else {
        console.error("AI Generation error:", err);
        setChatError(err.message || "Failed to communicate with AI provider.");
      }
    } finally {
      setIsStreaming(false);
      activeAbortControllerRef.current = null;
    }
  };

  const handleCancelGeneration = () => {
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    setIsStreaming(false);
    if (streamingMessageText && activeChatId) {
      const partialMsg: Message = {
        id: `msg-ai-partial-${Date.now()}`,
        chatId: activeChatId,
        senderId: "user-gemini",
        text: streamingMessageText + "\n\n*(Generation stopped by user)*",
        type: "text",
        timestamp: new Date().toISOString(),
        status: "read",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [],
        role: "assistant",
      };
      setMessages((prev) => [...prev, partialMsg]);
    }
    setStreamingMessageText("");
  };

  const handleFlushQueue = async () => {
    try {
      const res = await fetch("/api/messages/flush-queue", { method: "POST", headers: getAuthHeaders() });
      const data = await res.json();
      if (activeChatId) {
        fetchMessages(activeChatId);
      }
      fetchChats();
      return data;
    } catch (err) {
      console.error("Flush queue error", err);
    }
  };

  const handleMessageAction = async (messageId: string, action: string, extra: any = {}) => {
    try {
      const res = await fetch(`/api/messages/${messageId}/action`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (data.success && activeChatId) {
        fetchMessages(activeChatId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Group thread builder
  const handleCreateGroup = async (groupName: string, participantIds: string[]) => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: groupName,
          type: participantIds.length === 1 ? "one-to-one" : "group",
          participants: participantIds,
        }),
      });
      const newChat = await res.json();
      const mapped = {
        ...newChat,
        name: newChat.title,
        unreadCount: { "user-me": 0 },
        typingUsers: [],
      };
      setChats((prev) => [mapped, ...prev]);
      setActiveChatId(mapped.id);
      fetchMessages(mapped.id);
    } catch (err) {
      console.error(err);
    }
  };

  // Create Story Status
  const handleCreateStory = async (storyData: any) => {
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(storyData),
      });
      const newStory = await res.json();
      setStories((prev) => [newStory, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  // React to Story Status
  const handleStoryReaction = async (storyId: string, emoji: string) => {
    try {
      const res = await fetch(`/api/stories/${storyId}/reaction`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ emoji }),
      });
      const data = await res.json();
      if (data.stories) {
        setStories(data.stories);
      }
    } catch (err) {
      console.error("Story reaction error", err);
    }
  };

  // Trigger calling screen
  const handleTriggerCall = async (receiverId: string, type: "voice" | "video") => {
    try {
      const res = await fetch("/api/calls/trigger", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ receiverId, type }),
      });
      const data = await res.json();
      setActiveCallRecord({
        callId: data.id,
        receiverId,
        type,
      });
      fetchCalls();
    } catch (err) {
      console.error(err);
    }
  };

  // Terminate active call
  const handleEndCall = async (durationSec: number) => {
    if (!activeCallRecord) return;
    try {
      await fetch(`/api/calls/${activeCallRecord.callId}/end`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ durationSeconds: durationSec }),
      });
      setActiveCallRecord(null);
      fetchCalls();
    } catch (err) {
      console.error(err);
    }
  };

  const handleBlockToggle = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/block`, { method: "POST", headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditUser = async (userId: string, updatedFields: any) => {
    try {
      const res = await fetch(`/api/users/${userId}/edit`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedFields),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportAction = async (reportId: string, action: string) => {
    try {
      const res = await fetch(`/api/reports/${reportId}/action`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setReports(data.reports);
        setUsers(data.users);
        fetchAdminLogs();
        if (activeChatId) {
          fetchMessages(activeChatId);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportMessage = async (messageId: string, reason: string) => {
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ messageId, reporterId: "user-me", reason }),
      });
      const data = await res.json();
      if (data.success) {
        alert("🚨 The message has been flagged and submitted to security administrators for moderation.");
        fetchReports();
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileUpdated = async (updatedData: any) => {
    try {
      const res = await fetch("/api/profile/update", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedData),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === "user-me" ? { ...u, ...updatedData } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  // Render Login state if not authenticated
  if (!isAuthenticated) {
    return (
      <div id="auth-viewport-wrapper" className="min-h-screen bg-slate-50 flex flex-col justify-between items-center p-6 relative overflow-hidden">
        {/* Geometric Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

        {/* Upper Brand */}
        <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xl tracking-tight mt-8 z-10">
          <Sparkles className="w-6 h-6 text-emerald-500" /> AYQENIX Chat AI
        </div>

        {/* Login Card Container */}
        <div className={`w-full max-w-md bg-white border border-slate-200/90 p-8 rounded-2xl shadow-lg space-y-6 z-10 transition-all duration-300 relative overflow-hidden ${
          authLoading ? "ring-2 ring-emerald-500/40 border-emerald-300 shadow-emerald-500/10" : ""
        }`}>
          {authLoading && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 animate-pulse w-full" />
            </div>
          )}

          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-600" />
              <span>Encrypted Handshake Terminal</span>
            </h2>
            <p className="text-xs text-slate-500">Provide credentials to authenticate your messaging channel session</p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-50 border border-rose-200/80 rounded-xl flex items-start gap-2 text-rose-800 text-xs animate-shake">
              <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-rose-900">Authentication Failure</p>
                <p className="text-rose-700 text-[11px] mt-0.5">{authError}</p>
              </div>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="text-rose-400 hover:text-rose-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {resendNotification && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="text-[11px] font-medium">{resendNotification}</span>
            </div>
          )}

          {!showMfa ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  id="login-type-email"
                  onClick={() => {
                    setLoginType("email");
                    setFieldErrors({});
                    setAuthError(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    loginType === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Corporate Email
                </button>
                <button
                  type="button"
                  id="login-type-phone"
                  onClick={() => {
                    setLoginType("phone");
                    setFieldErrors({});
                    setAuthError(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    loginType === "phone" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Phone Line
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between mb-1.5">
                  <span>{loginType === "email" ? "Corporate Email Address" : "Phone Line Identifier"}</span>
                  {fieldErrors.credential && (
                    <span className="text-rose-600 font-semibold text-[10px] lowercase flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3 text-rose-500 inline" /> invalid input
                    </span>
                  )}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    {loginType === "email" ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                  </div>
                  <input
                    id="login-credential-input"
                    type={loginType === "email" ? "email" : "text"}
                    placeholder={loginType === "email" ? "kishukishorsv123@gmail.com" : "+1 (555) 019-2831"}
                    value={loginCredential}
                    onChange={(e) => {
                      setLoginCredential(e.target.value);
                      if (fieldErrors.credential) {
                        setFieldErrors((prev) => ({ ...prev, credential: undefined }));
                      }
                      if (authError) setAuthError(null);
                    }}
                    className={`w-full text-xs pl-9 pr-8 py-2.5 rounded-lg border transition ${
                      fieldErrors.credential
                        ? "border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-1 focus:ring-rose-200"
                        : "border-slate-200 bg-slate-50/50 focus:border-slate-400 focus:bg-white"
                    } shadow-inner focus:outline-none`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between mb-1.5">
                  <span>Channel Key / Password</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                      if (authError) setAuthError(null);
                    }}
                    className="w-full text-xs pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:border-slate-400 focus:bg-white shadow-inner focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Demo Credentials Quick Fill */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                  Quick Credentials:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginType("email");
                      setLoginCredential("kishukishorsv123@gmail.com");
                      setLoginPassword("aetherPass2026!");
                      setFieldErrors({});
                      setAuthError(null);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium rounded-md transition flex items-center gap-1 border border-slate-200/80 cursor-pointer"
                  >
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Admin (Kishu)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginType("email");
                      setLoginCredential("zara.prod@ayqenix.io");
                      setLoginPassword("zaraPass2026!");
                      setFieldErrors({});
                      setAuthError(null);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium rounded-md transition flex items-center gap-1 border border-slate-200/80 cursor-pointer"
                  >
                    <Check className="w-3 h-3 text-indigo-600" />
                    <span>User (Zara)</span>
                  </button>
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-800 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {authLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span className="animate-pulse">{authStageText}</span>
                  </div>
                ) : (
                  <>
                    <span>Initiate Channel Auth</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMfa(false);
                    setAuthError(null);
                    setFieldErrors({});
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Credentials</span>
                </button>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  Step 2/2
                </span>
              </div>

              <div className="p-3 bg-emerald-50/80 border border-emerald-200/70 text-emerald-900 text-xs rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>MFA Passcode Dispatched</span>
                </div>
                <p className="text-[11px] text-emerald-700 leading-relaxed">
                  Enter code <strong className="bg-emerald-200/60 px-1.5 py-0.5 rounded font-mono text-emerald-900 cursor-pointer" onClick={() => setMfaCode("123456")} title="Click to fill">123456</strong> to finalize handshake.
                </p>
              </div>

              <div>
                <input
                  id="mfa-code-input"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full text-center text-xl font-mono font-bold tracking-[0.4em] py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:border-slate-400 focus:bg-white shadow-inner focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 text-[11px]">Didn't receive code?</span>
                <button
                  type="button"
                  onClick={handleResendMfa}
                  disabled={resendTimer > 0}
                  className="text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Resend MFA Passcode</span>
                </button>
              </div>

              <button
                id="mfa-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Verify Line Identity</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </button>
            </form>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold tracking-wider uppercase mb-4 z-10">
          <ShieldCheck className="w-4 h-4 text-emerald-500" /> REAL AI MODEL + PERSISTENT DATABASE ENGINE
        </div>
      </div>
    );
  }

  // Render main application workspace
  return (
    <div id="app-viewport-wrapper" className="h-screen w-screen flex overflow-hidden bg-[#080B16] text-[#F4F3FA]">
      <div className="flex-1 flex items-stretch overflow-hidden">
        {/* Sidebar Left Component */}
        {!isAdminOpen && !isDesignSystemOpen && (
          <Sidebar
            chats={chats}
            users={users}
            stories={stories}
            calls={calls}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            onOpenAdmin={() => {
              const me = users.find((u) => u.id === "user-me") || users[0];
              if (me?.role !== "admin") {
                alert("⛔ ACCESS DENIED: Corporate Security Policy requires administrative privileges to access the System Control Dashboard.");
                return;
              }
              fetchAdminLogs();
              fetchAdminMetrics();
              fetchReports();
              setIsAdminOpen(true);
            }}
            onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
            onOpenCallScreen={handleTriggerCall}
            onOpenStoryViewer={() => setIsStoryViewerOpen(true)}
            onProfileUpdated={handleProfileUpdated}
            onCreateGroup={handleCreateGroup}
            networkMode={networkMode}
            onToggleNetworkMode={(mode) => setNetworkMode(mode)}
            onFlushQueue={handleFlushQueue}
            onCreateNewAIChat={handleCreateNewAIChat}
            onRenameChat={handleRenameChat}
            onDeleteChat={handleDeleteChat}
            onSignOut={handleSignOut}
            aiStatus={aiStatus}
          />
        )}

        {/* Dynamic Display Overlays */}
        {isDesignSystemOpen ? (
          <DesignSystemPlaybook onBack={() => setIsDesignSystemOpen(false)} />
        ) : isAdminOpen ? (
          <AdminDashboard
            metrics={adminMetrics}
            logs={adminLogs}
            users={users}
            reports={reports}
            onBack={() => setIsAdminOpen(false)}
            onRefresh={() => {
              fetchAdminLogs();
              fetchAdminMetrics();
              fetchReports();
            }}
            onBlockUser={handleBlockToggle}
            onEditUser={handleEditUser}
            onReportAction={handleReportAction}
          />
        ) : (
          /* Main center chat area */
          <ChatArea
            chat={activeChat}
            messages={messages}
            users={users}
            onSendMessage={handleSendMessage}
            onMessageAction={handleMessageAction}
            onOpenCallScreen={handleTriggerCall}
            onToggleAIAssistant={() => setIsAIAssistantOpen(!isAIAssistantOpen)}
            onReportMessage={handleReportMessage}
            networkMode={networkMode}
            onFlushQueue={handleFlushQueue}
            isStreaming={isStreaming}
            streamingMessageText={streamingMessageText}
            onCancelGeneration={handleCancelGeneration}
            onRenameChat={handleRenameChat}
            onDeleteChat={handleDeleteChat}
            aiStatus={aiStatus}
            chatError={chatError}
            onClearChatError={() => setChatError(null)}
          />
        )}

        {/* Right Smart AI companion pane */}
        {isAIAssistantOpen && !isAdminOpen && (
          <div className="w-80 flex-shrink-0 border-l border-neutral-200 hidden lg:block animate-slide-left">
            <AIAssistantTab
              activeChat={activeChat}
              onSendText={(text) => handleSendMessage(text, "text")}
            />
          </div>
        )}
      </div>

      {/* Voice/Video Call View Screen */}
      {activeCallRecord && (
        <CallScreen
          callId={activeCallRecord.callId}
          callerUserId="user-me"
          receiverUser={users.find((u) => u.id === activeCallRecord.receiverId) || users[0]}
          callType={activeCallRecord.type}
          onEndCall={handleEndCall}
        />
      )}

      {/* Fullscreen Stories Status Viewer */}
      {isStoryViewerOpen && (
        <StatusViewer
          stories={stories}
          users={users}
          currentUserId="user-me"
          onClose={() => setIsStoryViewerOpen(false)}
          onStoryCreated={handleCreateStory}
          onStoryReacted={handleStoryReaction}
        />
      )}
    </div>
  );
}
