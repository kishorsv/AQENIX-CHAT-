import React, { useState, useEffect } from "react";
import { MessageSquare, Phone, Activity, Settings, Search, PlusCircle, UserPlus, Star, Shield, HelpCircle, Heart, CheckCircle2, ChevronRight, Eye, Palette, X, MessageCircle, Globe, Wifi, WifiOff, Clock, ShieldCheck, Zap, Sliders, Calendar, Check, CheckCheck, Trash2, RotateCw, Pin, Edit3, Sparkles, LogOut, Database } from "lucide-react";
import { Chat, User, Story, CallRecord } from "../types";

export interface ChatBgPreset {
  id: string;
  name: string;
  type: "solid" | "gradient";
  value: string;
  previewBg: string;
}

export const CHAT_BG_PRESETS: ChatBgPreset[] = [
  {
    id: "solid-slate",
    name: "Classic Slate",
    type: "solid",
    value: "#f8fafc",
    previewBg: "bg-slate-100",
  },
  {
    id: "solid-midnight",
    name: "Midnight Slate",
    type: "solid",
    value: "#0b0f17",
    previewBg: "bg-[#0b0f17]",
  },
  {
    id: "solid-emerald",
    name: "Emerald Oasis",
    type: "solid",
    value: "#04120f",
    previewBg: "bg-[#04120f]",
  },
  {
    id: "solid-indigo",
    name: "Deep Indigo",
    type: "solid",
    value: "#090914",
    previewBg: "bg-[#090914]",
  },
  {
    id: "solid-sand",
    name: "Warm Cream",
    type: "solid",
    value: "#fef3c7",
    previewBg: "bg-amber-100",
  },
  {
    id: "solid-rose",
    name: "Soft Rose",
    type: "solid",
    value: "#fff1f2",
    previewBg: "bg-rose-100",
  },
  {
    id: "grad-aurora",
    name: "Aurora Glow",
    type: "gradient",
    value: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311b92 100%)",
    previewBg: "bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900",
  },
  {
    id: "grad-cyber",
    name: "Cyber Mesh",
    type: "gradient",
    value: "linear-gradient(135deg, #060b18 0%, #00223e 50%, #1d2671 100%)",
    previewBg: "bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900",
  },
  {
    id: "grad-emerald",
    name: "Emerald Matrix",
    type: "gradient",
    value: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #0f766e 100%)",
    previewBg: "bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800",
  },
  {
    id: "grad-twilight",
    name: "Sunset Twilight",
    type: "gradient",
    value: "linear-gradient(135deg, #1f1c2c 0%, #928dab 100%)",
    previewBg: "bg-gradient-to-br from-slate-900 via-purple-900 to-slate-400",
  },
  {
    id: "grad-nebula",
    name: "Cosmic Nebula",
    type: "gradient",
    value: "linear-gradient(135deg, #200122 0%, #6f0000 100%)",
    previewBg: "bg-gradient-to-br from-purple-950 to-red-900",
  },
  {
    id: "grad-pearl",
    name: "Soft Pearl",
    type: "gradient",
    value: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    previewBg: "bg-gradient-to-br from-slate-100 to-slate-300",
  },
];

interface SidebarProps {
  chats: Chat[];
  users: User[];
  stories: Story[];
  calls: CallRecord[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onOpenAdmin: () => void;
  onOpenDesignSystem: () => void;
  onOpenCallScreen: (receiverId: string, type: "voice" | "video") => void;
  onOpenStoryViewer: () => void;
  onProfileUpdated: (updatedData: any) => void;
  onCreateGroup: (groupName: string, participantIds: string[]) => void;
  networkMode?: "online" | "poor" | "offline";
  onToggleNetworkMode?: (mode: "online" | "poor" | "offline") => void;
  onFlushQueue?: () => void;
  onCreateNewAIChat?: () => void;
  onRenameChat?: (chatId: string, newTitle: string) => void;
  onDeleteChat?: (chatId: string) => void;
  onSignOut?: () => void;
  aiStatus?: any;
}

export default function Sidebar({
  chats,
  users,
  stories,
  calls,
  activeChatId,
  onSelectChat,
  onOpenAdmin,
  onOpenDesignSystem,
  onOpenCallScreen,
  onOpenStoryViewer,
  onProfileUpdated,
  onCreateGroup,
  networkMode = "online",
  onToggleNetworkMode,
  onFlushQueue,
  onCreateNewAIChat,
  onRenameChat,
  onDeleteChat,
  onSignOut,
  aiStatus,
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<"chats" | "status" | "calls" | "settings">("chats");
  const [searchQuery, setSearchQuery] = useState("");

  const pendingQueuedCount = chats.filter(
    (c) =>
      c.lastMessage?.status === "pending" ||
      c.lastMessage?.status === "queued" ||
      c.lastMessage?.status === "offline"
  ).length;
  const [searchResultsMessages, setSearchResultsMessages] = useState<any[]>([]);
  const [isSearchingMessages, setIsSearchingMessages] = useState(false);
  const [filterMode, setFilterMode] = useState<"all" | "groups" | "unread" | "favorites">("all");
  const [contactSearch, setContactSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("All");
  const [lowDataMode, setLowDataMode] = useState(false);
  const [networkProtocol, setNetworkProtocol] = useState("Adaptive Mesh (Wi-Fi/5G)");

  React.useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResultsMessages([]);
      setIsSearchingMessages(false);
      return;
    }

    setIsSearchingMessages(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/messages/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResultsMessages(data);
        }
      } catch (e) {
        console.error("Global message search error:", e);
      } finally {
        setIsSearchingMessages(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Helper to find other participant in one-to-one chats
  const getOtherUser = (chat: Chat) => {
    const otherId = chat.participants.find((p) => p !== "user-me");
    return users.find((u) => u.id === otherId);
  };

  // Filtered Chats list
  const filteredChats = chats.filter((chat) => {
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;
      const nameMatch = chat.name.toLowerCase().includes(q);
      const otherUserMatch = otherUser ? otherUser.name.toLowerCase().includes(q) : false;
      const lastMsgMatch = chat.lastMessage?.text.toLowerCase().includes(q) || false;
      if (!nameMatch && !otherUserMatch && !lastMsgMatch) return false;
    }

    if (filterMode === "groups") return chat.type === "group";
    if (filterMode === "unread") {
      const count = chat.unreadCount["user-me"] || 0;
      return count > 0;
    }
    if (filterMode === "favorites") {
      if (chat.type === "one-to-one") {
        const otherUser = getOtherUser(chat);
        return otherUser?.isFavorite;
      }
      return false;
    }
    return true;
  });

  // Contact sync drawer state
  const [showContactsDrawer, setShowContactsDrawer] = useState(false);
  const [newGroupMode, setNewGroupMode] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedGroupParticipants, setSelectedGroupParticipants] = useState<string[]>([]);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showAllConversations, setShowAllConversations] = useState(false);

