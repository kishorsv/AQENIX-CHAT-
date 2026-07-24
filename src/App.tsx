import React, { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, ShieldCheck, Mail, Phone, Lock, Activity, RefreshCw } from "lucide-react";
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
  const [mfaCode, setMfaCode] = useState("");
  const [showMfa, setShowMfa] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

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
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error("Fetch users error", e);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chats");
      const data = await res.json();
      setChats(data);
    } catch (e) {
      console.error("Fetch chats error", e);
    }
  };

  const fetchStories = async () => {
    try {
      const res = await fetch("/api/stories");
      const data = await res.json();
      setStories(data);
    } catch (e) {
      console.error("Fetch stories error", e);
    }
  };

  const fetchCalls = async () => {
    try {
      const res = await fetch("/api/calls");
      const data = await res.json();
      setCalls(data);
    } catch (e) {
      console.error("Fetch calls error", e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      const data = await res.json();
      setReports(data);
    } catch (e) {
      console.error("Fetch reports error", e);
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chats/${chatId}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch (e) {
      console.error("Fetch messages error", e);
    }
  };

  const fetchAdminMetrics = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      setAdminMetrics(data);
    } catch (e) {
      console.error("Fetch admin metrics error", e);
    }
  };

  const fetchAdminLogs = async () => {
    try {
      const res = await fetch("/api/admin/logs");
      const data = await res.json();
      setAdminLogs(data);
    } catch (e) {
      console.error("Fetch admin logs error", e);
    }
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    fetchMessages(chatId);
  };

  // Auth Submit Handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginCredential.trim() || !loginPassword.trim()) return;
    setAuthLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: loginCredential, type: loginType }),
      });
      const data = await res.json();
      if (data.success) {
        setShowMfa(true); // Proceed to MFA verification panel
      }
    } catch (err) {
      alert("Simulated authentication pipeline timed out.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);

    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        fetchUsers();
        fetchChats();
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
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

        {/* Login Card */}
        <div className="w-full max-w-md bg-white border border-slate-200/80 p-8 rounded-2xl shadow-sm space-y-6 z-10">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900">Encrypted Handshake Terminal</h2>
            <p className="text-xs text-slate-500">Provide credentials to authenticate your messaging channel session</p>
          </div>

          {!showMfa ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  id="login-type-email"
                  onClick={() => setLoginType("email")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    loginType === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </button>
                <button
                  type="button"
                  id="login-type-phone"
                  onClick={() => setLoginType("phone")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    loginType === "phone" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Phone Line
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  {loginType === "email" ? "Corporate Email" : "Phone Line Identifier"}
                </label>
                <input
                  id="login-credential-input"
                  type={loginType === "email" ? "email" : "text"}
                  required
                  placeholder={loginType === "email" ? "kishu.dev@aether.io" : "+1 (555) 019-2831"}
                  value={loginCredential}
                  onChange={(e) => setLoginCredential(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-slate-400 bg-slate-50/50 shadow-inner"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Channel Key / Password
                </label>
                <input
                  id="login-password-input"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-slate-400 bg-slate-50/50 shadow-inner"
                />
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm"
              >
                {authLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>Initiate Channel Auth</>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg border border-emerald-100 flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                <span>Simulated MFA Code sent to {loginCredential}! Use code <strong>123456</strong> or enter any digit to verify.</span>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  MFA Passcode (6 digits)
                </label>
                <input
                  id="mfa-code-input"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full text-center text-lg font-bold border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-slate-400 bg-slate-50/50 shadow-inner tracking-widest"
                />
              </div>

              <button
                id="mfa-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-2"
              >
                {authLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>Verify Line Identity</>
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
        />
      )}

    </div>
  );
}
