import React, { useState, useEffect } from "react";
import { MessageSquare, Phone, Activity, Settings, Search, PlusCircle, UserPlus, Star, Shield, HelpCircle, Heart, CheckCircle2, ChevronRight, Eye, Palette, X, MessageCircle, Globe, Wifi, WifiOff, Clock, ShieldCheck, Zap, Sliders, Calendar } from "lucide-react";
import { Chat, User, Story, CallRecord } from "../types";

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
    <div id="sidebar-container" className={`w-full md:w-96 flex flex-col h-full bg-slate-50 border-r border-slate-200/80 ${highContrast ? "contrast-125" : ""}`}>
      
      {/* Top Banner with User Profile & Dashboard shortcut */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-slate-100">
            {me?.name.slice(0, 2).toUpperCase() || "ME"}
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-snug">{me?.name || "Active Line"}</h1>
            <span className="text-[10px] text-emerald-500 font-semibold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Corporate Online
            </span>
          </div>
        </div>

        <div className="flex gap-1.5">
          <button
            id="open-design-system-btn"
            onClick={onOpenDesignSystem}
            title="Interactive Design System"
            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition flex items-center gap-1 text-xs font-semibold"
          >
            <Palette className="w-3.5 h-3.5" /> Figma Playbook
          </button>
          <button
            id="admin-dashboard-shortcut"
            onClick={onOpenAdmin}
            title="System Dashboard Monitor"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1 text-xs font-semibold"
          >
            <Activity className="w-3.5 h-3.5 text-slate-900" /> Control
          </button>
        </div>
      </div>

      {/* Global Internet Communication Banner */}
      <div className="bg-slate-900 text-white px-3.5 py-2 flex items-center justify-between text-[11px] font-medium shadow-inner">
        <div className="flex items-center gap-2 min-w-0">
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-spin-slow" />
          <span className="font-bold text-slate-100 truncate">AYQENIX Mesh</span>
          {pendingQueuedCount > 0 && (
            <button
              id="sidebar-sync-queue-top-btn"
              onClick={onFlushQueue}
              className="text-[9px] bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold px-2 py-0.5 rounded flex items-center gap-1 transition shadow-2xs cursor-pointer"
              title="Click to sync queued messages"
            >
              <Clock className="w-2.5 h-2.5 animate-spin" /> Sync Queue ({pendingQueuedCount})
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
          <button
            id="network-mode-toggle-btn"
            onClick={() => {
              const nextMode = networkMode === "online" ? "poor" : networkMode === "poor" ? "offline" : "online";
              onToggleNetworkMode?.(nextMode);
            }}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full font-mono font-bold transition border cursor-pointer ${
              networkMode === "online"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30"
                : networkMode === "poor"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30"
                : "bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30"
            }`}
            title="Click to simulate Poor or Offline Network conditions for testing message queueing"
          >
            {networkMode === "online" ? (
              <>
                <Wifi className="w-3 h-3 text-emerald-400" />
                <span>Online</span>
              </>
            ) : networkMode === "poor" ? (
              <>
                <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
                <span>Poor (Queued)</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-rose-400" />
                <span>Offline</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-4 border-b border-slate-200 text-slate-400 text-center text-xs font-semibold bg-white">
        {[
          { id: "chats", icon: MessageSquare, label: "Chats" },
          { id: "status", icon: PlusCircle, label: "Statuses" },
          { id: "calls", icon: Phone, label: "Calls" },
          { id: "settings", icon: Settings, label: "Settings" },
        ].map((tab) => (
          <button
            key={tab.id}
            id={`sidebar-tab-${tab.id}`}
            onClick={() => {
              setActiveTab(tab.id as any);
              setNewGroupMode(false);
              setShowContactsDrawer(false);
            }}
            className={`py-3 flex flex-col items-center justify-center gap-1 border-b-2 transition ${
              activeTab === tab.id
                ? "border-slate-900 text-slate-900"
                : "border-transparent hover:text-slate-700"
            }`}
          >
            <tab.icon className="w-4.5 h-4.5" />
            <span className="text-[10px] uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Primary tab workspace */}
      <div className="flex-1 overflow-y-auto min-h-0">
        
        {/* Tab 1: Chats Thread Workspace */}
        {activeTab === "chats" && !newGroupMode && !showContactsDrawer ? (
          <div className="flex flex-col h-full">
            {/* Search inputs */}
            <div className="p-3 border-b border-slate-200 bg-white space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="chat-search-input"
                  type="text"
                  placeholder="Search conversations & messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg pl-9 pr-8 py-2.5 focus:outline-none focus:border-slate-400 transition"
                />
                {searchQuery && (
                  <button
                    id="clear-chat-search-btn"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-200/50 transition cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Action filters */}
              <div className="flex gap-1.5 items-center justify-between">
                <div className="flex gap-1">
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
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider transition ${
                        filterMode === btn.id
                          ? "bg-slate-900 text-white"
                          : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1">
                  <button
                    id="new-group-btn"
                    onClick={() => setNewGroupMode(true)}
                    title="Create Group Thread"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                  </button>
                  <button
                    id="new-chat-btn"
                    onClick={() => setShowContactsDrawer(true)}
                    title="Direct Message Line"
                    className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition"
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chats & Messages List rendering */}
            <div className="overflow-y-auto flex-1 scrollbar-thin">
              {searchQuery.trim() ? (
                <div className="space-y-4 py-2">
                  {/* Category 1: Matching Conversations */}
                  <div>
                    <div className="px-3 py-1 bg-slate-100/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                      <span>Conversations</span>
                      <span className="bg-slate-200 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold">{filteredChats.length}</span>
                    </div>

                    {filteredChats.length === 0 ? (
                      <p className="text-xs text-slate-400 italic px-4 py-3">No matching conversations found.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {filteredChats.map((chat) => {
                          const unread = chat.unreadCount["user-me"] || 0;
                          const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;
                          const isTyping = chat.typingUsers.length > 0;

                          return (
                            <div
                              key={chat.id}
                              id={`search-chat-item-${chat.id}`}
                              onClick={() => onSelectChat(chat.id)}
                              className={`flex items-center gap-3 p-3.5 cursor-pointer transition border-l-4 ${
                                activeChatId === chat.id ? "bg-white border-slate-900" : "hover:bg-white/55 border-transparent"
                              }`}
                            >
                              <div className="relative flex-shrink-0">
                                {chat.type === "group" ? (
                                  <div className={`w-10 h-10 rounded-xl ${chat.avatarColor || "bg-slate-800"} flex items-center justify-center text-white font-bold text-xs shadow-inner`}>
                                    {chat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                ) : (
                                  <div className={`w-10 h-10 rounded-full ${otherUser?.avatarColor || "bg-slate-800"} flex items-center justify-center text-white font-bold text-xs shadow-inner`}>
                                    {chat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline mb-0.5">
                                  <h4 className="text-xs font-bold text-slate-800 truncate flex items-center gap-1">
                                    {chat.name}
                                    {otherUser?.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-400 truncate flex items-center gap-1.5">
                                  {chat.lastMessage?.status === "pending" || chat.lastMessage?.status === "queued" ? (
                                    <span className="text-[9px] bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 rounded-md font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 shadow-2xs">
                                      <Clock className="w-2.5 h-2.5 text-amber-600 animate-pulse" /> Pending
                                    </span>
                                  ) : chat.lastMessage?.status === "offline" ? (
                                    <span className="text-[9px] bg-rose-100 text-rose-900 border border-rose-300 px-1.5 py-0.2 rounded-md font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 shadow-2xs">
                                      <WifiOff className="w-2.5 h-2.5 text-rose-600" /> Offline
                                    </span>
                                  ) : null}
                                  <span className="truncate">{chat.lastMessage?.text || "Start secure chat lines..."}</span>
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
                    <div className="px-3 py-1 bg-slate-100/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                      <span>Messages</span>
                      <span className="bg-slate-200 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold">{searchResultsMessages.length}</span>
                    </div>

                    {isSearchingMessages ? (
                      <p className="text-xs text-slate-400 italic px-4 py-3">Searching message text...</p>
                    ) : searchResultsMessages.length === 0 ? (
                      <p className="text-xs text-slate-400 italic px-4 py-3">No matching messages found.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {searchResultsMessages.map((msg) => (
                          <div
                            key={msg.id}
                            id={`search-msg-item-${msg.id}`}
                            onClick={() => onSelectChat(msg.chatId)}
                            className="p-3 hover:bg-slate-100/70 cursor-pointer transition border-l-4 border-transparent hover:border-indigo-500 flex items-start gap-2.5"
                          >
                            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                              <MessageCircle className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-baseline mb-0.5">
                                <span className="text-xs font-bold text-slate-800 truncate">
                                  {msg.chatName}
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold shrink-0 ml-1">
                                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 font-medium line-clamp-2 leading-relaxed">
                                <span className="text-slate-800 font-bold">{msg.senderName}: </span>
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
                  <p className="text-xs text-neutral-400 italic">No matching conversations found.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredChats.map((chat) => {
                    const unread = chat.unreadCount["user-me"] || 0;
                    const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;
                    const isTyping = chat.typingUsers.length > 0;
                    const draftText = localStorage.getItem(`aether_chat_draft_${chat.id}`);

                    return (
                      <div
                        key={chat.id}
                        id={`chat-item-${chat.id}`}
                        onClick={() => onSelectChat(chat.id)}
                        className={`flex items-center gap-3 p-3.5 cursor-pointer transition border-l-4 ${
                          activeChatId === chat.id ? "bg-white border-slate-900" : "hover:bg-white/55 border-transparent"
                        }`}
                      >
                        {/* Avatar design */}
                        <div className="relative flex-shrink-0">
                          {chat.type === "group" ? (
                            <div className={`w-11 h-11 rounded-xl ${chat.avatarColor || "bg-slate-800"} flex items-center justify-center text-white font-bold text-sm shadow-inner`}>
                              {chat.name.slice(0, 2).toUpperCase()}
                            </div>
                          ) : (
                            <div className={`w-11 h-11 rounded-full ${otherUser?.avatarColor || "bg-slate-800"} flex items-center justify-center text-white font-bold text-sm shadow-inner`}>
                              {chat.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          {otherUser?.status === "online" ? (
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                          ) : null}
                        </div>

                        {/* Info details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h4 className="text-xs font-bold text-slate-800 truncate flex items-center gap-1">
                              {chat.name}
                              {otherUser?.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                            </h4>
                            <span className="text-[10px] text-slate-400 font-semibold">
                              {chat.lastMessage
                                ? new Date(chat.lastMessage.timestamp).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : ""}
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            {isTyping ? (
                              <span className="text-emerald-500 font-bold text-[11px] animate-pulse">typing...</span>
                            ) : draftText ? (
                              <p className="text-xs text-amber-600 font-medium truncate max-w-[200px] flex items-center gap-1">
                                <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider shrink-0">Draft</span>
                                <span className="text-slate-600 truncate">{draftText}</span>
                              </p>
                            ) : (
                              <p className="text-xs text-slate-400 truncate max-w-[200px] flex items-center gap-1.5">
                                {chat.lastMessage?.status === "pending" || chat.lastMessage?.status === "queued" ? (
                                  <span className="text-[9px] bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 rounded-md font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 shadow-2xs">
                                    <Clock className="w-2.5 h-2.5 text-amber-600 animate-pulse" /> Pending
                                  </span>
                                ) : chat.lastMessage?.status === "offline" ? (
                                  <span className="text-[9px] bg-rose-100 text-rose-900 border border-rose-300 px-1.5 py-0.2 rounded-md font-bold uppercase tracking-wider shrink-0 flex items-center gap-1 shadow-2xs">
                                    <WifiOff className="w-2.5 h-2.5 text-rose-600" /> Offline
                                  </span>
                                ) : null}
                                <span className="truncate">{chat.lastMessage?.text || "Start secure chat lines..."}</span>
                              </p>
                            )}
                            
                            {unread > 0 ? (
                              <span className="bg-emerald-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
                                {unread}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
              {stories.map((story) => (
                <div
                  key={story.id}
                  id={`story-item-${story.id}`}
                  onClick={onOpenStoryViewer}
                  className="flex items-center gap-3 p-2 hover:bg-neutral-50 rounded-xl cursor-pointer transition border border-transparent hover:border-neutral-100"
                >
                  <div className="relative p-[2px] rounded-full ring-2 ring-emerald-400">
                    <div className={`w-10 h-10 rounded-full ${story.avatarColor} flex items-center justify-center text-white text-xs font-bold shadow-inner`}>
                      {story.name.slice(0, 2).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-neutral-800">{story.name}</h4>
                    <span className="text-[10px] text-neutral-400">
                      {new Date(story.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              ))}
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

              {/* Wallpaper customize */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Theme Wallpaper</label>
                <div className="grid grid-cols-4 gap-2">
                  {["bg-slate-100", "bg-emerald-50/50", "bg-rose-50/50", "bg-amber-50/50"].map((bg) => (
                    <button
                      type="button"
                      key={bg}
                      id={`wallpaper-selector-${bg.replace(/\//g, "-")}`}
                      onClick={() => setWallpaper(bg)}
                      className={`h-8 rounded border-2 ${bg} ${wallpaper === bg ? "border-slate-900" : "border-slate-200"}`}
                    />
                  ))}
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
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-200">
                <div>
                  <span className="text-[11px] font-semibold text-slate-700 block">Global Read Receipts</span>
                  <span className="text-[9px] text-slate-400">Controls whether 'read' status checkmarks are sent to contacts</span>
                </div>
                <input
                  id="settings-read-receipts-toggle"
                  type="checkbox"
                  checked={profileReadReceipts}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    setProfileReadReceipts(nextVal);
                    // Persist via backend API call immediately when toggled
                    onProfileUpdated({
                      name: profileName,
                      bio: profileBio,
                      language: profileLang,
                      timezone: profileTZ,
                      role: profileRole,
                      readReceipts: nextVal,
                    });
                  }}
                  className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-950 cursor-pointer"
                />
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
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition mt-4"
              >
                Apply Changes
              </button>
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
    </div>
  );
}
