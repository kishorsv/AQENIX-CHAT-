import React, { useState, useEffect } from "react";
import { X, Send, Eye, Heart, Plus, Sparkles, MessageCircle, Smile, Search, Timer, Clock, Shield, ShieldCheck, CheckCircle2, Lock, Globe, UserX, UserCheck, ChevronDown, Check, Users, Pause, Play, Pin, Star } from "lucide-react";
import { Story, User } from "../types";

export const PREDEFINED_EMOJIS = ["❤️", "🔥", "😂", "😮", "👏", "🎉", "👍", "💯"];
export const REACTION_TRAY_EMOJIS = [
  "❤️", "🔥", "😂", "😮", "👏", "🎉", "👍", "💯",
  "🚀", "😍", "⚡", "🥳", "💡", "🙏", "😴", "🤩",
  "💬", "💖", "💥", "🎯", "✨", "🍿", "🏆", "🌟"
];

interface StatusViewerProps {
  stories: Story[];
  users: User[];
  currentUserId: string;
  onClose: () => void;
  onStoryCreated: (newStory: any) => void;
  onStoryReacted?: (storyId: string, emoji: string) => void;
}

interface FloatingParticle {
  id: number;
  emoji: string;
  leftPercent: number;
}

export default function StatusViewer({
  stories,
  users,
  currentUserId,
  onClose,
  onStoryCreated,
  onStoryReacted,
}: StatusViewerProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [newText, setNewText] = useState("");
  const [newGradient, setNewGradient] = useState("from-emerald-400 to-teal-600");
  const [isInteracting, setIsInteracting] = useState(false);
  const [showReactionDetails, setShowReactionDetails] = useState(false);
  const [showReactionTray, setShowReactionTray] = useState(false);

  // Privacy settings state
  const [privacyOption, setPrivacyOption] = useState<"all" | "except" | "only">("all");
  const [selectedExcluded, setSelectedExcluded] = useState<string[]>([]);
  const [selectedAllowed, setSelectedAllowed] = useState<string[]>([]);
  const [showPrivacyContactPicker, setShowPrivacyContactPicker] = useState(false);
  const [showPrivacyInfoModal, setShowPrivacyInfoModal] = useState(false);
  const [showGlobalPrivacySettings, setShowGlobalPrivacySettings] = useState(false);
  const [privacyContactSearch, setPrivacyContactSearch] = useState("");
  const [privacySavedNotice, setPrivacySavedNotice] = useState<string | null>(null);

  // Pinned stories state initialized from localStorage
  const [pinnedStoryIds, setPinnedStoryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("whatsapp_pinned_stories");
      return saved ? JSON.parse(saved) : ["story-1"];
    } catch {
      return ["story-1"];
    }
  });

  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);

  const togglePinStory = (storyId: string) => {
    setPinnedStoryIds((prev) => {
      const isPinned = prev.includes(storyId);
      const next = isPinned ? prev.filter((id) => id !== storyId) : [...prev, storyId];
      try {
        localStorage.setItem("whatsapp_pinned_stories", JSON.stringify(next));
      } catch (err) {
        console.error("Failed to save pinned stories:", err);
      }
      return next;
    });
  };

  // Search filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Local state copy of story reactions for instant feedback before server sync
  const [localReactions, setLocalReactions] = useState<{ [storyId: string]: { userId: string; emoji: string }[] }>({});

  // Floating particles effect
  const [floatingParticles, setFloatingParticles] = useState<FloatingParticle[]>([]);

  const getUserName = (userId: string) => {
    if (userId === currentUserId || userId === "user-me") return "You";
    return users.find((u) => u.id === userId)?.name || "Participant";
  };

  // Filter stories by contact name or status text
  const rawFilteredStories = stories.filter((story) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const userName = getUserName(story.userId);
    const authorNameMatch = (story.name && story.name.toLowerCase().includes(q)) || userName.toLowerCase().includes(q);
    const statusTextMatch = story.textContent ? story.textContent.toLowerCase().includes(q) : false;
    return authorNameMatch || statusTextMatch;
  });

  // Pinned favorite status stories sorted to the top of the viewer list for quick access
  const filteredStories = [...rawFilteredStories].sort((a, b) => {
    const aPinned = pinnedStoryIds.includes(a.id);
    const bPinned = pinnedStoryIds.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return 0;
  });

  const activeStoryIndexSafe = Math.min(activeStoryIndex, Math.max(0, filteredStories.length - 1));
  const activeStory = filteredStories[activeStoryIndexSafe];

  const TOTAL_STORY_DURATION = 5.0; // 5 seconds duration
  const remainingSeconds = Math.max(0, ((100 - progress) / 100) * TOTAL_STORY_DURATION).toFixed(1);
  const remainingPercent = Math.max(0, 100 - progress);

  const handleNext = () => {
    if (activeStoryIndex < filteredStories.length - 1) {
      setActiveStoryIndex((prev) => prev + 1);
      setProgress(0);
      setShowReactionDetails(false);
      setShowReactionTray(false);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex((prev) => prev - 1);
      setProgress(0);
      setShowReactionDetails(false);
      setShowReactionTray(false);
    }
  };

  // Progress timer effect (pauses while interacting, searching, typing, viewing reaction tray/details, or configuring privacy settings)
  useEffect(() => {
    if (isCreating || !activeStory || isInteracting || showReactionDetails || showReactionTray || showGlobalPrivacySettings || showPrivacyInfoModal || isSearchFocused || searchQuery.trim().length > 0) return;
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + 2; // ~5 seconds total
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryIndex, isCreating, isInteracting, showReactionDetails, showReactionTray, showGlobalPrivacySettings, showPrivacyInfoModal, isSearchFocused, searchQuery, filteredStories.length]);

  const gradients = [
    "from-emerald-400 to-teal-600",
    "from-indigo-500 to-purple-600",
    "from-pink-500 to-rose-500",
    "from-amber-400 to-orange-500",
    "from-blue-600 to-indigo-700",
    "from-slate-700 to-slate-900",
  ];

  const handleCreateStory = () => {
    if (!newText.trim()) return;
    onStoryCreated({
      textContent: newText,
      backgroundGradient: newGradient,
      mediaType: "text",
      privacy: privacyOption,
      privacyExcludedContacts: privacyOption === "except" ? selectedExcluded : [],
      privacyAllowedContacts: privacyOption === "only" ? selectedAllowed : [],
    });
    setNewText("");
    setPrivacyOption("all");
    setSelectedExcluded([]);
    setSelectedAllowed([]);
    setShowPrivacyContactPicker(false);
    setIsCreating(false);
  };

  const getActiveReactions = () => {
    if (!activeStory) return [];
    if (localReactions[activeStory.id] !== undefined) {
      return localReactions[activeStory.id];
    }
    return activeStory.reactions || [];
  };

  const handleToggleEmojiReaction = (emoji: string) => {
    if (!activeStory) return;

    const currentReactions = getActiveReactions();
    const existingIndex = currentReactions.findIndex(
      (r) => r.userId === currentUserId && r.emoji === emoji
    );

    let updated: { userId: string; emoji: string }[];
    if (existingIndex >= 0) {
      updated = currentReactions.filter((_, idx) => idx !== existingIndex);
    } else {
      updated = [...currentReactions, { userId: currentUserId, emoji }];
    }

    setLocalReactions((prev) => ({
      ...prev,
      [activeStory.id]: updated,
    }));

    // Trigger floating particle burst
    const newParticles: FloatingParticle[] = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      emoji,
      leftPercent: 15 + Math.random() * 70,
    }));

    setFloatingParticles((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setFloatingParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 1400);

    // Call external handler if provided
    if (onStoryReacted) {
      onStoryReacted(activeStory.id, emoji);
    }
  };

  const activeReactions = getActiveReactions();

  return (
    <div id="status-viewer-overlay" className="fixed inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm select-none">
      <style>{`
        @keyframes floatUpEmoji {
          0% {
            transform: translateY(0) scale(0.6);
            opacity: 1;
          }
          60% {
            transform: translateY(-110px) scale(1.4);
            opacity: 0.9;
          }
          100% {
            transform: translateY(-200px) scale(1);
            opacity: 0;
          }
        }
        .animate-float-emoji {
          animation: floatUpEmoji 1.4s ease-out forwards;
        }
      `}</style>

      <div className="relative w-full max-w-md bg-slate-900 h-[80vh] md:h-[620px] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between border border-slate-800">
        
        {/* Floating Emoji Particle Container */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {floatingParticles.map((p) => (
            <div
              key={p.id}
              className="absolute bottom-20 text-3xl animate-float-emoji pointer-events-none drop-shadow-lg"
              style={{ left: `${p.leftPercent}%` }}
            >
              {p.emoji}
            </div>
          ))}
        </div>

        {/* Story creation view */}
        {isCreating ? (
          <div className="absolute inset-0 z-20 bg-slate-900 flex flex-col justify-between p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-extrabold text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" /> Share a Status
              </h3>
              <button
                id="close-creation-btn"
                onClick={() => setIsCreating(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Template Card preview */}
            <div className={`w-full h-44 rounded-xl bg-gradient-to-tr ${newGradient} flex items-center justify-center p-5 text-center shadow-lg transition-all duration-300 relative`}>
              <textarea
                id="status-text-area"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="What is on your mind? Type status update..."
                className="w-full bg-transparent text-white font-extrabold text-lg text-center placeholder-white/60 focus:outline-none border-none resize-none overflow-hidden"
                maxLength={140}
              />
              <span className="absolute bottom-2 right-3 text-[10px] text-white/70 font-mono font-bold">
                {140 - newText.length}
              </span>
            </div>

            {/* Color templates & Privacy Settings toggle */}
            <div className="space-y-3 mt-3">
              <div>
                <p className="text-slate-400 text-[10px] font-extrabold tracking-wider mb-1.5">GRADIENT PRESET</p>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {gradients.map((grad) => (
                    <button
                      key={grad}
                      id={`gradient-selector-${grad.replace(/ /g, "-")}`}
                      onClick={() => setNewGradient(grad)}
                      className={`w-7 h-7 rounded-full bg-gradient-to-tr ${grad} border-2 ${newGradient === grad ? "border-white scale-110" : "border-transparent"} flex-shrink-0 transition cursor-pointer`}
                    />
                  ))}
                </div>
              </div>

              {/* Privacy Settings Toggle Box */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-white text-xs font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Status Privacy</span>
                  </label>
                  <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {privacyOption === "all"
                      ? "All Contacts"
                      : privacyOption === "except"
                      ? `Except (${selectedExcluded.length})`
                      : `Only Share (${selectedAllowed.length})`}
                  </span>
                </div>

                {/* Privacy option tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
                  <button
                    id="privacy-opt-all"
                    type="button"
                    onClick={() => {
                      setPrivacyOption("all");
                      setShowPrivacyContactPicker(false);
                    }}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      privacyOption === "all"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <Globe className="w-3 h-3" />
                    <span className="truncate">All</span>
                  </button>

                  <button
                    id="privacy-opt-except"
                    type="button"
                    onClick={() => {
                      setPrivacyOption("except");
                      setShowPrivacyContactPicker(true);
                    }}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      privacyOption === "except"
                        ? "bg-amber-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <UserX className="w-3 h-3" />
                    <span className="truncate">Except...</span>
                  </button>

                  <button
                    id="privacy-opt-only"
                    type="button"
                    onClick={() => {
                      setPrivacyOption("only");
                      setShowPrivacyContactPicker(true);
                    }}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      privacyOption === "only"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <UserCheck className="w-3 h-3" />
                    <span className="truncate">Only...</span>
                  </button>
                </div>

                {/* Contact picker list when except or only is active */}
                {privacyOption !== "all" && (
                  <div className="space-y-2 pt-1 border-t border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold">
                      <span>
                        {privacyOption === "except"
                          ? "Select contacts to hide status from:"
                          : "Select contacts who can view status:"}
                      </span>
                      <button
                        id="toggle-privacy-picker-btn"
                        type="button"
                        onClick={() => setShowPrivacyContactPicker(!showPrivacyContactPicker)}
                        className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {showPrivacyContactPicker ? "Hide List" : "Edit List"}
                        <ChevronDown className={`w-3 h-3 transition-transform ${showPrivacyContactPicker ? "rotate-180" : ""}`} />
                      </button>
                    </div>

                    {showPrivacyContactPicker && (
                      <div className="max-h-32 overflow-y-auto space-y-1 pr-1 bg-slate-900/90 rounded-lg p-2 border border-slate-800">
                        {users.filter((u) => u.id !== currentUserId && u.id !== "user-me").length === 0 ? (
                          <p className="text-[11px] text-slate-500 italic p-1">No other contacts found.</p>
                        ) : (
                          users
                            .filter((u) => u.id !== currentUserId && u.id !== "user-me")
                            .map((contact) => {
                              const isSelected =
                                privacyOption === "except"
                                  ? selectedExcluded.includes(contact.id)
                                  : selectedAllowed.includes(contact.id);

                              const handleToggleContact = () => {
                                if (privacyOption === "except") {
                                  setSelectedExcluded((prev) =>
                                    prev.includes(contact.id) ? prev.filter((id) => id !== contact.id) : [...prev, contact.id]
                                  );
                                } else {
                                  setSelectedAllowed((prev) =>
                                    prev.includes(contact.id) ? prev.filter((id) => id !== contact.id) : [...prev, contact.id]
                                  );
                                }
                              };

                              return (
                                <div
                                  key={contact.id}
                                  onClick={handleToggleContact}
                                  className="flex items-center justify-between p-1.5 rounded-md bg-slate-950/60 hover:bg-slate-800/80 transition cursor-pointer text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${contact.avatarColor}`}>
                                      {contact.name.slice(0, 2).toUpperCase()}
                                    </div>
                                    <span className="text-slate-200 font-medium text-[11px]">{contact.name}</span>
                                  </div>
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${isSelected ? (privacyOption === "except" ? "bg-amber-500 border-amber-500" : "bg-indigo-500 border-indigo-500") : "border-slate-600 bg-slate-800"}`}>
                                    {isSelected && <Check className="w-3 h-3 text-slate-950 font-bold" />}
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                id="submit-story-btn"
                onClick={handleCreateStory}
                disabled={!newText.trim()}
                className="w-full py-2.5 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white text-slate-950 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" /> Share Status Update
              </button>
            </div>
          </div>
        ) : null}

        {/* Regular Story Playback */}
        {activeStory ? (
          <div className="relative w-full h-full flex flex-col justify-between">
            {/* Header progress tracking bars and remaining duration */}
            <div className="absolute top-2.5 left-3 right-3 z-20 space-y-1">
              <div className="flex gap-1">
                {filteredStories.map((s, idx) => {
                  const isStoryPinned = pinnedStoryIds.includes(s.id);
                  return (
                    <div key={s.id} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden relative">
                      <div
                        className={`h-full transition-all duration-100 ease-linear ${
                          idx === activeStoryIndexSafe
                            ? isStoryPinned
                              ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                              : "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                            : isStoryPinned
                            ? "bg-amber-300/80"
                            : "bg-white"
                        }`}
                        style={{
                          width:
                            idx < activeStoryIndexSafe
                              ? "100%"
                              : idx === activeStoryIndexSafe
                              ? `${progress}%`
                              : "0%",
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Remaining Duration Indicator Bar & Timer Badge */}
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-white/90 px-0.5">
                <div className="flex items-center gap-1 bg-black/60 border border-white/10 px-2 py-0.5 rounded-full backdrop-blur-md">
                  <Timer className="w-3 h-3 text-emerald-400 animate-pulse shrink-0" />
                  {isInteracting || showReactionDetails || isSearchFocused || searchQuery.trim().length > 0 ? (
                    <span className="text-amber-300 font-semibold">Paused</span>
                  ) : (
                    <span><span className="text-emerald-400 font-extrabold">{remainingSeconds}s</span> remaining</span>
                  )}
                </div>

                {/* Remaining Duration Visual Bar */}
                <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 px-2 py-0.5 rounded-full backdrop-blur-md">
                  <span className="text-[9px] text-slate-300 font-sans font-semibold">Remaining</span>
                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden p-0.5 flex items-center border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-100 ease-linear shadow-sm"
                      style={{ width: `${remainingPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Content Body area */}
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              {/* Story Top Header Metadata */}
              <div className="flex items-center justify-between mt-8 z-10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {activeStory && (
                    <>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-inner shrink-0 ${activeStory.avatarColor}`}>
                        {activeStory.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-white text-xs font-bold truncate flex items-center gap-1.5">
                          <span>{activeStory.name}</span>
                          {searchQuery && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono shrink-0">
                              {activeStoryIndexSafe + 1}/{filteredStories.length}
                            </span>
                          )}
                        </h4>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-white/60 text-[10px] font-semibold block">
                            {new Date(activeStory.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          <button
                            id={`story-privacy-badge-${activeStory.id}`}
                            onClick={() => setShowPrivacyInfoModal(!showPrivacyInfoModal)}
                            className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded border transition cursor-pointer ${
                              activeStory.privacy === "except"
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30"
                                : activeStory.privacy === "only"
                                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30"
                                : "bg-white/10 text-emerald-300 border-white/20 hover:bg-white/20"
                            }`}
                            title="Click to view story privacy settings"
                          >
                            {activeStory.privacy === "except" ? (
                              <>
                                <UserX className="w-2.5 h-2.5" />
                                <span>Except ({activeStory.privacyExcludedContacts?.length || 0})</span>
                              </>
                            ) : activeStory.privacy === "only" ? (
                              <>
                                <UserCheck className="w-2.5 h-2.5" />
                                <span>Only Share ({activeStory.privacyAllowedContacts?.length || 0})</span>
                              </>
                            ) : (
                              <>
                                <Globe className="w-2.5 h-2.5" />
                                <span>All Contacts</span>
                              </>
                            )}
                          </button>

                          {/* Pin / Unpin Favorite Status Button */}
                          <button
                            id={`pin-toggle-btn-${activeStory.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinStory(activeStory.id);
                            }}
                            className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded border transition cursor-pointer shadow-2xs ${
                              pinnedStoryIds.includes(activeStory.id)
                                ? "bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300 font-black shadow-amber-500/20"
                                : "bg-white/10 text-amber-200 border-amber-400/40 hover:bg-amber-500/20 hover:text-amber-100"
                            }`}
                            title={pinnedStoryIds.includes(activeStory.id) ? "Unpin status story" : "Pin status story to top of list for quick access"}
                          >
                            <Pin className={`w-2.5 h-2.5 ${pinnedStoryIds.includes(activeStory.id) ? "fill-slate-950" : "fill-amber-300"}`} />
                            <span>{pinnedStoryIds.includes(activeStory.id) ? "Pinned" : "Pin Story"}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Search Bar Input & Header Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Pinned Quick Access Drawer Button */}
                  <button
                    id="toggle-pinned-drawer-btn"
                    onClick={() => {
                      setShowPinnedDrawer(!showPinnedDrawer);
                      setShowGlobalPrivacySettings(false);
                      setShowPrivacyInfoModal(false);
                      setShowReactionTray(false);
                      setShowReactionDetails(false);
                    }}
                    className={`p-1.5 sm:px-2.5 sm:py-1 rounded-full transition text-xs flex items-center gap-1 font-bold cursor-pointer border ${
                      showPinnedDrawer
                        ? "bg-amber-400 text-slate-950 border-amber-300 font-extrabold shadow-lg ring-2 ring-amber-400/40"
                        : pinnedStoryIds.length > 0
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30"
                        : "bg-white/10 text-slate-200 border-white/10 hover:bg-white/20"
                    }`}
                    title="Quick access pinned favorite status stories"
                  >
                    <Pin className={`w-3.5 h-3.5 shrink-0 ${pinnedStoryIds.length > 0 ? "text-amber-400 fill-amber-400/80" : "text-slate-300"}`} />
                    <span className="hidden sm:inline">Pinned ({pinnedStoryIds.length})</span>
                  </button>
                  <div className="relative flex items-center">
                    <div className={`relative flex items-center bg-black/50 border ${isSearchFocused ? "border-emerald-400 ring-2 ring-emerald-500/30" : "border-white/20"} rounded-full transition-all duration-200 text-xs px-2.5 py-1 backdrop-blur-md`}>
                      <Search className="w-3.5 h-3.5 text-white/70 mr-1.5 shrink-0" />
                      <input
                        id="status-search-input"
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setActiveStoryIndex(0);
                          setProgress(0);
                        }}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setIsSearchFocused(false)}
                        className="bg-transparent text-white placeholder-white/50 text-xs focus:outline-none w-16 sm:w-28 font-sans"
                      />
                      {searchQuery && (
                        <button
                          id="clear-status-search-btn"
                          onClick={() => {
                            setSearchQuery("");
                            setActiveStoryIndex(0);
                          }}
                          className="p-0.5 rounded-full text-white/70 hover:text-white hover:bg-white/20 transition cursor-pointer ml-1"
                          title="Clear search filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    id="status-privacy-settings-toggle-btn"
                    onClick={() => {
                      setShowGlobalPrivacySettings(!showGlobalPrivacySettings);
                      setShowPrivacyInfoModal(false);
                      setShowReactionTray(false);
                      setShowReactionDetails(false);
                    }}
                    className={`p-1.5 sm:px-2.5 sm:py-1 rounded-full transition text-xs flex items-center gap-1 font-bold cursor-pointer border ${
                      showGlobalPrivacySettings
                        ? "bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow-lg"
                        : privacyOption === "except"
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30"
                        : privacyOption === "only"
                        ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30"
                        : "bg-white/10 text-slate-200 border-white/10 hover:bg-white/20"
                    }`}
                    title="Configure Status Privacy Settings & Audience Lists"
                  >
                    <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="hidden sm:inline">
                      {privacyOption === "all"
                        ? "Privacy: All"
                        : privacyOption === "except"
                        ? `Except (${selectedExcluded.length})`
                        : `Only (${selectedAllowed.length})`}
                    </span>
                  </button>

                  <button
                    id="add-custom-status-btn"
                    onClick={() => setIsCreating(true)}
                    className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-white/10 text-white hover:bg-white/20 transition text-xs flex items-center gap-1 font-bold border border-white/10 cursor-pointer"
                    title="Share My Status"
                  >
                    <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Share</span>
                  </button>
                  <button
                    id="close-status-viewer-btn"
                    onClick={onClose}
                    className="p-1.5 rounded-full bg-black/40 text-white/80 hover:bg-black/60 transition cursor-pointer"
                    title="Close Status Viewer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Interactive Pinned Stories Drawer Overlay */}
              {showPinnedDrawer && (
                <div
                  id="pinned-stories-drawer"
                  onMouseEnter={() => setIsInteracting(true)}
                  onMouseLeave={() => setIsInteracting(false)}
                  className="absolute inset-x-3 top-20 z-50 bg-slate-950/95 border border-amber-500/40 text-white rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 space-y-3.5 max-h-[75vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        <Pin className="w-4 h-4 fill-amber-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Pinned Favorite Status Updates</span>
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-mono font-semibold">
                            {pinnedStoryIds.length} Pinned
                          </span>
                        </h4>
                        <p className="text-[10px] text-slate-400">Pinned updates appear first at the top of your viewer queue for quick access</p>
                      </div>
                    </div>
                    <button
                      id="close-pinned-drawer-btn"
                      onClick={() => setShowPinnedDrawer(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
                      title="Close Pinned Stories Drawer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {pinnedStoryIds.length === 0 ? (
                    <div className="p-6 text-center space-y-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                      <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
                        <Pin className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-200">No pinned favorite stories yet</p>
                      <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                        Tap the <span className="text-amber-300 font-bold">&ldquo;Pin Story&rdquo;</span> button on any active status update to pin it to the top of your queue for instant access.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {stories
                        .filter((s) => pinnedStoryIds.includes(s.id))
                        .map((pStory) => {
                          const targetIdx = filteredStories.findIndex((fs) => fs.id === pStory.id);
                          const isCurrent = activeStory?.id === pStory.id;

                          return (
                            <div
                              key={pStory.id}
                              id={`pinned-story-item-${pStory.id}`}
                              onClick={() => {
                                if (targetIdx !== -1) {
                                  setActiveStoryIndex(targetIdx);
                                  setProgress(0);
                                  setShowPinnedDrawer(false);
                                }
                              }}
                              className={`flex items-center justify-between p-2.5 rounded-xl border transition cursor-pointer ${
                                isCurrent
                                  ? "bg-amber-500/20 border-amber-500/50 text-white ring-1 ring-amber-400/40"
                                  : "bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-inner ${pStory.avatarColor || "bg-indigo-600"}`}>
                                  {pStory.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-xs truncate text-white">{pStory.name}</span>
                                    <Pin className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                                  </div>
                                  <span className="text-[10px] text-slate-400 truncate block">
                                    {pStory.textContent || (pStory.mediaType === "image" ? "📷 Photo Status Update" : "Status Update")}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  id={`unpin-btn-${pStory.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    togglePinStory(pStory.id);
                                  }}
                                  className="p-1 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition cursor-pointer"
                                  title="Unpin status story"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                                  {targetIdx !== -1 ? `#${targetIdx + 1} in Top Queue` : "Pinned"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Privacy Settings Manager Overlay */}
              {showGlobalPrivacySettings && (
                <div
                  id="global-privacy-settings-panel"
                  onMouseEnter={() => setIsInteracting(true)}
                  onMouseLeave={() => setIsInteracting(false)}
                  className="absolute inset-x-3 top-20 z-50 bg-slate-950/95 border border-slate-700/90 text-white rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 space-y-3.5 max-h-[75vh] overflow-y-auto"
                >
                  {/* Panel Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Status Privacy Settings</span>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono font-semibold">
                            Audience Control
                          </span>
                        </h4>
                        <p className="text-[10px] text-slate-400">Choose who can view your story & status updates</p>
                      </div>
                    </div>
                    <button
                      id="close-global-privacy-panel-btn"
                      onClick={() => setShowGlobalPrivacySettings(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
                      title="Close Privacy Settings"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Saved Confirmation Banner */}
                  {privacySavedNotice && (
                    <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-[11px] font-semibold">{privacySavedNotice}</span>
                    </div>
                  )}

                  {/* Audience Tabs Toggle Component */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Select Default Audience List:
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800">
                      <button
                        id="global-privacy-opt-all"
                        type="button"
                        onClick={() => {
                          setPrivacyOption("all");
                          setPrivacySavedNotice("Audience set to 'All Contacts'");
                          setTimeout(() => setPrivacySavedNotice(null), 3000);
                        }}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          privacyOption === "all"
                            ? "bg-emerald-600 text-white shadow-md ring-1 ring-emerald-400"
                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span className="truncate">All Contacts</span>
                      </button>

                      <button
                        id="global-privacy-opt-except"
                        type="button"
                        onClick={() => {
                          setPrivacyOption("except");
                          setPrivacySavedNotice(null);
                        }}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          privacyOption === "except"
                            ? "bg-amber-600 text-white shadow-md ring-1 ring-amber-400"
                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span className="truncate">Except...</span>
                      </button>

                      <button
                        id="global-privacy-opt-only"
                        type="button"
                        onClick={() => {
                          setPrivacyOption("only");
                          setPrivacySavedNotice(null);
                        }}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          privacyOption === "only"
                            ? "bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400"
                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span className="truncate">Only Share...</span>
                      </button>
                    </div>
                  </div>

                  {/* Contact Selection list for Except & Only modes */}
                  {privacyOption !== "all" && (
                    <div className="space-y-2.5 pt-1 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">
                          {privacyOption === "except"
                            ? "Contacts to Exclude from Status:"
                            : "Contacts Allowed to View Status:"}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-slate-700">
                          {privacyOption === "except" ? selectedExcluded.length : selectedAllowed.length} Selected
                        </span>
                      </div>

                      {/* Search contacts inside privacy editor */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="privacy-contact-search-input"
                          type="text"
                          placeholder="Search contact name..."
                          value={privacyContactSearch}
                          onChange={(e) => setPrivacyContactSearch(e.target.value)}
                          className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      {/* Quick Bulk Select / Deselect Actions */}
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex gap-2">
                          <button
                            id="privacy-select-all-btn"
                            type="button"
                            onClick={() => {
                              const allContactIds = users.filter((u) => u.id !== currentUserId && u.id !== "user-me").map((u) => u.id);
                              if (privacyOption === "except") setSelectedExcluded(allContactIds);
                              else setSelectedAllowed(allContactIds);
                            }}
                            className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                          >
                            Select All
                          </button>
                          <span className="text-slate-600">|</span>
                          <button
                            id="privacy-clear-all-btn"
                            type="button"
                            onClick={() => {
                              if (privacyOption === "except") setSelectedExcluded([]);
                              else setSelectedAllowed([]);
                            }}
                            className="text-slate-400 hover:text-white hover:underline cursor-pointer"
                          >
                            Clear Selection
                          </button>
                        </div>
                      </div>

                      {/* List of Contacts */}
                      <div className="max-h-40 overflow-y-auto space-y-1 pr-1 bg-slate-900/90 rounded-xl p-2 border border-slate-800">
                        {users
                          .filter((u) => u.id !== currentUserId && u.id !== "user-me")
                          .filter((u) => !privacyContactSearch.trim() || u.name.toLowerCase().includes(privacyContactSearch.toLowerCase().trim()))
                          .length === 0 ? (
                          <p className="text-[11px] text-slate-500 italic p-2 text-center">No matching contacts found.</p>
                        ) : (
                          users
                            .filter((u) => u.id !== currentUserId && u.id !== "user-me")
                            .filter((u) => !privacyContactSearch.trim() || u.name.toLowerCase().includes(privacyContactSearch.toLowerCase().trim()))
                            .map((contact) => {
                              const isSelected =
                                privacyOption === "except"
                                  ? selectedExcluded.includes(contact.id)
                                  : selectedAllowed.includes(contact.id);

                              const handleToggleContact = () => {
                                if (privacyOption === "except") {
                                  setSelectedExcluded((prev) =>
                                    prev.includes(contact.id) ? prev.filter((id) => id !== contact.id) : [...prev, contact.id]
                                  );
                                } else {
                                  setSelectedAllowed((prev) =>
                                    prev.includes(contact.id) ? prev.filter((id) => id !== contact.id) : [...prev, contact.id]
                                  );
                                }
                              };

                              return (
                                <div
                                  key={contact.id}
                                  onClick={handleToggleContact}
                                  className={`flex items-center justify-between p-2 rounded-lg transition cursor-pointer text-xs ${
                                    isSelected
                                      ? privacyOption === "except"
                                        ? "bg-amber-500/10 border border-amber-500/30 text-white"
                                        : "bg-indigo-500/10 border border-indigo-500/30 text-white"
                                      : "bg-slate-950/60 hover:bg-slate-800/80 border border-transparent text-slate-300"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${contact.avatarColor}`}>
                                      {contact.name.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                      <span className="font-semibold text-xs block">{contact.name}</span>
                                      <span className="text-[10px] text-slate-400 block">{contact.phone || contact.email || "Active Line"}</span>
                                    </div>
                                  </div>
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${isSelected ? (privacyOption === "except" ? "bg-amber-500 border-amber-500" : "bg-indigo-500 border-indigo-500") : "border-slate-600 bg-slate-800"}`}>
                                    {isSelected && <Check className="w-3 h-3 text-slate-950 font-bold" />}
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    </div>
                  )}

                  {/* Footer Save & Create Actions */}
                  <div className="pt-2 border-t border-slate-800 flex gap-2">
                    <button
                      id="save-privacy-settings-btn"
                      onClick={() => {
                        setPrivacySavedNotice(
                          privacyOption === "all"
                            ? "All contacts will see your new statuses."
                            : privacyOption === "except"
                            ? `Status hidden from ${selectedExcluded.length} contact(s).`
                            : `Status restricted to ${selectedAllowed.length} allowed contact(s).`
                        );
                        setTimeout(() => {
                          setShowGlobalPrivacySettings(false);
                          setPrivacySavedNotice(null);
                        }, 1500);
                      }}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Save Privacy Audience</span>
                    </button>

                    <button
                      id="privacy-create-new-status-btn"
                      onClick={() => {
                        setShowGlobalPrivacySettings(false);
                        setIsCreating(true);
                      }}
                      className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1 border border-slate-700"
                      title="Share new status with these settings"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Status</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Privacy Details Info Overlay Modal */}
              {showPrivacyInfoModal && activeStory && (
                <div
                  id="privacy-info-modal"
                  className="absolute inset-x-4 top-24 z-40 bg-slate-900/95 border border-slate-700 text-white rounded-xl p-4 shadow-2xl backdrop-blur-md animate-in fade-in duration-150"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-xs font-bold text-white">Status Privacy Details</h4>
                    </div>
                    <button
                      id="close-privacy-info-btn"
                      onClick={() => setShowPrivacyInfoModal(false)}
                      className="text-slate-400 hover:text-white p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="py-2.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 font-medium">Audience Setting:</span>
                      <span className="font-extrabold text-emerald-300 capitalize flex items-center gap-1">
                        {activeStory.privacy === "except" ? (
                          <>
                            <UserX className="w-3.5 h-3.5 text-amber-400" />
                            <span>My Contacts Except...</span>
                          </>
                        ) : activeStory.privacy === "only" ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Only Share With...</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-3.5 h-3.5 text-emerald-400" />
                            <span>All Contacts</span>
                          </>
                        )}
                      </span>
                    </div>

                    {activeStory.privacy === "except" && (
                      <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2 rounded-lg border border-slate-800 space-y-1">
                        <p className="font-bold text-amber-300">Excluded Contacts ({activeStory.privacyExcludedContacts?.length || 0}):</p>
                        <p className="text-slate-400">
                          {activeStory.privacyExcludedContacts && activeStory.privacyExcludedContacts.length > 0
                            ? activeStory.privacyExcludedContacts
                                .map((id) => users.find((u) => u.id === id)?.name || id)
                                .join(", ")
                            : "No contacts specifically excluded."}
                        </p>
                      </div>
                    )}

                    {activeStory.privacy === "only" && (
                      <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2 rounded-lg border border-slate-800 space-y-1">
                        <p className="font-bold text-indigo-300">Allowed Viewers ({activeStory.privacyAllowedContacts?.length || 0}):</p>
                        <p className="text-slate-400">
                          {activeStory.privacyAllowedContacts && activeStory.privacyAllowedContacts.length > 0
                            ? activeStory.privacyAllowedContacts
                                .map((id) => users.find((u) => u.id === id)?.name || id)
                                .join(", ")
                            : "No specific contacts selected."}
                        </p>
                      </div>
                    )}

                    {(!activeStory.privacy || activeStory.privacy === "all") && (
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        This story update is visible to all users in your contact list.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Central Text/Image Screen or No Match Empty State */}
              {filteredStories.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-300 space-y-3 text-center z-10">
                  <div className="p-3 bg-white/10 rounded-full text-emerald-400 border border-white/10 shadow-inner">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="font-bold text-sm text-white">No status updates found</p>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    No results for &quot;<span className="text-emerald-300 font-medium">{searchQuery}</span>&quot;. Try searching for contact names or status text.
                  </p>
                  <button
                    id="reset-status-search-btn"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveStoryIndex(0);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-md"
                  >
                    Clear Search Filter
                  </button>
                </div>
              ) : activeStory ? (
                <>
                  <div className="flex-1 flex items-center justify-center mt-4 relative">
                    {/* CIRCULAR COUNTDOWN PROGRESS BAR OVERLAY */}
                    <div
                      id="status-circular-countdown-overlay"
                      onMouseEnter={() => setIsInteracting(true)}
                      onMouseLeave={() => setIsInteracting(false)}
                      onClick={() => setIsInteracting(!isInteracting)}
                      className="absolute top-3 right-3 z-30 cursor-pointer group"
                      title={
                        isInteracting || showReactionDetails || showReactionTray || showGlobalPrivacySettings || showPrivacyInfoModal || isSearchFocused || searchQuery.trim().length > 0
                          ? "Timer Paused (Click to resume story)"
                          : `Auto-dismisses in ${remainingSeconds}s (Hover/Click to pause)`
                      }
                    >
                      <div className={`relative w-12 h-12 rounded-full p-0.5 flex items-center justify-center backdrop-blur-xl border transition-all duration-300 shadow-2xl ${
                        isInteracting || showReactionDetails || showReactionTray || showGlobalPrivacySettings || showPrivacyInfoModal || isSearchFocused || searchQuery.trim().length > 0
                          ? "bg-amber-950/80 border-amber-500/60 ring-2 ring-amber-500/30 scale-105"
                          : "bg-slate-950/80 border-slate-700/80 hover:border-emerald-500/60 hover:scale-105"
                      }`}>
                        {/* SVG Progress Ring */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 52 52">
                          <defs>
                            <linearGradient id="ring-emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#34d399" />
                              <stop offset="100%" stopColor="#059669" />
                            </linearGradient>
                            <linearGradient id="ring-amber-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#fbbf24" />
                              <stop offset="100%" stopColor="#d97706" />
                            </linearGradient>
                          </defs>
                          {/* Outer Track Ring */}
                          <circle
                            cx="26"
                            cy="26"
                            r="20"
                            stroke="rgba(255, 255, 255, 0.15)"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          {/* Animated Countdown Progress Ring */}
                          <circle
                            cx="26"
                            cy="26"
                            r="20"
                            stroke={
                              isInteracting || showReactionDetails || showReactionTray || showGlobalPrivacySettings || showPrivacyInfoModal || isSearchFocused || searchQuery.trim().length > 0
                                ? "url(#ring-amber-grad)"
                                : "url(#ring-emerald-grad)"
                            }
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            fill="transparent"
                            strokeDasharray="125.66"
                            strokeDashoffset={125.66 * (1 - remainingPercent / 100)}
                            className="transition-all duration-100 ease-linear"
                          />
                        </svg>

                        {/* Centered Dynamic Timer Label */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          {isInteracting || showReactionDetails || showReactionTray || showGlobalPrivacySettings || showPrivacyInfoModal || isSearchFocused || searchQuery.trim().length > 0 ? (
                            <div className="flex flex-col items-center leading-none">
                              <Pause className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                              <span className="text-[7px] font-extrabold text-amber-200 uppercase tracking-tighter mt-0.5">Hold</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center leading-none">
                              <span className="text-[11px] font-mono font-black text-white drop-shadow">
                                {remainingSeconds}
                              </span>
                              <span className="text-[7px] font-sans font-bold text-emerald-400 uppercase tracking-tighter">
                                sec
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {activeStory.mediaType === "text" ? (
                      <div className={`w-full aspect-[4/5] md:h-[380px] rounded-2xl bg-gradient-to-tr ${activeStory.backgroundGradient} p-8 flex items-center justify-center text-center shadow-lg relative overflow-hidden`}>
                        <p className="text-white font-extrabold text-xl md:text-2xl leading-relaxed whitespace-pre-line drop-shadow-md z-10">
                          {activeStory.textContent}
                        </p>
                      </div>
                    ) : (
                      <div className="w-full h-full relative rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-850">
                        <img
                          src={activeStory.mediaUrl}
                          alt="Story Media"
                          referrerPolicy="no-referrer"
                          className="max-h-full object-contain"
                        />
                      </div>
                    )}
                  </div>

              {/* Navigation overlays to tap left/right */}
              <div className="absolute inset-y-16 inset-x-0 flex pointer-events-auto">
                <div
                  id="story-nav-prev"
                  onClick={handlePrev}
                  className="w-1/3 h-full cursor-pointer"
                  title="Previous Status"
                />
                <div className="w-1/3 h-full" />
                <div
                  id="story-nav-next"
                  onClick={handleNext}
                  className="w-1/3 h-full cursor-pointer"
                  title="Next Status"
                />
              </div>

              {/* Reaction breakdown details popover */}
              {showReactionDetails && (
                <div className="absolute inset-x-4 bottom-24 bg-slate-900/95 border border-slate-700 rounded-2xl p-4 z-30 backdrop-blur-xl shadow-2xl animate-scale-up space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2 text-white font-bold text-xs">
                      <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                      <span>Status Reactions ({activeReactions.length})</span>
                    </div>
                    <button
                      onClick={() => setShowReactionDetails(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {activeReactions.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-2 font-medium">
                      No reactions yet. Tap a quick emoji below to react!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                      {activeReactions.map((r, i) => {
                        const uName = getUserName(r.userId);
                        const isMe = r.userId === currentUserId || r.userId === "user-me";
                        return (
                          <div
                            key={i}
                            className="flex items-center justify-between p-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shadow">
                                {uName.slice(0, 2).toUpperCase()}
                              </div>
                              <span className="font-semibold text-slate-200">
                                {uName} {isMe && "(You)"}
                              </span>
                            </div>
                            <span className="text-lg">{r.emoji}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* EXPANDABLE REACTION TRAY POPOVER */}
              {showReactionTray && (
                <div
                  id="reaction-tray-popover"
                  onMouseEnter={() => setIsInteracting(true)}
                  onMouseLeave={() => setIsInteracting(false)}
                  className="absolute inset-x-4 bottom-24 bg-slate-950/95 border border-slate-700/80 rounded-2xl p-3 z-40 backdrop-blur-xl shadow-2xl space-y-2.5 animate-in fade-in zoom-in-95 duration-200"
                >
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        <Smile className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Story Reaction Tray</span>
                          <span className="text-[10px] bg-slate-800 text-emerald-400 px-1.5 py-0.2 rounded font-mono">
                            {REACTION_TRAY_EMOJIS.length} Emojis
                          </span>
                        </h4>
                        <p className="text-[10px] text-slate-400">Tap any emoji to send or remove reaction</p>
                      </div>
                    </div>
                    <button
                      id="close-reaction-tray-btn"
                      onClick={() => setShowReactionTray(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
                      title="Close Reaction Tray"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Emoji Grid Tray Options */}
                  <div className="grid grid-cols-8 gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-850 max-h-48 overflow-y-auto">
                    {REACTION_TRAY_EMOJIS.map((emoji) => {
                      const myReacted = activeReactions.some(
                        (r) => (r.userId === currentUserId || r.userId === "user-me") && r.emoji === emoji
                      );
                      const emojiCount = activeReactions.filter((r) => r.emoji === emoji).length;

                      return (
                        <button
                          key={emoji}
                          id={`tray-react-${emoji}`}
                          onClick={() => handleToggleEmojiReaction(emoji)}
                          className={`relative aspect-square flex items-center justify-center text-xl rounded-xl transition-all transform active:scale-125 hover:scale-110 cursor-pointer ${
                            myReacted
                              ? "bg-emerald-500/30 ring-2 ring-emerald-400 text-white shadow-md scale-105"
                              : "hover:bg-slate-800/80 text-slate-100"
                          }`}
                          title={`React with ${emoji}`}
                        >
                          <span>{emoji}</span>
                          {emojiCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-emerald-500 text-white font-mono text-[8px] font-extrabold px-1 rounded-full shadow border border-slate-900">
                              {emojiCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PRE-DEFINED QUICK EMOJI REACTION BAR */}
              <div
                id="story-quick-reactions-bar"
                onMouseEnter={() => setIsInteracting(true)}
                onMouseLeave={() => setIsInteracting(false)}
                className="flex items-center justify-center gap-1 sm:gap-1.5 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 shadow-2xl z-20 my-1 animate-fade-in"
              >
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider hidden sm:inline mr-1">
                  React:
                </span>
                {PREDEFINED_EMOJIS.map((emoji) => {
                  const myReacted = activeReactions.some(
                    (r) => (r.userId === currentUserId || r.userId === "user-me") && r.emoji === emoji
                  );
                  const emojiCount = activeReactions.filter((r) => r.emoji === emoji).length;

                  return (
                    <button
                      key={emoji}
                      id={`quick-react-${emoji}`}
                      onClick={() => handleToggleEmojiReaction(emoji)}
                      className={`relative px-1.5 sm:px-2 py-1 rounded-full text-base sm:text-lg transition-all transform active:scale-125 hover:scale-125 cursor-pointer ${
                        myReacted
                          ? "bg-white/20 ring-2 ring-emerald-400 scale-110 shadow"
                          : "hover:bg-white/10"
                      }`}
                      title={`React with ${emoji}`}
                    >
                      <span>{emoji}</span>
                      {emojiCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-emerald-500 text-white font-mono text-[9px] font-extrabold px-1 rounded-full shadow border border-slate-900">
                          {emojiCount}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Open Full Reaction Tray Button */}
                <button
                  id="open-reaction-tray-btn"
                  onClick={() => {
                    setShowReactionTray(!showReactionTray);
                    setShowReactionDetails(false);
                  }}
                  className={`p-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 cursor-pointer ml-1 ${
                    showReactionTray
                      ? "bg-emerald-500 text-slate-950 font-extrabold"
                      : "bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10"
                  }`}
                  title="Open Reaction Tray with more emoji options"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>

              {/* Status views counter and interactive heart toggle */}
              <div className="flex items-center justify-between bg-white/10 px-4 py-2 rounded-full z-10 text-white mt-1 backdrop-blur-md border border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                  <Eye className="w-4 h-4" />
                  <span>
                    {activeStory.views.length} views (
                    {activeStory.views.map((v) => getUserName(v)).join(", ") || "No views"})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="toggle-reaction-tray-bottom-btn"
                    onClick={() => {
                      setShowReactionTray(!showReactionTray);
                      setShowReactionDetails(false);
                    }}
                    className="flex items-center gap-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 px-2.5 py-1 rounded-full text-xs transition font-bold border border-emerald-500/30 cursor-pointer"
                    title="Toggle Emoji Reaction Tray"
                  >
                    <Smile className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">Tray</span>
                  </button>

                  <button
                    id="story-reaction-btn"
                    onClick={() => {
                      setShowReactionDetails(!showReactionDetails);
                      setShowReactionTray(false);
                    }}
                    className="flex items-center gap-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-2.5 py-1 rounded-full text-xs transition font-bold border border-rose-500/30 cursor-pointer"
                    title="View Reaction Summary"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                    <span>{activeReactions.length}</span>
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    ) : (
          <div className="flex flex-col items-center justify-center h-full p-8 text-slate-400">
            <p className="font-semibold text-center">No active statuses present. Share something with your team!</p>
            <button
              id="create-first-story-btn"
              onClick={() => setIsCreating(true)}
              className="mt-4 px-4 py-2 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-lg transition shadow-md cursor-pointer"
            >
              Add First Status
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Alias export for StoryViewer compatibility
export { StatusViewer as StoryViewer };

