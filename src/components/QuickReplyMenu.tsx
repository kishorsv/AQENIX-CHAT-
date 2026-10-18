import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Zap,
  RotateCw,
  X,
  Send,
  CornerDownLeft,
  Copy,
  Check,
  Plus,
  Trash2,
  Bookmark,
  MessageSquare,
  HelpCircle,
  Briefcase,
  CheckCircle,
  Clock,
  ThumbsUp,
  Smile,
  FileText,
  Image as ImageIcon,
  Mic,
  MapPin,
} from "lucide-react";
import { Message } from "../types";

export interface QuickReplyItem {
  id: string;
  text: string;
  category: "affirmative" | "professional" | "question" | "action" | "friendly" | "general";
  emoji?: string;
  isCustom?: boolean;
}

interface QuickReplyMenuProps {
  isOpen: boolean;
  onClose: () => void;
  lastMessage?: Message | null;
  lastSenderName?: string;
  chatId: string;
  onSendReply: (replyText: string) => void;
  onInsertReply: (replyText: string) => void;
}

const DEFAULT_TEMPLATES: string[] = [
  "I'm in a meeting right now, will get back to you shortly 🕒",
  "Thanks for the update! Looking into this now 👍",
  "Could we schedule a quick call to align on this? 📞",
  "Received and noted for our next sprint 📋",
  "On my way right now! 🚗",
  "Sounds like a great plan, let's proceed! 🚀",
];

const CATEGORY_TABS = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "affirmative", label: "Agree", icon: ThumbsUp },
  { id: "professional", label: "Formal", icon: Briefcase },
  { id: "question", label: "Questions", icon: HelpCircle },
  { id: "action", label: "Action", icon: Zap },
  { id: "friendly", label: "Casual", icon: Smile },
  { id: "templates", label: "Saved", icon: Bookmark },
] as const;