  // Offline Pending Queue overlay state
  const [showPendingQueueOverlay, setShowPendingQueueOverlay] = useState(false);
  const [pendingMessages, setPendingMessages] = useState<any[]>([]);
  const [isRetryingMap, setIsRetryingMap] = useState<{ [id: string]: boolean }>({});
  const [isFlushingQueue, setIsFlushingQueue] = useState(false);

  const fetchPendingQueue = async () => {
    try {
      const res = await fetch("/api/messages/pending-queue");
      if (res.ok) {
        const data = await res.json();
        setPendingMessages(data);
      }
    } catch (e) {
      console.error("Error fetching pending queue", e);
    }
  };

  useEffect(() => {
    fetchPendingQueue();
  }, [chats]);

  useEffect(() => {
    if (showPendingQueueOverlay) {
      fetchPendingQueue();
      const interval = setInterval(fetchPendingQueue, 1500);
      return () => clearInterval(interval);
    }
  }, [showPendingQueueOverlay]);

  const handleRetryMessage = async (messageId: string) => {
    setIsRetryingMap((prev) => ({ ...prev, [messageId]: true }));
    try {
      const res = await fetch(`/api/messages/${messageId}/sync`, { method: "POST" });
      if (res.ok) {
        await fetchPendingQueue();
        if (onFlushQueue) onFlushQueue();
      }
    } catch (e) {
      console.error("Error retrying message", e);
    } finally {
      setIsRetryingMap((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  const handleDiscardMessage = async (messageId: string) => {
    try {
      const res = await fetch(`/api/messages/${messageId}/discard`, { method: "POST" });
      if (res.ok) {
        await fetchPendingQueue();
        if (onFlushQueue) onFlushQueue();
      }
    } catch (e) {
      console.error("Error discarding message", e);
    }
  };

  const handleDiscardAll = async () => {
    try {
      const res = await fetch("/api/messages/discard-all", { method: "POST" });
      if (res.ok) {
        await fetchPendingQueue();
        if (onFlushQueue) onFlushQueue();
      }
    } catch (e) {
      console.error("Error discarding all messages", e);
    }
  };

  const handleFlushAll = async () => {
    setIsFlushingQueue(true);
    try {
      if (onFlushQueue) {
        await onFlushQueue();
      } else {
        await fetch("/api/messages/flush-queue", { method: "POST" });
      }
      await fetchPendingQueue();
    } catch (e) {
      console.error("Error flushing queue", e);
    } finally {
      setIsFlushingQueue(false);
    }
  };

  // Profile fields state
  const me = users.find((u) => u.id === "user-me") || users[0];
  const [profileName, setProfileName] = useState(me?.name || "");
  const [profileBio, setProfileBio] = useState(me?.bio || "");
  const [profileLang, setProfileLang] = useState(me?.language || "English");
  const [profileTZ, setProfileTZ] = useState(me?.timezone || "GMT-7");
  const [profileRole, setProfileRole] = useState(me?.role || "user");
  const [profileReadReceipts, setProfileReadReceipts] = useState(me?.readReceipts !== false);
  const [wallpaper, setWallpaper] = useState("bg-slate-100");
  const [highContrast, setHighContrast] = useState(false);

  // Custom Chat Window Background CSS Variable state
  const [selectedChatBgId, setSelectedChatBgId] = useState<string>(() => {
    try {
      return localStorage.getItem("aether_chat_bg_preset_id") || "solid-slate";
    } catch {
      return "solid-slate";
    }
  });

  const [chatBgValue, setChatBgValue] = useState<string>(() => {
    try {
      return localStorage.getItem("aether_chat_window_bg_css_var") || "#f8fafc";
    } catch {
      return "#f8fafc";
    }
  });

  const [chatBgFilter, setChatBgFilter] = useState<"all" | "solid" | "gradient">("all");

  // Sync CSS Variable on document element whenever chatBgValue changes
  useEffect(() => {
    if (chatBgValue) {
      document.documentElement.style.setProperty("--chat-window-bg", chatBgValue);
      try {
        localStorage.setItem("aether_chat_window_bg_css_var", chatBgValue);
      } catch (e) {
        console.error("Failed to save chat bg css var:", e);
      }
    }
  }, [chatBgValue]);

  const handleSelectChatBgPreset = (preset: ChatBgPreset) => {
    setSelectedChatBgId(preset.id);
    setChatBgValue(preset.value);
    try {
      localStorage.setItem("aether_chat_bg_preset_id", preset.id);
    } catch (e) {
      console.error("Failed to save chat bg preset id:", e);
    }
  };

  React.useEffect(() => {
    if (me) {
      setProfileName(me.name || "");
      setProfileBio(me.bio || "");
      setProfileLang(me.language || "English");
      setProfileTZ(me.timezone || "GMT-7");
      setProfileRole(me.role || "user");
      setProfileReadReceipts(me.readReceipts !== false);
    }
  }, [me]);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onProfileUpdated({
      name: profileName,
      bio: profileBio,
      language: profileLang,
      timezone: profileTZ,
      role: profileRole,
      readReceipts: profileReadReceipts,
    });
    alert("Profile configurations updated successfully!");
  };

  const handleCreateGroupSubmit = () => {
    if (!newGroupName.trim() || selectedGroupParticipants.length === 0) return;
    onCreateGroup(newGroupName, selectedGroupParticipants);
    setNewGroupName("");
    setSelectedGroupParticipants([]);
    setNewGroupMode(false);
    setActiveTab("chats");
  };

  const toggleGroupParticipant = (userId: string) => {
    setSelectedGroupParticipants((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  return (
    <div id="sidebar-container" className={`relative w-full md:w-80 lg:w-84 flex flex-col h-full bg-[#0C1020] border-r border-[#293047] text-[#F4F3FA] ${highContrast ? "contrast-125" : ""}`}>
      
      {/* Top Section: Brand Header */}
      <div className="p-3.5 sm:p-4 border-b border-[#293047] flex items-center justify-between bg-[#0C1020] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] flex items-center justify-center text-white shadow-lg shadow-[#7629E8]/30">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-extrabold tracking-wide text-[#F4F3FA]">AYQENIX</h1>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#7629E8]/20 text-[#9B5CFF] border border-[#7629E8]/40">
                AI
              </span>
            </div>
            <p className="text-[10px] text-[#A4A8BB] leading-none mt-0.5">Global Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            id="open-design-system-btn"
            onClick={onOpenDesignSystem}
            title="Design System Playbook"
            className="p-1.5 rounded-lg bg-[#171B2B] hover:bg-[#1e2438] text-[#A4A8BB] hover:text-[#F4F3FA] border border-[#293047] transition flex items-center gap-1 text-[11px] cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-[#9B5CFF]" />
          </button>
          <button
            id="admin-dashboard-shortcut"
            onClick={onOpenAdmin}
            title="System Dashboard Monitor"
            className="p-1.5 rounded-lg bg-[#171B2B] hover:bg-[#1e2438] text-[#A4A8BB] hover:text-[#F4F3FA] border border-[#293047] transition flex items-center gap-1 text-[11px] cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-sky-400" />
          </button>
        </div>
      </div>

      {/* Prominent Purple-Gradient New Chat Button & Search Bar */}
      <div className="p-3 border-b border-[#293047] bg-[#0C1020] space-y-2.5 shrink-0">
        <button
          id="btn-sidebar-new-chat-main"
          onClick={onCreateNewAIChat}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7629E8]/20 hover:shadow-[#7629E8]/35 active:scale-[0.98] cursor-pointer"
          title="Start a new AI conversation"
        >
          <MessageSquare className="w-4 h-4 text-white" />
          <span>New Chat</span>
        </button>

        {/* Search input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#A4A8BB] absolute left-3 top-2.5" />
          <input
            id="chat-search-input"
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#171B2B] text-[#F4F3FA] placeholder-[#A4A8BB] text-xs border border-[#293047] rounded-xl pl-8.5 pr-7 py-2 focus:outline-none focus:border-[#9B5CFF] transition font-medium"
          />
          {searchQuery && (
            <button
              id="clear-chat-search-btn"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-2 text-[#A4A8BB] hover:text-[#F4F3FA] p-0.5 rounded transition cursor-pointer"
              title="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Primary tab workspace (Scrollable) */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-[#0C1020] scrollbar-thin">
        
        {/* Tab 1: Chats Thread Workspace */}
        {activeTab === "chats" && !newGroupMode && !showContactsDrawer ? (
          <div className="flex flex-col h-full">
            {/* Offline / Pending Queue Alert Banner */}
            {(networkMode === "offline" || pendingQueuedCount > 0) && (
              <div className="bg-[#171B2B] border-b border-[#293047] p-2.5 px-3 flex items-center justify-between text-xs text-[#F4F3FA]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`p-1 rounded-full ${networkMode === "offline" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"}`}>
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[11px] truncate leading-tight">
                      {networkMode === "offline" ? "Network Offline" : "Outbox Queue"}
                    </p>
                    <p className="text-[10px] text-[#A4A8BB] truncate">
                      {pendingQueuedCount} message{pendingQueuedCount !== 1 ? "s" : ""} pending
                    </p>
                  </div>
                </div>
                <button
                  id="chats-tab-open-pending-queue-btn"
                  onClick={() => setShowPendingQueueOverlay(true)}
                  className="px-2 py-0.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[10px] rounded-lg transition shrink-0 cursor-pointer shadow-sm"
                >
                  View
                </button>
              </div>
            )}

            {/* Recent Conversations Heading & Quick Controls */}
            <div className="px-3.5 py-2 flex items-center justify-between border-b border-[#293047]/60 bg-[#0C1020]">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#A4A8BB]">
                  Recent conversations
                </span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#171B2B] text-[#A4A8BB] border border-[#293047]">
                  {filteredChats.length}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  id="new-group-btn"
                  onClick={() => setNewGroupMode(true)}
                  title="New Group Thread"
                  className="p-1 rounded bg-[#171B2B] hover:bg-[#1e2438] text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                </button>
                <button
                  id="new-chat-btn"
                  onClick={() => setShowContactsDrawer(true)}
                  title="Direct Message Line"
                  className="p-1 rounded bg-[#171B2B] hover:bg-[#1e2438] text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="px-3 py-1.5 flex gap-1 border-b border-[#293047]/40 bg-[#0C1020]">
              {[
                { id: "all", label: "All" },
                { id: "groups", label: "Groups" },
                { id: "unread", label: "Unread" },
                { id: "favorites", label: "Favorites" },
              ].map((btn) => (
                <button
                  key={btn.id}
                  id={`chat-filter-${btn.id}`}
                  onClick={() => setFilterMode(btn.id as any)}
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-lg uppercase tracking-wider transition cursor-pointer ${
                    filterMode === btn.id
                      ? "bg-[#7629E8]/25 text-[#9B5CFF] border border-[#7629E8]/50"
                      : "bg-[#171B2B]/60 text-[#A4A8BB] hover:text-[#F4F3FA] border border-[#293047]/60"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Chats & Messages List rendering */}
            <div className="overflow-y-auto flex-1 scrollbar-thin">
              {searchQuery.trim() ? (
                <div className="space-y-4 py-2">
                  {/* Category 1: Matching Conversations */}
                  <div>
                    <div className="px-3 py-1 bg-[#171B2B]/60 text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider flex items-center justify-between">
                      <span>Conversations</span>
                      <span className="bg-[#171B2B] px-1.5 py-0.2 rounded-full text-[9px] font-extrabold">{filteredChats.length}</span>
                    </div>

                    {filteredChats.length === 0 ? (
                      <p className="text-xs text-[#A4A8BB] italic px-4 py-3">No matching conversations found.</p>
                    ) : (
                      <div className="divide-y divide-[#293047]/40">
                        {filteredChats.map((chat) => {
                          const unread = chat.unreadCount["user-me"] || 0;
                          const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;

                          return (
                            <div
                              key={chat.id}
                              id={`search-chat-item-${chat.id}`}
                              onClick={() => onSelectChat(chat.id)}
                              className={`flex items-center gap-2.5 p-3 cursor-pointer transition border-l-2 ${
                                activeChatId === chat.id
                                  ? "bg-[#171B2B] border-[#9B5CFF] text-[#F4F3FA]"
                                  : "hover:bg-[#171B2B]/60 border-transparent text-[#A4A8BB]"
                              }`}
                            >
                              <div className="relative flex-shrink-0">
                                {chat.type === "group" ? (
                                  <div className={`w-8 h-8 rounded-lg ${chat.avatarColor || "bg-[#171B2B]"} border border-[#293047] flex items-center justify-center text-white font-bold text-xs`}>
                                    {chat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                ) : (
                                  <div className={`w-8 h-8 rounded-full ${otherUser?.avatarColor || "bg-[#171B2B]"} border border-[#293047] flex items-center justify-center text-white font-bold text-xs`}>
                                    {chat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline mb-0.5">
                                  <h4 className="text-xs font-semibold text-[#F4F3FA] truncate flex items-center gap-1">
                                    {chat.name}
                                    {otherUser?.isFavorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                                  </h4>
                                </div>
                                <p className="text-[11px] text-[#A4A8BB] truncate">
                                  {chat.lastMessage?.text || "Start conversation..."}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Category 2: Matching Messages */}
                  <div>
                    <div className="px-3 py-1 bg-[#171B2B]/60 text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider flex items-center justify-between">
                      <span>Messages</span>
                      <span className="bg-[#171B2B] px-1.5 py-0.2 rounded-full text-[9px] font-extrabold">{searchResultsMessages.length}</span>
                    </div>

                    {isSearchingMessages ? (
                      <p className="text-xs text-[#A4A8BB] italic px-4 py-3">Searching message text...</p>
                    ) : searchResultsMessages.length === 0 ? (
                      <p className="text-xs text-[#A4A8BB] italic px-4 py-3">No matching messages found.</p>
                    ) : (
                      <div className="divide-y divide-[#293047]/40">
                        {searchResultsMessages.map((msg) => (
                          <div
                            key={msg.id}
                            id={`search-msg-item-${msg.id}`}
                            onClick={() => onSelectChat(msg.chatId)}
                            className="p-3 hover:bg-[#171B2B]/70 cursor-pointer transition border-l-2 border-transparent hover:border-[#9B5CFF] flex items-start gap-2.5"
                          >
                            <div className="w-6 h-6 rounded bg-[#7629E8]/20 text-[#9B5CFF] flex items-center justify-center shrink-0 mt-0.5">
                              <MessageCircle className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-baseline mb-0.5">
                                <span className="text-xs font-bold text-[#F4F3FA] truncate">
                                  {msg.chatName}
                                </span>
                                <span className="text-[10px] text-[#A4A8BB] font-mono shrink-0 ml-1">
                                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#A4A8BB] line-clamp-2 leading-relaxed">
                                <span className="text-[#F4F3FA] font-semibold">{msg.senderName}: </span>
                                {msg.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : filteredChats.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <p className="text-xs text-[#A4A8BB] italic">No conversations yet. Start a new chat.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#293047]/30">
                  {(showAllConversations ? filteredChats : filteredChats.slice(0, 8)).map((chat) => {
                    const unread = chat.unreadCount["user-me"] || 0;
                    const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;
                    const isTyping = chat.typingUsers.length > 0;
                    const draftText = localStorage.getItem(`aether_chat_draft_${chat.id}`);
                    const isSelected = activeChatId === chat.id;

                    return (
                      <div
                        key={chat.id}
                        id={`chat-item-${chat.id}`}
                        onClick={() => onSelectChat(chat.id)}
                        className={`flex items-center gap-2.5 p-3 cursor-pointer transition border-l-2 group ${
                          isSelected
                            ? "bg-[#171B2B] border-[#9B5CFF] text-[#F4F3FA] shadow-xs"
                            : "hover:bg-[#171B2B]/60 border-transparent text-[#A4A8BB] hover:text-[#F4F3FA]"
                        }`}
                      >
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          {chat.type === "group" ? (
                            <div className={`w-9 h-9 rounded-xl ${chat.avatarColor || "bg-[#171B2B]"} border border-[#293047] flex items-center justify-center text-white font-bold text-xs`}>
                              {chat.name.slice(0, 2).toUpperCase()}
                            </div>
                          ) : (
                            <div className={`w-9 h-9 rounded-full ${otherUser?.avatarColor || "bg-[#171B2B]"} border border-[#293047] flex items-center justify-center text-white font-bold text-xs`}>
                              {chat.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          {otherUser?.status === "online" ? (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0C1020] rounded-full" />
                          ) : null}
                        </div>

                        {/* Info details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className="text-xs font-semibold text-[#F4F3FA] truncate max-w-[170px] flex items-center gap-1">
                              {chat.name}
                              {otherUser?.isFavorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                            </h4>
                            <div className="flex items-center gap-1">
                              {/* Hover Action Buttons for Rename & Delete */}
                              <div
                                className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {onRenameChat && (
                                  <button
                                    id={`btn-rename-${chat.id}`}
                                    onClick={() => {
                                      const newTitle = prompt("Enter new title for conversation:", chat.name);
                                      if (newTitle && newTitle.trim()) {
                                        onRenameChat(chat.id, newTitle.trim());
                                      }
                                    }}
                                    className="p-1 hover:bg-[#171B2B] rounded text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                                    title="Rename conversation"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                )}
                                {onDeleteChat && (
                                  <button
                                    id={`btn-delete-${chat.id}`}
                                    onClick={() => {
                                      if (confirm(`Delete conversation "${chat.name}"? This cannot be undone.`)) {
                                        onDeleteChat(chat.id);
                                      }
                                    }}
                                    className="p-1 hover:bg-rose-950/60 rounded text-[#A4A8BB] hover:text-rose-400 transition cursor-pointer"
                                    title="Delete conversation"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <span className="text-[10px] text-[#A4A8BB]/80 font-mono shrink-0">
                                {chat.lastMessage
                                  ? new Date(chat.lastMessage.timestamp).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            {isTyping ? (
                              <span className="text-emerald-400 font-bold text-[11px] animate-pulse">typing...</span>
                            ) : draftText ? (
                              <p className="text-[11px] text-amber-400 font-medium truncate max-w-[180px] flex items-center gap-1">
                                <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded font-bold uppercase tracking-wider shrink-0">Draft</span>
                                <span className="truncate">{draftText}</span>
                              </p>
                            ) : (
                              <p className="text-[11px] text-[#A4A8BB] truncate max-w-[180px] flex items-center gap-1">
                                <span className="truncate">{chat.lastMessage?.text || "Start secure conversation..."}</span>
                              </p>
                            )}
                            
                            {unread > 0 ? (
                              <span className="bg-[#7629E8] text-white font-bold text-[9px] px-1.5 py-0.2 rounded-full shadow-sm">
                                {unread}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* "More" option if additional conversations exist */}
                  {filteredChats.length > 8 && !searchQuery.trim() && (
                    <div className="p-2 text-center bg-[#0C1020]">
                      <button
                        id="toggle-more-conversations-btn"
                        onClick={() => setShowAllConversations(!showAllConversations)}
                        className="text-[11px] font-semibold text-[#9B5CFF] hover:text-white px-3 py-1 rounded-lg hover:bg-[#171B2B] transition cursor-pointer"
                      >
                        {showAllConversations ? "Show fewer conversations" : `+ More conversations (${filteredChats.length - 8})`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Tab 2: Stories Updates Screen */}
        {activeTab === "status" && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Status Updates</h3>
              <button
                id="view-stories-btn"
                onClick={onOpenStoryViewer}
                className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-semibold hover:bg-emerald-100 flex items-center gap-1 transition"
              >
                <Eye className="w-4 h-4" /> View Statuses ({stories.length})
              </button>
            </div>

            <div className="space-y-3">
              {(() => {
                const savedPinned = (() => {
                  try {
                    const saved = localStorage.getItem("whatsapp_pinned_stories");
                    return saved ? (JSON.parse(saved) as string[]) : ["story-1"];
                  } catch {
                    return ["story-1"];
                  }
                })();

                const sortedStories = [...stories].sort((a, b) => {
                  const aPinned = savedPinned.includes(a.id);
                  const bPinned = savedPinned.includes(b.id);
                  if (aPinned && !bPinned) return -1;
                  if (!aPinned && bPinned) return 1;
                  return 0;
                });

                return sortedStories.map((story) => {
                  const isPinned = savedPinned.includes(story.id);
                  return (
                    <div
                      key={story.id}
                      id={`story-item-${story.id}`}
                      onClick={onOpenStoryViewer}
                      className="flex items-center gap-3 p-2 hover:bg-neutral-50 rounded-xl cursor-pointer transition border border-transparent hover:border-neutral-100"
                    >
                      <div className={`relative p-[2px] rounded-full ring-2 ${isPinned ? "ring-amber-400" : "ring-emerald-400"}`}>
                        <div className={`w-10 h-10 rounded-full ${story.avatarColor} flex items-center justify-center text-white text-xs font-bold shadow-inner`}>
                          {story.name.slice(0, 2).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-neutral-800 flex items-center gap-1 truncate">
                            <span>{story.name}</span>
                            {isPinned && <Pin className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0" />}
                          </h4>
                        </div>
                        <span className="text-[10px] text-neutral-400">
                          {new Date(story.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* Tab 3: Call History Screen */}
        {activeTab === "calls" && (
          <div className="p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 border-b border-neutral-100 pb-2">Recent & Scheduled Logs</h3>
            <div className="divide-y divide-neutral-100 overflow-y-auto max-h-[360px] scrollbar-thin">
              {calls.map((call) => {
                const partner = users.find((u) => u.id === (call.callerId === "user-me" ? call.receiverId : call.callerId)) || users[0];
                const isMissed = call.status === "missed";
                const isScheduled = call.status === "scheduled";
                
                return (
                  <div key={call.id} className="flex items-center justify-between py-3 px-1 hover:bg-neutral-50/50 transition rounded-lg px-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-full ${partner?.avatarColor} flex items-center justify-center text-white font-bold text-xs shrink-0`}>
                        {partner?.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-neutral-800 truncate">{partner?.name}</h4>
                          {isScheduled && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5 border border-amber-200 shrink-0">
                              <Calendar className="w-2.5 h-2.5 text-amber-600" /> Scheduled
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] flex items-center gap-1 truncate ${isMissed ? "text-red-500 font-semibold" : isScheduled ? "text-amber-600 font-medium" : "text-neutral-400"}`}>
                          {call.type === "video" ? "Video call" : "Voice call"} • {
                            isScheduled
                              ? call.scheduledTime ? `Due ${new Date(call.scheduledTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Scheduled"
                              : isMissed ? "Missed" : `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s`
                          }
                        </span>
                      </div>
                    </div>
                    <button
                      id={`redial-btn-${call.id}`}
                      onClick={() => onOpenCallScreen(partner.id, call.type)}
                      className="p-1.5 hover:bg-emerald-50 rounded text-emerald-500 transition shrink-0"
                      title={isScheduled ? "Start Scheduled Call Now" : "Call"}
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Interactive Settings Panel */}
        {activeTab === "settings" && (
          <form onSubmit={handleUpdateProfile} className="p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-2">User Settings</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Full Profile Name</label>
                <input
                  id="settings-profile-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-white text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-slate-400 transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Handset Bio</label>
                <textarea
                  id="settings-profile-bio"
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full bg-white text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-slate-400 transition h-16 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Language</label>
                  <select
                    id="settings-profile-lang"
                    value={profileLang}
                    onChange={(e) => setProfileLang(e.target.value)}
                    className="w-full bg-white text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none"
                  >
                    {["English", "Spanish", "Japanese", "German"].map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Timezone</label>
                  <input
                    id="settings-profile-tz"
                    type="text"
                    value={profileTZ}
                    onChange={(e) => setProfileTZ(e.target.value)}
                    className="w-full bg-white text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none"
                  />
                </div>
              </div>

              {/* Custom Chat Window Background Panel (CSS Variable) */}
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Chat Window Background</span>
                    </label>
                    <span className="text-[9px] text-slate-500">
                      Choose preset gradient or solid color applied via <code className="bg-slate-200/80 px-1 py-0.2 rounded font-mono text-[9px] text-slate-800">--chat-window-bg</code>
                    </span>
                  </div>
                  <span className="text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                    CSS Var Active
                  </span>
                </div>

                {/* Filter Tabs: All, Solid, Gradient */}
                <div className="flex items-center gap-1 text-[10px] font-bold bg-slate-100 p-1 rounded-lg">
                  {(["all", "solid", "gradient"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      id={`chat-bg-tab-${type}`}
                      onClick={() => setChatBgFilter(type)}
                      className={`flex-1 py-1 rounded-md capitalize transition cursor-pointer text-center ${
                        chatBgFilter === type
                          ? "bg-white text-slate-900 shadow-2xs font-extrabold"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {type === "all" ? "All" : type === "solid" ? "Solids" : "Gradients"}
                    </button>
                  ))}
                </div>

                {/* Grid of presets */}
                <div className="grid grid-cols-3 gap-2 pt-0.5 max-h-56 overflow-y-auto pr-0.5">
                  {CHAT_BG_PRESETS
                    .filter((p) => chatBgFilter === "all" || p.type === chatBgFilter)
                    .map((preset) => {
                      const isSelected = selectedChatBgId === preset.id || chatBgValue === preset.value;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          id={`preset-chat-bg-${preset.id}`}
                          onClick={() => handleSelectChatBgPreset(preset)}
                          className={`group relative p-2 rounded-xl border transition-all text-left flex flex-col justify-between h-16 overflow-hidden cursor-pointer shadow-2xs ${
                            isSelected
                              ? "border-slate-900 ring-2 ring-slate-900/30 scale-[1.02]"
                              : "border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          {/* Background preview fill */}
                          <div
                            className="absolute inset-0 transition-all duration-200"
                            style={{ background: preset.value }}
                          />
                          {/* Darkening overlay for text legibility */}
                          <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors" />

                          <div className="relative z-10 flex items-center justify-between w-full">
                            <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded font-mono ${
                              preset.type === "gradient" ? "bg-purple-900/90 text-purple-200" : "bg-slate-900/90 text-slate-200"
                            }`}>
                              {preset.type}
                            </span>
                            {isSelected && (
                              <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </div>
                            )}
                          </div>

                          <div className="relative z-10 min-w-0 mt-auto">
                            <span className="text-[10px] font-extrabold text-white drop-shadow-sm truncate block">
                              {preset.name}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                </div>

                {/* Live CSS variable preview bar */}
                <div className="bg-slate-900 text-slate-200 rounded-xl p-2.5 font-mono text-[9px] flex items-center justify-between gap-2 border border-slate-800 shadow-inner">
                  <div className="truncate min-w-0">
                    <span className="text-emerald-400 font-bold block mb-0.5">:root CSS Variable Applied:</span>
                    <span className="text-slate-300 font-mono text-[9px] truncate block select-all">
                      --chat-window-bg: {chatBgValue};
                    </span>
                  </div>
                  <button
                    type="button"
                    id="reset-chat-bg-css-var-btn"
                    onClick={() => {
                      const defaultPreset = CHAT_BG_PRESETS[0];
                      handleSelectChatBgPreset(defaultPreset);
                    }}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 text-[9px] font-sans font-semibold transition shrink-0 cursor-pointer"
                    title="Reset to default light slate background"
                  >
                    Reset Default
                  </button>
                </div>
              </div>

              {/* Role RBAC Selector */}
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-200">
                <div>
                  <span className="text-[11px] font-semibold text-slate-700 block">Line Authority Role</span>
                  <span className="text-[9px] text-slate-400">Controls System Center access</span>
                </div>
                <select
                  id="settings-role-selector"
                  value={profileRole}
                  onChange={(e) => setProfileRole(e.target.value as any)}
                  className="bg-white text-[10px] border border-slate-200 rounded px-2 py-1.5 focus:outline-none font-bold"
                >
                  <option value="admin">🔧 Administrator</option>
                  <option value="user">👤 Standard User</option>
                </select>
              </div>

              {/* Privacy & Read Receipts */}
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-800 block">Read Receipts</span>
                      <span className="text-[9px] text-slate-400">Show blue double-checks when messages are viewed</span>
                    </div>
                  </div>
                  <button
                    id="settings-read-receipts-toggle"
                    type="button"
                    onClick={() => {
                      const nextVal = !profileReadReceipts;
                      setProfileReadReceipts(nextVal);
                      onProfileUpdated({
                        name: profileName,
                        bio: profileBio,
                        language: profileLang,
                        timezone: profileTZ,
                        role: profileRole,
                        readReceipts: nextVal,
                      });
                    }}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      profileReadReceipts ? "bg-sky-500" : "bg-slate-300"
                    }`}
                    title="Toggle Read Receipts"
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        profileReadReceipts ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-slate-100/80 rounded-lg p-2 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 font-medium">Receipt Indicator Mode:</span>
                  <div className="flex items-center gap-1 font-bold">
                    {profileReadReceipts ? (
                      <span className="text-sky-600 flex items-center gap-1 bg-sky-100 px-2 py-0.5 rounded border border-sky-200">
                        <CheckCheck className="w-3.5 h-3.5 stroke-[2.5]" /> Blue Double-Check (Read)
                      </span>
                    ) : (
                      <span className="text-slate-500 flex items-center gap-1 bg-slate-200/80 px-2 py-0.5 rounded">
                        <CheckCheck className="w-3.5 h-3.5" /> Gray Double-Check (Delivered)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Network & Protocol Settings */}
              <div className="pt-2.5 border-t border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Network & Data Protocol</span>
                
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block">Low Data Mode</span>
                    <span className="text-[9px] text-slate-400">Compress voice & media for slow networks</span>
                  </div>
                  <input
                    id="settings-low-data-toggle"
                    type="checkbox"
                    checked={lowDataMode}
                    onChange={(e) => setLowDataMode(e.target.checked)}
                    className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-950"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-600 block mb-1">Preferred Connection Relay</label>
                  <select
                    id="settings-network-protocol"
                    value={networkProtocol}
                    onChange={(e) => setNetworkProtocol(e.target.value)}
                    className="w-full bg-white text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none font-medium"
                  >
                    <option value="Adaptive Mesh (Wi-Fi/5G)">🌐 Adaptive Mesh (Wi-Fi / 5G / 4G)</option>
                    <option value="Wi-Fi Priority">📶 Wi-Fi Priority Mode</option>
                    <option value="Mobile Data Saver">📱 Mobile Data Saver Protocol</option>
                    <option value="Satellite Relay Route">🛰️ Satellite Relay (Global Low Latency)</option>
                  </select>
                </div>

                <div className="bg-emerald-50 border border-emerald-200/80 p-2 rounded-lg flex items-center gap-2 text-[10px] text-emerald-800 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>TLS 1.3 End-to-End Encryption Enabled • Zero SMS Dependency</span>
                </div>
              </div>

              {/* High contrast Accessibility toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600">High Contrast Mode</span>
                <input
                  id="settings-contrast-toggle"
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-950"
                />
              </div>

              <button
                id="submit-settings-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition mt-4 cursor-pointer"
              >
                Apply Changes
              </button>

              {/* AI & Database System Status Card */}
              <div className="mt-4 p-3.5 bg-slate-100 rounded-xl border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-600" /> Infrastructure Status
                  </span>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.2 rounded font-bold">
                    Connected
                  </span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">AI Model:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {aiStatus?.activeModel || "gemini-2.5-flash"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Provider:</span>
                    <span className="font-semibold text-slate-800 uppercase">
                      {aiStatus?.activeProvider || "gemini"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Database Engine:</span>
                    <span className="font-semibold text-slate-800">
                      Persistent Disk & Supabase SQL
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Row Level Security:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Enforced
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Isolation & Sign Out */}
              <div className="mt-3 p-3.5 bg-white rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> User Isolation
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">
                    ID: {me?.id || "user-me"}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Logged in as <strong className="text-slate-800">{me?.name}</strong> ({me?.email}). Your conversations and history are strictly isolated and private.
                </p>
                {onSignOut && (
                  <button
                    id="btn-settings-signout"
                    type="button"
                    onClick={onSignOut}
                    className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out / Switch Account</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        )}

        {/* Sync Contacts Drawer View */}
        {showContactsDrawer && (
          <div className="p-4 space-y-3 bg-slate-50 h-full animate-fade-in flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600" /> Global Directory
              </h3>
              <button
                id="close-contacts-drawer-btn"
                onClick={() => setShowContactsDrawer(false)}
                className="text-xs text-slate-400 hover:text-slate-700 font-semibold"
              >
                Close
              </button>
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed shrink-0">
              Connect over secure internet with registered users across 195+ countries. Zero cellular SMS required.
            </p>

            {/* Search Input for Global Directory */}
            <div className="relative shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                id="global-contact-search-input"
                type="text"
                placeholder="Search global users by name or phone..."
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                className="w-full bg-white text-xs border border-slate-200 rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-slate-400 transition"
              />
            </div>

            {/* Country Filter Chips */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none shrink-0 text-[10px] font-bold">
              {["All", "India", "United States", "United Kingdom", "Japan", "United Arab Emirates", "Singapore", "Canada"].map((c) => (
                <button
                  key={c}
                  type="button"
                  id={`country-filter-${c.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() => setSelectedCountry(c)}
                  className={`px-2 py-1 rounded-md shrink-0 transition ${
                    selectedCountry === c ? "bg-slate-900 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {c === "All" ? "🌍 All Countries" : c === "India" ? "🇮🇳 India" : c === "United States" ? "🇺🇸 USA" : c === "United Kingdom" ? "🇬🇧 UK" : c === "Japan" ? "🇯🇵 Japan" : c === "United Arab Emirates" ? "🇦🇪 UAE" : c === "Singapore" ? "🇸🇬 Singapore" : "🇨🇦 Canada"}
                </button>
              ))}
            </div>

            {/* Filtered Directory List */}
            <div className="space-y-2 overflow-y-auto flex-1 pr-0.5">
              {users
                .filter((u) => u.id !== "user-me")
                .filter((u) => {
                  if (selectedCountry !== "All" && u.country !== selectedCountry) return false;
                  if (!contactSearch.trim()) return true;
                  const q = contactSearch.toLowerCase().trim();
                  return u.name.toLowerCase().includes(q) || u.phone.includes(q) || u.country?.toLowerCase().includes(q) || u.bio?.toLowerCase().includes(q);
                })
                .map((u) => (
                  <div
                    key={u.id}
                    id={`contact-list-item-${u.id}`}
                    onClick={() => {
                      const exist = chats.find((c) => c.type === "one-to-one" && c.participants.includes(u.id));
                      if (exist) {
                        onSelectChat(exist.id);
                      } else {
                        onCreateGroup(`${u.name}`, [u.id]);
                      }
                      setShowContactsDrawer(false);
                    }}
                    className="flex items-center justify-between p-3 bg-white border border-slate-200/80 rounded-xl hover:border-slate-400 hover:bg-slate-50/80 cursor-pointer transition shadow-2xs group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-full ${u.avatarColor || "bg-slate-800"} flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-inner`}>
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-slate-800 truncate">{u.name}</h4>
                          <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold shrink-0">
                            {u.country === "India" ? "🇮🇳 IN" : u.country === "United States" ? "🇺🇸 US" : u.country === "United Kingdom" ? "🇬🇧 UK" : u.country === "Japan" ? "🇯🇵 JP" : u.country === "United Arab Emirates" ? "🇦🇪 AE" : u.country === "Singapore" ? "🇸🇬 SG" : "🌐 Global"}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono truncate">{u.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition">
                        Connect
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* New Group thread creator View */}
        {newGroupMode && (
          <div className="p-4 space-y-4 bg-slate-50 h-full animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Assemble Group</h3>
              <button
                id="close-new-group-btn"
                onClick={() => setNewGroupMode(false)}
                className="text-xs text-slate-400 hover:text-slate-700 font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Group Thread Subject</label>
                <input
                  id="new-group-subject-input"
                  type="text"
                  placeholder="e.g. Q3 Roadmap Review 🚀"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full bg-white text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-slate-400 transition shadow-inner"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Select Invitees</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {users.filter((u) => u.id !== "user-me" && u.id !== "user-gemini").map((u) => {
                    const isSelected = selectedGroupParticipants.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        id={`group-select-item-${u.id}`}
                        onClick={() => toggleGroupParticipant(u.id)}
                        className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition ${
                          isSelected ? "bg-slate-100 border-slate-300" : "bg-white border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full ${u.avatarColor} flex items-center justify-center text-white font-bold text-[10px]`}>
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="text-xs font-semibold text-slate-700">{u.name}</span>
                        </div>
                        {isSelected ? <CheckCircle2 className="w-4 h-4 text-slate-900 fill-slate-100" /> : <div className="w-4 h-4 rounded-full border border-slate-300" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                id="submit-new-group-btn"
                onClick={handleCreateGroupSubmit}
                disabled={!newGroupName.trim() || selectedGroupParticipants.length === 0}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition mt-4 shadow-sm"
              >
                Spawn New Group Workspace
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Middle Section: Clean icons and consistent vertical spacing */}
      <div className="px-3 py-2 border-t border-[#293047] bg-[#0C1020] grid grid-cols-4 gap-1 shrink-0">
        <button
          id="sidebar-nav-chats"
          onClick={() => {
            setActiveTab("chats");
            setNewGroupMode(false);
            setShowContactsDrawer(false);
          }}
          className={`py-1.5 px-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
            activeTab === "chats"
              ? "bg-[#171B2B] text-[#9B5CFF] border border-[#293047]"
              : "text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B]/50"
          }`}
          title="Chats & Conversations"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chats</span>
        </button>

        <button
          id="sidebar-nav-settings"
          onClick={() => {
            setActiveTab(activeTab === "settings" ? "chats" : "settings");
            setNewGroupMode(false);
            setShowContactsDrawer(false);
          }}
          className={`py-1.5 px-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
            activeTab === "settings"
              ? "bg-[#171B2B] text-[#9B5CFF] border border-[#293047]"
              : "text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B]/50"
          }`}
          title="User & System Settings"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>

        <button
          id="sidebar-nav-help"
          onClick={() => setShowHelpModal(true)}
          className="py-1.5 px-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-semibold text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B]/50 transition cursor-pointer"
          title="Help & Support"
        >
          <HelpCircle className="w-4 h-4 text-sky-400" />
          <span>Help</span>
        </button>

        <button
          id="sidebar-nav-calls"
          onClick={() => {
            setActiveTab(activeTab === "calls" ? "chats" : "calls");
            setNewGroupMode(false);
            setShowContactsDrawer(false);
          }}
          className={`py-1.5 px-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
            activeTab === "calls"
              ? "bg-[#171B2B] text-[#9B5CFF] border border-[#293047]"
              : "text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B]/50"
          }`}
          title="Audio & Video Calls"
        >
          <Phone className="w-4 h-4" />
          <span>Calls</span>
        </button>
      </div>

      {/* Bottom Section: Authenticated User Avatar, Name, Email, Logout */}
      <div className="p-3 border-t border-[#293047] bg-[#0C1020] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7629E8] to-[#9B5CFF] flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm ring-1 ring-[#9B5CFF]/40">
            {me?.name.slice(0, 2).toUpperCase() || "ME"}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[#F4F3FA] truncate leading-tight">
              {me?.name || "Active Line"}
            </h4>
            <p className="text-[10px] text-[#A4A8BB] truncate leading-tight">
              {me?.email || "user@ayqenix.ai"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onSignOut && (
            <button
              id="sidebar-logout-btn"
              onClick={onSignOut}
              className="p-1.5 rounded-lg text-[#A4A8BB] hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              title="Sign Out / Switch Account"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Help & Support Modal */}
      {showHelpModal && (
        <div
          id="help-modal-backdrop"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            id="help-modal-card"
            className="bg-[#171B2B] border border-[#293047] rounded-2xl p-6 max-w-md w-full shadow-2xl text-[#F4F3FA] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#293047] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#7629E8]/20 border border-[#7629E8]/40 flex items-center justify-center text-[#9B5CFF]">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm">Help &amp; Support</h3>
              </div>
              <button
                id="close-help-modal-btn"
                onClick={() => setShowHelpModal(false)}
                className="text-[#A4A8BB] hover:text-[#F4F3FA] p-1 rounded transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#A4A8BB]">
              <div>
                <h4 className="font-bold text-[#F4F3FA] mb-1">Keyboard Navigation</h4>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between bg-[#0D1426] p-2 rounded-lg border border-[#293047]">
                    <span>Send message</span>
                    <span className="text-[#9B5CFF] font-bold">Enter</span>
                  </div>
                  <div className="flex justify-between bg-[#0D1426] p-2 rounded-lg border border-[#293047]">
                    <span>New line in composer</span>
                    <span className="text-[#9B5CFF] font-bold">Shift + Enter</span>
                  </div>
                  <div className="flex justify-between bg-[#0D1426] p-2 rounded-lg border border-[#293047]">
                    <span>Quick Reply popup</span>
                    <span className="text-[#9B5CFF] font-bold">Zap icon / Button</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#F4F3FA] mb-1">AYQENIX Features</h4>
                <p className="leading-relaxed">
                  Persistent conversations, AI-generated quick reply recommendations, markdown code highlighting with one-tap copy, and full offline resilience.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#293047] flex justify-end">
              <button
                id="dismiss-help-modal-btn"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] text-white rounded-xl text-xs font-semibold hover:opacity-95 transition cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline Pending Queue Overlay Drawer */}
      {showPendingQueueOverlay && (
        <div
          id="offline-pending-queue-overlay"
          className="absolute inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col shadow-2xl overflow-hidden animate-in fade-in duration-200"
        >
          {/* Overlay Header */}
          <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Clock className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Offline Pending Queue</span>
                  <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full font-extrabold font-mono">
                    {pendingMessages.length}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400">Messages waiting for network restoration or manual retry</p>
              </div>
            </div>
            <button
              id="close-pending-queue-overlay-btn"
              onClick={() => setShowPendingQueueOverlay(false)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
              title="Close Pending Queue"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Network Status & Quick Actions Bar */}
          <div className="bg-slate-900/90 border-b border-slate-800/80 px-4 py-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Network:</span>
              <button
                id="overlay-network-toggle-btn"
                onClick={() => {
                  const nextMode = networkMode === "online" ? "poor" : networkMode === "poor" ? "offline" : "online";
                  onToggleNetworkMode?.(nextMode);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold transition border cursor-pointer ${
                  networkMode === "online"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                    : networkMode === "poor"
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                    : "bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30"
                }`}
                title="Click to toggle network simulation state"
              >
                {networkMode === "online" ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Online</span>
                  </>
                ) : networkMode === "poor" ? (
                  <>
                    <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span>Poor Network</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                    <span>Offline</span>
                  </>
                )}
              </button>
            </div>

            {pendingMessages.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  id="overlay-discard-all-queue-btn"
                  onClick={handleDiscardAll}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 font-bold text-xs rounded-lg transition flex items-center gap-1 border border-slate-700 hover:border-rose-800 cursor-pointer"
                  title="Discard all unsent pending messages"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Discard All</span>
                </button>
                <button
                  id="overlay-flush-all-queue-btn"
                  onClick={handleFlushAll}
                  disabled={isFlushingQueue}
                  className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                  title="Retry sending all pending messages now"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isFlushingQueue ? "animate-spin" : ""}`} />
                  <span>{isFlushingQueue ? "Syncing..." : "Retry All"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Messages List Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {pendingMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-slate-400">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Pending Queue is Empty</h3>
                  <p className="text-xs text-slate-400 max-w-xs mt-1 leading-relaxed">
                    All messages have been successfully dispatched. Any messages sent while offline will appear here until delivered.
                  </p>
                </div>
                {networkMode !== "offline" && (
                  <button
                    id="test-queue-offline-msg-btn"
                    onClick={() => {
                      onToggleNetworkMode?.("offline");
                    }}
                    className="mt-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
                  >
                    Switch to Offline Mode to Test
                  </button>
                )}
              </div>
            ) : (
              pendingMessages.map((msg) => (
                <div
                  key={msg.id}
                  id={`pending-msg-card-${msg.id}`}
                  className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col gap-2.5 shadow-sm relative group"
                >
                  {/* Header: Recipient & Status */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                          msg.avatarColor || "bg-emerald-600"
                        }`}
                      >
                        {(msg.recipientName || msg.chatName || "Chat").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-200 truncate block">
                          {msg.recipientName || msg.chatName}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 flex items-center gap-1 ${
                        networkMode === "offline" || msg.status === "offline"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                          : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      <Clock className="w-2.5 h-2.5 animate-spin" />
                      {msg.status === "offline" || networkMode === "offline" ? "Offline Queued" : "Pending Retry"}
                    </span>
                  </div>

                  {/* Content preview */}
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-xs text-slate-300 font-sans break-words">
                    {msg.type === "text" ? (
                      <p>{msg.text}</p>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-400 italic">
                        <span className="font-semibold text-emerald-400 capitalize">[{msg.type}]</span>
                        <span>{msg.fileName || msg.text || "Media Attachment"}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/60 text-xs">
                    <button
                      id={`jump-to-chat-btn-${msg.id}`}
                      onClick={() => {
                        onSelectChat(msg.chatId);
                        setShowPendingQueueOverlay(false);
                      }}
                      className="text-[11px] text-slate-400 hover:text-slate-200 transition font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Chat</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        id={`discard-pending-msg-btn-${msg.id}`}
                        onClick={() => handleDiscardMessage(msg.id)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-300 text-[11px] rounded-md transition font-semibold cursor-pointer border border-slate-700/80 hover:border-rose-800 flex items-center gap-1"
                        title="Discard and remove message from unsent traffic"
                      >
                        <Trash2 className="w-3 h-3 text-rose-400" />
                        <span>Discard</span>
                      </button>
                      <button
                        id={`retry-pending-msg-btn-${msg.id}`}
                        onClick={() => handleRetryMessage(msg.id)}
                        disabled={isRetryingMap[msg.id]}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded-md transition flex items-center gap-1 shadow-sm disabled:opacity-50 cursor-pointer"
                        title="Manually retry sending this message now"
                      >
                        {isRetryingMap[msg.id] ? (
                          <Clock className="w-3 h-3 animate-spin" />
                        ) : (
                          <RotateCw className="w-3 h-3" />
                        )}
                        <span>{isRetryingMap[msg.id] ? "Retrying..." : "Retry"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Info */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Local outbox persistence enabled</span>
            </span>
            <button
              id="queue-overlay-close-bottom-btn"
              onClick={() => setShowPendingQueueOverlay(false)}
              className="text-slate-300 hover:text-white font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
