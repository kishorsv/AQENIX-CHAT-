import React, { useState } from "react";
import { MessageSquare, Phone, Activity, Settings, Search, PlusCircle, UserPlus, Star, Shield, HelpCircle, Heart, CheckCircle2, ChevronRight, Eye, Palette } from "lucide-react";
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
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<"chats" | "status" | "calls" | "settings">("chats");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "groups" | "unread" | "favorites">("all");
  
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
  const [wallpaper, setWallpaper] = useState("bg-slate-100");
  const [highContrast, setHighContrast] = useState(false);

  React.useEffect(() => {
    if (me) {
      setProfileName(me.name || "");
      setProfileBio(me.bio || "");
      setProfileLang(me.language || "English");
      setProfileTZ(me.timezone || "GMT-7");
      setProfileRole(me.role || "user");
    }
  }, [me]);

  // Filtered Chats list
  const filteredChats = chats.filter((chat) => {
    const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (filterMode === "groups") return chat.type === "group";
    if (filterMode === "unread") {
      const count = chat.unreadCount["user-me"] || 0;
      return count > 0;
    }
    if (filterMode === "favorites") {
      // Find the other participant and check if favorite
      if (chat.type === "one-to-one") {
        const otherId = chat.participants.find((p) => p !== "user-me");
        const otherUser = users.find((u) => u.id === otherId);
        return otherUser?.isFavorite;
      }
      return false;
    }
    return true;
  });

  const getOtherUser = (chat: Chat) => {
    const otherId = chat.participants.find((p) => p !== "user-me");
    return users.find((u) => u.id === otherId);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onProfileUpdated({
      name: profileName,
      bio: profileBio,
      language: profileLang,
      timezone: profileTZ,
      role: profileRole,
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

      {/* Tabs Menu Selection */}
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
                  placeholder="Search secure chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-slate-400 transition"
                />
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

            {/* Chats List rendering */}
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1 scrollbar-thin">
              {filteredChats.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <p className="text-xs text-neutral-400 italic">No matching conversations found.</p>
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const unread = chat.unreadCount["user-me"] || 0;
                  const otherUser = chat.type === "one-to-one" ? getOtherUser(chat) : null;
                  const isTyping = chat.typingUsers.length > 0;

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
                          ) : (
                            <p className="text-xs text-slate-400 truncate max-w-[200px]">
                              {chat.lastMessage?.text || "Start secure chat lines..."}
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
                })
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 border-b border-neutral-100 pb-2">Recent Logs</h3>
            <div className="divide-y divide-neutral-100 overflow-y-auto max-h-[360px] scrollbar-thin">
              {calls.map((call) => {
                const partner = users.find((u) => u.id === (call.callerId === "user-me" ? call.receiverId : call.callerId)) || users[0];
                const isMissed = call.status === "missed";
                return (
                  <div key={call.id} className="flex items-center justify-between py-3 px-1 hover:bg-neutral-50/50 transition rounded-lg px-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${partner?.avatarColor} flex items-center justify-center text-white font-bold text-xs`}>
                        {partner?.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-neutral-800">{partner?.name}</h4>
                        <span className={`text-[10px] flex items-center gap-1 ${isMissed ? "text-red-500 font-semibold" : "text-neutral-400"}`}>
                          {call.type === "video" ? "Video call" : "Voice call"} • {isMissed ? "Missed" : `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s`}
                        </span>
                      </div>
                    </div>
                    <button
                      id={`redial-btn-${call.id}`}
                      onClick={() => onOpenCallScreen(partner.id, call.type)}
                      className="p-1.5 hover:bg-emerald-50 rounded text-emerald-500 transition"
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
          <div className="p-4 space-y-4 bg-slate-50 h-full animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Sync Enterprise Directory</h3>
              <button
                id="close-contacts-drawer-btn"
                onClick={() => setShowContactsDrawer(false)}
                className="text-xs text-slate-400 hover:text-slate-700 font-semibold"
              >
                Cancel
              </button>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed">Adding a contact starts a secure, end-to-end encrypted session with the specified recipient line.</p>

            <div className="space-y-2">
              {users.filter((u) => u.id !== "user-me").map((u) => (
                <div
                  key={u.id}
                  id={`contact-list-item-${u.id}`}
                  onClick={() => {
                    // Create chat trigger
                    const exist = chats.find((c) => c.type === "one-to-one" && c.participants.includes(u.id));
                    if (exist) {
                      onSelectChat(exist.id);
                    } else {
                      onCreateGroup(`${u.name}`, [u.id]);
                    }
                    setShowContactsDrawer(false);
                  }}
                  className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 cursor-pointer transition shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${u.avatarColor} flex items-center justify-center text-white font-bold text-xs`}>
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{u.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{u.phone}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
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