export default function QuickReplyMenu({
  isOpen,
  onClose,
  lastMessage,
  lastSenderName = "Contact",
  chatId,
  onSendReply,
  onInsertReply,
}: QuickReplyMenuProps) {
  const [replies, setReplies] = useState<QuickReplyItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [source, setSource] = useState<"ai" | "rule">("ai");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customTemplates, setCustomTemplates] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ayqenix_custom_quick_replies");
      return saved ? JSON.parse(saved) : DEFAULT_TEMPLATES;
    } catch {
      return DEFAULT_TEMPLATES;
    }
  });
  const [newTemplateText, setNewTemplateText] = useState("");
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on Escape or click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        // Only close if click was not on the quick reply menu button trigger
        const trigger = document.getElementById("quick-reply-menu-btn");
        if (trigger && trigger.contains(e.target as Node)) return;
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Fetch or generate AI quick replies
  const fetchReplies = async () => {
    setIsLoading(true);

    const messageText = lastMessage
      ? lastMessage.text || `[${lastMessage.type.toUpperCase()}]`
      : "";

    try {
      const res = await fetch("/api/ai/quick-replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: messageText,
          senderName: lastSenderName,
          chatId,
        }),
      });

      if (!res.ok) throw new Error("HTTP error " + res.status);
      const data = await res.json();

      if (Array.isArray(data.replies) && data.replies.length > 0) {
        setReplies(
          data.replies.map((r: any, idx: number) => ({
            id: `reply-${idx}-${Date.now()}`,
            text: r.text,
            category: r.category || "affirmative",
            emoji: r.emoji || "💬",
          }))
        );
        setSource(data.source === "ai" ? "ai" : "rule");
      } else {
        fallbackGenerate(messageText);
      }
    } catch (err) {
      console.warn("Failed to fetch AI quick replies, falling back locally:", err);
      fallbackGenerate(messageText);
    } finally {
      setIsLoading(false);
    }
  };

  const fallbackGenerate = (msg: string) => {
    const text = (msg || "").toLowerCase();
    let generated: QuickReplyItem[] = [];

    if (text.includes("?") || text.includes("when") || text.includes("time") || text.includes("can you")) {
      generated = [
        { id: "1", text: "Yes, absolutely! Let's do that 👍", category: "affirmative", emoji: "👍" },
        { id: "2", text: "I'll check my schedule and confirm shortly 📅", category: "professional", emoji: "📅" },
        { id: "3", text: "Could you share a few more details first?", category: "question", emoji: "❓" },
        { id: "4", text: "Working on this right now! ⚡", category: "action", emoji: "⚡" },
        { id: "5", text: "Sounds great to me, count me in! 😊", category: "friendly", emoji: "😊" },
      ];
    } else if (text.includes("thank") || text.includes("great") || text.includes("awesome")) {
      generated = [
        { id: "1", text: "You're very welcome! Glad to help 😊", category: "friendly", emoji: "😊" },
        { id: "2", text: "Anytime! Let me know if you need anything else.", category: "professional", emoji: "💼" },
        { id: "3", text: "Always happy to collaborate! 🚀", category: "affirmative", emoji: "🚀" },
        { id: "4", text: "What should we tackle next?", category: "question", emoji: "❓" },
        { id: "5", text: "Talk soon! 👍", category: "action", emoji: "👍" },
      ];
    } else {
      generated = [
        { id: "1", text: "Sounds good, thanks for confirming! 👍", category: "affirmative", emoji: "👍" },
        { id: "2", text: "Understood. I will review and follow up shortly.", category: "professional", emoji: "💼" },
        { id: "3", text: "Could you clarify that last point for me?", category: "question", emoji: "❓" },
        { id: "4", text: "Looking into this right away! ⚡", category: "action", emoji: "⚡" },
        { id: "5", text: "Thanks for the update! Have a great day 😊", category: "friendly", emoji: "😊" },
      ];
    }

    setReplies(generated);
    setSource("rule");
  };

  // Trigger fetch whenever menu opens or last message changes
  useEffect(() => {
    if (isOpen) {
      fetchReplies();
    }
  }, [isOpen, lastMessage?.id, chatId]);

  const handleCopy = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTemplateText.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...customTemplates];
    setCustomTemplates(updated);
    localStorage.setItem("ayqenix_custom_quick_replies", JSON.stringify(updated));
    setNewTemplateText("");
    setIsAddingTemplate(false);
  };

  const handleDeleteTemplate = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const updated = customTemplates.filter((_, i) => i !== index);
    setCustomTemplates(updated);
    localStorage.setItem("ayqenix_custom_quick_replies", JSON.stringify(updated));
  };

  // Filter replies
  const filteredReplies =
    activeTab === "all"
      ? replies
      : replies.filter((r) => r.category === activeTab);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        id="quick-reply-menu-popover"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="absolute bottom-14 left-0 sm:left-4 z-40 w-[95vw] sm:w-[480px] max-w-[500px] max-h-[520px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col overflow-hidden animate-slide-up"
      >
        {/* Menu Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 text-white border-b border-slate-700 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-indigo-500 flex items-center justify-center text-slate-950 shadow-sm">
              <Zap className="w-4 h-4 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs tracking-tight">Quick Reply Menu</h3>
                <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {source === "ai" ? "Gemini AI" : "Context Engine"}
                </span>
              </div>
              <p className="text-[10px] text-slate-300 font-medium">
                AI-generated suggestions based on the last message
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              id="refresh-quick-replies-btn"
              onClick={fetchReplies}
              disabled={isLoading}
              title="Regenerate suggestions with AI"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700/60 rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-amber-400" : ""}`} />
            </button>
            <button
              id="close-quick-reply-menu-btn"
              onClick={onClose}
              title="Close Quick Reply Menu"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700/60 rounded-lg transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Context Banner: The Last Message in Thread */}
        <div id="quick-reply-context-banner" className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5 flex items-start gap-2.5">
          <div className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0">
            {lastMessage?.type === "image" ? (
              <ImageIcon className="w-3.5 h-3.5" />
            ) : lastMessage?.type === "audio" ? (
              <Mic className="w-3.5 h-3.5" />
            ) : lastMessage?.type === "document" ? (
              <FileText className="w-3.5 h-3.5" />
            ) : lastMessage?.type === "location" ? (
              <MapPin className="w-3.5 h-3.5" />
            ) : (
              <MessageSquare className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span>{lastMessage ? `Responding to ${lastSenderName}` : "Thread Starter"}</span>
              {lastMessage?.timestamp && (
                <>
                  <span>•</span>
                  <span className="font-normal font-mono lowercase">{lastMessage.timestamp}</span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-medium truncate mt-0.5">
              {lastMessage ? (
                lastMessage.text ? (
                  <span>&ldquo;{lastMessage.text}&rdquo;</span>
                ) : (
                  <span className="italic text-slate-500 dark:text-slate-400">[{lastMessage.type} attachment]</span>
                )
              ) : (
                <span className="italic text-slate-500 dark:text-slate-400">No previous messages yet. Choose a conversation starter:</span>
              )}
            </p>
          </div>
        </div>

        {/* Category Tone Filter Tabs */}
        <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200/70 dark:border-slate-800 overflow-x-auto scrollbar-none bg-white dark:bg-slate-900">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`quick-reply-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{tab.label}</span>
                {tab.id === "templates" && (
                  <span className={`text-[9px] px-1 rounded-full font-mono font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}>
                    {customTemplates.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Responses Content Area */}
        <div id="quick-reply-list" className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[300px]">
          {activeTab === "templates" ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Saved Quick Phrases
                </span>
                <button
                  onClick={() => setIsAddingTemplate(!isAddingTemplate)}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAddingTemplate ? "Cancel" : "Add Phrase"}</span>
                </button>
              </div>

              {isAddingTemplate && (
                <form onSubmit={handleAddTemplate} className="flex gap-2 p-2 bg-slate-50 rounded-xl border border-indigo-200">
                  <input
                    type="text"
                    required
                    placeholder="e.g. In a meeting, will follow up soon!"
                    value={newTemplateText}
                    onChange={(e) => setNewTemplateText(e.target.value)}
                    className="flex-1 text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              )}

              {customTemplates.map((template, idx) => (
                <div
                  key={idx}
                  id={`custom-template-item-${idx}`}
                  className="group relative flex items-center justify-between p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs hover:border-indigo-300"
                >
                  <span className="text-xs text-slate-800 font-medium truncate flex-1 pr-2">
                    {template}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        onInsertReply(template);
                        onClose();
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      title="Insert to composer to edit"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onSendReply(template);
                        onClose();
                      }}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-indigo-600 text-white text-[11px] font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
                      title="Send immediately"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send</span>
                    </button>
                    <button
                      onClick={(e) => handleDeleteTemplate(e, idx)}
                      className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg transition"
                      title="Delete phrase"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : isLoading ? (
            /* Loading Shimmer State */
            <div className="space-y-2 py-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between animate-pulse"
                >
                  <div className="flex items-center gap-2.5 w-3/4">
                    <div className="w-6 h-6 rounded-full bg-slate-200" />
                    <div className="h-3 bg-slate-200 rounded w-full" />
                  </div>
                  <div className="w-14 h-6 bg-slate-200 rounded-lg" />
                </div>
              ))}
            </div>
          ) : filteredReplies.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              <Sparkles className="w-6 h-6 mx-auto mb-1 text-slate-300" />
              <span>No quick replies in this category.</span>
            </div>
          ) : (
            filteredReplies.map((reply, idx) => {
              const isCopied = copiedId === reply.id;
              return (
                <div
                  key={reply.id || idx}
                  id={`quick-reply-item-${idx}`}
                  className="group relative flex items-center justify-between p-2.5 bg-white dark:bg-slate-850 hover:bg-indigo-50/50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 rounded-xl transition-all duration-150 shadow-2xs gap-2"
                >
                  <div
                    onClick={() => {
                      onSendReply(reply.text);
                      onClose();
                    }}
                    className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer"
                    title="Tap to send instantly"
                  >
                    <span className="text-base shrink-0 p-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700/60 group-hover:scale-110 transition-transform">
                      {reply.emoji || "💬"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-indigo-950 dark:group-hover:text-white truncate">
                        {reply.text}
                      </p>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {reply.category}
                      </span>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Copy button */}
                    <button
                      id={`copy-quick-reply-${idx}`}
                      onClick={(e) => handleCopy(e, reply.text, reply.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-lg transition cursor-pointer"
                      title={isCopied ? "Copied!" : "Copy to clipboard"}
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Insert into composer to edit */}
                    <button
                      id={`insert-quick-reply-${idx}`}
                      onClick={() => {
                        onInsertReply(reply.text);
                        onClose();
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition cursor-pointer"
                      title="Insert into composer to edit before sending"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Send instantly button */}
                    <button
                      id={`send-quick-reply-${idx}`}
                      onClick={() => {
                        onSendReply(reply.text);
                        onClose();
                      }}
                      className="px-2.5 py-1.5 bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition shadow-2xs active:scale-95 cursor-pointer"
                      title="Send immediately"
                    >
                      <Send className="w-3 h-3" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-medium flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">PRO-TIP:</span>
            <span>Tap Send for instant reply, or click ↲ to edit in composer.</span>
          </div>
          <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500">Esc to close</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
