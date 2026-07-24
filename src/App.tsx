import React, { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, ShieldCheck, Mail, Phone, Lock, Activity, RefreshCw, AlertCircle, ShieldAlert, KeyRound, Eye, EyeOff, ArrowLeft, RotateCw, Check, Loader2 } from "lucide-react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import AIAssistantTab from "./components/AIAssistantTab";
import StatusViewer from "./components/StatusViewer";
import CallScreen from "./components/CallScreen";
import AdminDashboard from "./components/AdminDashboard";
import DesignSystemPlaybook from "./components/DesignSystemPlaybook";
import { Chat, Message, User, Story, CallRecord, ServerMetrics, AuditLog } from "./types";

export default function App() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(true); // default true for preview ease, but supports switching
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

  // Initial Seed fetches
  useEffect(() => {
    fetchUsers();
    fetchChats();
    fetchStories();
    fetchCalls();
    fetchReports();
    fetchAdminLogs();
    fetchAdminMetrics();
  }, []);

  // Continuous real-time simulated WebSocket / polling sync intervals (every 2.5 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchChats();
      fetchStories();
      fetchCalls();
      fetchReports();
      if (activeChatId) {
        fetchMessages(activeChatId);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [activeChatId]);

  // Fetch helpers
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      if (!res.ok) return;
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.warn("Fetch users offline or retrying", e);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chats");
      if (!res.ok) return;
      const data = await res.json();
      setChats(data);
    } catch (e) {
      console.warn("Fetch chats offline or retrying", e);
    }
  };

  const fetchStories = async () => {
    try {
      const res = await fetch("/api/stories");
      if (!res.ok) return;
      const data = await res.json();
      setStories(data);
    } catch (e) {
      console.warn("Fetch stories offline or retrying", e);
    }
  };

  const fetchCalls = async () => {
    try {
      const res = await fetch("/api/calls");
      if (!res.ok) return;
      const data = await res.json();
      setCalls(data);
    } catch (e) {
      console.warn("Fetch calls offline or retrying", e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      if (!res.ok) return;
      const data = await res.json();
      setReports(data);
    } catch (e) {
      console.warn("Fetch reports offline or retrying", e);
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chats/${chatId}/messages`);
      if (!res.ok) return;
      const data = await res.json();
      setMessages(data);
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
    setActiveChatId(chatId);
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
        setShowMfa(true);
        setFieldErrors({});
        setAuthError(null);
        setMfaCode("123456"); // Pre-fill valid passcode for quick test ease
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

  // Messaging handlers
  const handleSendMessage = async (text: string, type: string, extra: any = {}) => {
    if (!activeChatId) return;

    const initialStatus = networkMode === "offline" ? "offline" : networkMode === "poor" ? "pending" : (extra.status || "sent");

    try {
      const res = await fetch(`/api/chats/${activeChatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          type,
          status: initialStatus,
          ...extra,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, data]);
      fetchChats(); // refresh lists
    } catch (err) {
      console.error("Post message error", err);
    }
  };

  const handleFlushQueue = async () => {
    try {
      const res = await fetch("/api/messages/flush-queue", { method: "POST" });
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
    if (action === "sync" || action === "retry") {
      try {
        const res = await fetch(`/api/messages/${messageId}/sync`, { method: "POST" });
        const data = await res.json();
        if (data.success) {
          if (activeChatId) fetchMessages(activeChatId);
          fetchChats();
        }
      } catch (err) {
        console.error("Sync message error", err);
      }
      return;
    }

    try {
      const res = await fetch(`/api/messages/${messageId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      const res = await fetch("/api/chats/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: groupName,
          type: participantIds.length === 1 ? "one-to-one" : "group",
          participants: participantIds,
        }),
      });
      const newChat = await res.json();
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newChat.id);
      fetchMessages(newChat.id);
    } catch (err) {
      console.error(err);
    }
  };

  // Create Story Status
  const handleCreateStory = async (storyData: any) => {
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emoji, userId: "user-me" }),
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durationSeconds: durationSec }),
      });
      setActiveCallRecord(null);
      fetchCalls();
    } catch (err) {
      console.error(err);
    }
  };

  // Block a user via moderation (Backend-connected)
  const handleBlockToggle = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/block`, { method: "POST" });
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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

  // Render Login state first
  if (!isAuthenticated) {
    return (
      <div id="auth-viewport-wrapper" className="min-h-screen bg-slate-50 flex flex-col justify-between items-center p-6 relative overflow-hidden">
        {/* Geometric Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

        {/* Upper Brand */}
        <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xl tracking-tight mt-8 z-10">
          <Sparkles className="w-6 h-6 text-emerald-500" /> AYQENIX Global Network
        </div>

        {/* Login Card Container */}
        <div className={`w-full max-w-md bg-white border border-slate-200/90 p-8 rounded-2xl shadow-lg space-y-6 z-10 transition-all duration-300 relative overflow-hidden ${
          authLoading ? "ring-2 ring-emerald-500/40 border-emerald-300 shadow-emerald-500/10" : ""
        }`}>
          {/* Animated top progress beam when authenticating */}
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

          {/* Form-wide error banner */}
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

          {/* Resend MFA notification banner */}
          {resendNotification && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="text-[11px] font-medium">{resendNotification}</span>
            </div>
          )}

          {!showMfa ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Login Type Switcher */}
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

              {/* Credential Field */}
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
                    placeholder={loginType === "email" ? "kishu.dev@aether.io" : "+1 (555) 019-2831"}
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
                  {fieldErrors.credential && (
                    <AlertCircle className="w-4 h-4 text-rose-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>
                {fieldErrors.credential && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1 animate-fade-in">
                    <AlertCircle className="w-3 h-3 text-rose-500 flex-shrink-0" />
                    <span>{fieldErrors.credential}</span>
                  </p>
                )}
              </div>

              {/* Password / Channel Key Field */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between mb-1.5">
                  <span>Channel Key / Password</span>
                  {fieldErrors.password && (
                    <span className="text-rose-600 font-semibold text-[10px] lowercase flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3 text-rose-500 inline" /> invalid input
                    </span>
                  )}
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
                    className={`w-full text-xs pl-9 pr-9 py-2.5 rounded-lg border transition ${
                      fieldErrors.password
                        ? "border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-1 focus:ring-rose-200"
                        : "border-slate-200 bg-slate-50/50 focus:border-slate-400 focus:bg-white"
                    } shadow-inner focus:outline-none`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1 animate-fade-in">
                    <AlertCircle className="w-3 h-3 text-rose-500 flex-shrink-0" />
                    <span>{fieldErrors.password}</span>
                  </p>
                )}
              </div>

              {/* Demo Credentials Quick Fill Badges */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                  Quick Demo Credentials:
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

              {/* Submit Button with Loading Animation */}
              <button
                id="login-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-800 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer relative overflow-hidden group"
              >
                {authLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span className="animate-pulse">{authStageText}</span>
                  </div>
                ) : (
                  <>
                    <span>Initiate Channel Auth</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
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
                  A verification code was sent to <strong className="text-emerald-900">{loginCredential || "your channel"}</strong>.
                  Enter code <strong className="bg-emerald-200/60 px-1.5 py-0.5 rounded font-mono text-emerald-900 cursor-pointer" onClick={() => setMfaCode("123456")} title="Click to fill">123456</strong> to finalize handshake.
                </p>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between mb-1.5">
                  <span>6-Digit MFA Passcode</span>
                  {fieldErrors.mfa && (
                    <span className="text-rose-600 font-semibold text-[10px] lowercase flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3 text-rose-500 inline" /> invalid code
                    </span>
                  )}
                </label>
                <input
                  id="mfa-code-input"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => {
                    setMfaCode(e.target.value);
                    if (fieldErrors.mfa) {
                      setFieldErrors((prev) => ({ ...prev, mfa: undefined }));
                    }
                    if (authError) setAuthError(null);
                  }}
                  className={`w-full text-center text-xl font-mono font-bold tracking-[0.4em] py-3 rounded-xl border transition ${
                    fieldErrors.mfa
                      ? "border-rose-400 bg-rose-50/20 focus:border-rose-500"
                      : "border-slate-200 bg-slate-50/50 focus:border-slate-400 focus:bg-white"
                  } shadow-inner focus:outline-none`}
                />
                {fieldErrors.mfa && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center justify-center gap-1 animate-fade-in">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                    <span>{fieldErrors.mfa}</span>
                  </p>
                )}
              </div>

              {/* Resend MFA Code option */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 text-[11px]">Didn't receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendMfa}
                  disabled={resendTimer > 0}
                  className="text-emerald-600 hover:text-emerald-700 disabled:text-slate-400 font-semibold text-[11px] flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <RotateCw className={`w-3 h-3 ${resendTimer > 0 ? "animate-spin" : ""}`} />
                  <span>{resendTimer > 0 ? `Resend code in ${resendTimer}s` : "Resend MFA Passcode"}</span>
                </button>
              </div>

              {/* Submit MFA Button with Loading Animation */}
              <button
                id="mfa-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-800 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {authLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span className="animate-pulse">{authStageText}</span>
                  </div>
                ) : (
                  <>
                    <span>Verify Line Identity</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Lower Banner */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold tracking-wider uppercase mb-4 z-10">
          <ShieldCheck className="w-4 h-4 text-emerald-500" /> SECURE HANDSHAKES ESTABLISHED
        </div>
      </div>
    );
  }

  // Render main application workspace
  return (
    <div id="app-viewport-wrapper" className="h-screen w-screen flex overflow-hidden bg-neutral-100">
      
      {/* Primary Left/Center Panel Grid */}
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
                alert("⛔ ACCESS DENIED: Corporate Security Policy requires administrative privileges to access the System Control Dashboard. You can toggle your 'Line Authority Role' to Administrator in the Settings tab first.");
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

      {/* MODAL 1: Voice/Video Call View Screen */}
      {activeCallRecord && (
        <CallScreen
          callId={activeCallRecord.callId}
          callerUserId="user-me"
          receiverUser={users.find((u) => u.id === activeCallRecord.receiverId) || users[0]}
          callType={activeCallRecord.type}
          onEndCall={handleEndCall}
        />
      )}

      {/* MODAL 2: Fullscreen Stories Status Viewer */}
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
