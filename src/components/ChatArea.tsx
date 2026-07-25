import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Video, Search, Sparkles, Send, Paperclip, Smile, Image, MapPin, FileText, Star, Pin, CornerDownLeft, MoreVertical, Trash2, Edit3, Mic, X, Check, CheckCheck, Clock, ShieldAlert, Palette, Download, Eye, EyeOff, Shield, Plus, BarChart2, CheckCircle2, Wifi, WifiOff, RotateCw, Loader2, Zap } from "lucide-react";
import { Chat, Message, User } from "../types";

export interface BackgroundPattern {
  id: string;
  name: string;
  description: string;
  containerBg: string;
  patternCss: string;
  previewClass: string;
  isDark: boolean;
}

export const BACKGROUND_PATTERNS: BackgroundPattern[] = [
  {
    id: "dark-dots",
    name: "Dark Dot Matrix",
    description: "Subtle dark slate dot grid",
    containerBg: "bg-[#0b0f17]",
    patternCss: "bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-70",
    previewClass: "bg-[#0b0f17] bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:10px_10px]",
    isDark: true,
  },
  {
    id: "cyber-grid",
    name: "Cyber Blueprint",
    description: "Deep blue tech grid mesh",
    containerBg: "bg-[#060b18]",
    patternCss: "bg-[linear-gradient(to_right,rgba(59,130,246,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.15)_1px,transparent_1px)] bg-[size:24px_24px]",
    previewClass: "bg-[#060b18] bg-[linear-gradient(to_right,rgba(59,130,246,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.25)_1px,transparent_1px)] bg-[size:12px_12px]",
    isDark: true,
  },
  {
    id: "emerald-matrix",
    name: "Emerald Matrix",
    description: "Dark emerald geometric grid",
    containerBg: "bg-[#04120f]",
    patternCss: "bg-[linear-gradient(to_right,rgba(16,185,129,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.15)_1px,transparent_1px)] bg-[size:20px_20px]",
    previewClass: "bg-[#04120f] bg-[linear-gradient(to_right,rgba(16,185,129,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.25)_1px,transparent_1px)] bg-[size:10px_10px]",
    isDark: true,
  },
  {
    id: "midnight-mesh",
    name: "Midnight Mesh",
    description: "Dark indigo mesh with radial focus",
    containerBg: "bg-[#090914]",
    patternCss: "bg-[radial-gradient(#4338ca_1.5px,transparent_1.5px)] [background-size:14px_14px] opacity-80",
    previewClass: "bg-[#090914] bg-[radial-gradient(#4338ca_1.5px,transparent_1.5px)] [background-size:8px_8px]",
    isDark: true,
  },
  {
    id: "abstract-charcoal",
    name: "Abstract Charcoal",
    description: "Minimalist dark slate texture",
    containerBg: "bg-[#111827]",
    patternCss: "bg-[radial-gradient(#4b5563_1.2px,transparent_1.2px)] [background-size:12px_12px] opacity-60",
    previewClass: "bg-[#111827] bg-[radial-gradient(#4b5563_1.2px,transparent_1.2px)] [background-size:8px_8px]",
    isDark: true,
  },
  {
    id: "default-light",
    name: "Default Light",
    description: "Classic light workspace canvas",
    containerBg: "bg-slate-100",
    patternCss: "bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]",
    previewClass: "bg-slate-100 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]",
    isDark: false,
  },
];

function getSmartReplies(lastMsg?: Message): string[] {
  if (!lastMsg) {
    return ["Sounds good! 👍", "Thanks for the update.", "I'll take a look now."];
  }

  if (lastMsg.type === "image") {
    return ["Great photo! 📷", "Thanks for sharing!", "Looks clear and sharp 👍"];
  }
  if (lastMsg.type === "location") {
    return ["On my way! 📍", "Got the location, thanks!", "See you there shortly! 🚗"];
  }
  if (lastMsg.type === "document") {
    return ["Received the document 📄", "I'll review this PDF now", "Thanks, downloading now!"];
  }
  if (lastMsg.type === "audio") {
    return ["Listening now 🎧", "Got your voice message!", "Sounds good, thanks for the audio."];
  }

  const text = (lastMsg.text || "").toLowerCase();

  if (
    text.includes("?") ||
    text.includes("when") ||
    text.includes("time") ||
    text.includes("available") ||
    text.includes("meet") ||
    text.includes("schedule")
  ) {
    return [
      "I'm available now 👍",
      "Let me check my schedule 📅",
      "How about later this afternoon?",
    ];
  }

  if (
    text.includes("status") ||
    text.includes("update") ||
    text.includes("progress") ||
    text.includes("how is")
  ) {
    return [
      "Everything is on track! 🚀",
      "Almost finished, sending soon.",
      "Working on it right now ⚡",
    ];
  }

  if (
    text.includes("thank") ||
    text.includes("thanks") ||
    text.includes("appreciation") ||
    text.includes("great") ||
    text.includes("awesome")
  ) {
    return [
      "You're very welcome! 😊",
      "Glad I could help!",
      "Anytime! Let me know if needed.",
    ];
  }

  if (
    text.includes("hi") ||
    text.includes("hello") ||
    text.includes("hey") ||
    text.includes("morning") ||
    text.includes("afternoon")
  ) {
    return [
      "Hey! How can I help today?",
      "Good morning! ☀️",
      "Hi there! All good on my end.",
    ];
  }

  if (
    text.includes("check") ||
    text.includes("review") ||
    text.includes("look") ||
    text.includes("see")
  ) {
    return [
      "On it right now! 👁️",
      "Looks good to me 👍",
      "I'll review and get back to you.",
    ];
  }

  if (
    text.includes("sorry") ||
    text.includes("delay") ||
    text.includes("issue") ||
    text.includes("bug")
  ) {
    return [
      "No problem at all!",
      "Thanks for letting me know.",
      "Let me know if you need assistance.",
    ];
  }

  return [
    "Sounds good! 👍",
    "Got it, thanks!",
    "I'll follow up shortly.",
  ];
}

function renderHighlightedText(text: string | undefined, query: string, isMe: boolean) {
  if (!text) return null;
  const trimmed = query.trim();
  if (!trimmed || trimmed.toLowerCase() === "starred" || trimmed.toLowerCase() === "star") {
    return text;
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));

  if (parts.length <= 1) return text;

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = part.toLowerCase() === trimmed.toLowerCase();
        if (isMatch) {
          return (
            <mark
              key={index}
              className={`rounded px-1 py-0.5 font-bold transition-colors ${
                isMe
                  ? "bg-amber-300 text-slate-950 shadow-2xs"
                  : "bg-amber-300 text-slate-950 shadow-2xs"
              }`}
            >
              {part}
            </mark>
          );
        }
        return part;
      })}
    </>
  );
}

const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];
const EXTENDED_EMOJIS = [
  "👍", "❤️", "😂", "😮", "😢", "🔥", "🎉", "🙏",
  "👏", "🚀", "💯", "😍", "🤩", "🤔", "👀", "🥳",
  "✨", "🤝", "💡", "✅", "❌", "👎", "😎", "🙌"
];

function groupReactions(
  reactions: { userId: string; emoji: string }[] = [],
  users: User[] = []
) {
  const map: { [emoji: string]: { userIds: string[]; userNames: string[] } } = {};

  reactions.forEach((r) => {
    if (!map[r.emoji]) {
      map[r.emoji] = { userIds: [], userNames: [] };
    }
    map[r.emoji].userIds.push(r.userId);

    const sender = users.find((u) => u.id === r.userId);
    const name = r.userId === "user-me" ? "You" : sender?.name || r.userId;
    map[r.emoji].userNames.push(name);
  });

  return Object.keys(map).map((emoji) => ({
    emoji,
    count: map[emoji].userIds.length,
    userIds: map[emoji].userIds,
    userNames: map[emoji].userNames,
  }));
}

function PollCard({ msg, isMe }: { msg: Message; isMe: boolean }) {
  const lines = msg.text.split("\n");
  const question = lines[0].replace("📊 POLL:", "").trim();
  const rawOptions = lines.slice(1).map((l) => l.replace(/^\d+\.\s*/, "").trim()).filter(Boolean);

  const [selectedOpt, setSelectedOpt] = useState<number | null>(() => {
    const saved = localStorage.getItem(`aether_poll_vote_${msg.id}`);
    return saved !== null ? parseInt(saved, 10) : null;
  });

  const handleVote = (optIdx: number) => {
    if (selectedOpt === optIdx) {
      setSelectedOpt(null);
      localStorage.removeItem(`aether_poll_vote_${msg.id}`);
    } else {
      setSelectedOpt(optIdx);
      localStorage.setItem(`aether_poll_vote_${msg.id}`, optIdx.toString());
    }
  };

  return (
    <div className={`p-3.5 rounded-xl border space-y-3 ${isMe ? "bg-white/10 border-white/20 text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}>
      <div className="flex items-center gap-2 border-b border-slate-200/40 pb-2">
        <BarChart2 className="w-4 h-4 text-indigo-500 shrink-0" />
        <h4 className="font-bold text-xs leading-snug">{question}</h4>
      </div>
      <div className="space-y-2">
        {rawOptions.map((opt, idx) => {
          const isVoted = selectedOpt === idx;
          return (
            <button
              key={idx}
              id={`poll-opt-${msg.id}-${idx}`}
              onClick={(e) => {
                e.stopPropagation();
                handleVote(idx);
              }}
              className={`w-full text-left p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                isVoted
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs scale-[1.01]"
                  : isMe
                  ? "bg-white/10 border-white/20 hover:bg-white/20 text-white"
                  : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isVoted ? "border-white bg-white text-indigo-600" : "border-slate-300"
                }`}>
                  {isVoted && <CheckCircle2 className="w-3.5 h-3.5 fill-current" />}
                </div>
                <span>{opt}</span>
              </div>
              {isVoted && <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-1.5 py-0.5 rounded">Voted</span>}
            </button>
          );
        })}
      </div>
      <p className="text-[10px] opacity-70 font-medium italic text-right">
        {selectedOpt !== null ? "Your vote is recorded" : "Tap an option to vote"}
      </p>
    </div>
  );
}

interface ChatAreaProps {
  chat: Chat | null;
  messages: Message[];
  users: User[];
  onSendMessage: (text: string, type: string, extra?: any) => void;
  onMessageAction: (messageId: string, action: string, extra?: any) => void;
  onOpenCallScreen: (receiverId: string, type: "voice" | "video") => void;
  onToggleAIAssistant: () => void;
  onReportMessage: (messageId: string, reason: string) => void;
  networkMode?: "online" | "poor" | "offline";
  onFlushQueue?: () => void;
}

export default function ChatArea({
  chat,
  messages,
  users,
  onSendMessage,
  onMessageAction,
  onOpenCallScreen,
  onToggleAIAssistant,
  onReportMessage,
  networkMode = "online",
  onFlushQueue,
}: ChatAreaProps) {
  const [inputText, setInputText] = useState(() => {
    return chat?.id ? localStorage.getItem(`aether_chat_draft_${chat.id}`) || "" : "";
  });
  const [replyingMessage, setReplyingMessage] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  // Sync draft from localStorage whenever active chat changes
  useEffect(() => {
    if (!chat?.id) {
      setInputText("");
      setEditingMessage(null);
      setReplyingMessage(null);
      return;
    }
    setEditingMessage(null);
    setReplyingMessage(null);
    const savedDraft = localStorage.getItem(`aether_chat_draft_${chat.id}`);
    setInputText(savedDraft || "");
  }, [chat?.id]);

  // Save/clear draft in localStorage whenever inputText updates (unless actively editing a message)
  useEffect(() => {
    if (!chat?.id || editingMessage) return;
    if (inputText.trim()) {
      localStorage.setItem(`aether_chat_draft_${chat.id}`, inputText);
    } else {
      localStorage.removeItem(`aether_chat_draft_${chat.id}`);
    }
  }, [inputText, chat?.id, editingMessage]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showBgSelector, setShowBgSelector] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [bgPatternId, setBgPatternId] = useState<string>(
    () => localStorage.getItem("aether_chat_bg") || "dark-dots"
  );
  const me = users.find((u) => u.id === "user-me");
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState<boolean>(() => {
    if (me?.readReceipts !== undefined) return me.readReceipts;
    const saved = localStorage.getItem("aether_read_receipts_enabled");
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    if (me?.readReceipts !== undefined) {
      setReadReceiptsEnabled(me.readReceipts);
    }
  }, [me?.readReceipts]);

  const handleToggleReadReceipts = () => {
    const nextVal = !readReceiptsEnabled;
    setReadReceiptsEnabled(nextVal);
    localStorage.setItem("aether_read_receipts_enabled", JSON.stringify(nextVal));
    fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ readReceipts: nextVal }),
    }).catch((err) => console.error("Error updating read receipts preference:", err));
  };
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [emojiPickerMsgId, setEmojiPickerMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [fabOpen, setFabOpen] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    const validQuestion = pollQuestion.trim();
    const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);

    if (!validQuestion || validOptions.length < 2) return;

    const pollText = `📊 POLL: ${validQuestion}\n` + validOptions.map((opt, i) => `${i + 1}. ${opt}`).join("\n");

    onSendMessage(pollText, "text");
    setShowPollModal(false);
    setPollQuestion("");
    setPollOptions(["", ""]);
  };

  const activePattern = BACKGROUND_PATTERNS.find((p) => p.id === bgPatternId) || BACKGROUND_PATTERNS[0];

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<any>(null);

  const handleExportChat = () => {
    if (!chat) return;
    const exportData = {
      chat: {
        id: chat.id,
        name: chat.name,
        type: chat.type,
        participants: chat.participants,
      },
      exportTimestamp: new Date().toISOString(),
      totalMessages: messages.length,
      messages: messages.map((msg) => ({
        id: msg.id,
        senderId: msg.senderId,
        text: msg.text,
        type: msg.type,
        timestamp: msg.timestamp,
        readStatus: msg.readStatus || msg.status,
        starred: msg.starred,
        pinned: msg.pinned,
        edited: msg.edited,
        mediaUrl: msg.mediaUrl,
        fileName: msg.fileName,
        fileSize: msg.fileSize,
        locationName: msg.locationName,
        reactions: msg.reactions,
        replyToId: msg.replyToId,
      })),
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    const safeName = chat.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    const filename = `${safeName}_chat_export_${Date.now()}.json`;
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setShowSettingsMenu(false);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chat?.typingUsers]);

  // Voice recording timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordSeconds((p) => p + 1);
      }, 1000);
    } else {
      clearInterval(recordingTimerRef.current);
      setRecordSeconds(0);
    }
    return () => clearInterval(recordingTimerRef.current);
  }, [isRecording]);

  if (!chat) {
    return (
      <div id="chat-area-empty" className="flex-1 flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-8 relative overflow-hidden">
        {/* Geometric Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />

        <div className="text-center space-y-3 max-w-sm z-10">
          <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-emerald-400 mx-auto shadow-sm">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">AYQENIX Chat AI</h3>
          <p className="text-xs leading-relaxed text-slate-500">
            Select an encrypted conversation stream from the sidebar, search global contacts, or start instant Internet messaging & HD calls.
          </p>
        </div>
      </div>
    );
  }

  const handleSend = () => {
    if (!inputText.trim()) return;
    if (editingMessage) {
      onMessageAction(editingMessage.id, "edit", { text: inputText });
      setEditingMessage(null);
    } else {
      onSendMessage(inputText, "text", { replyToId: replyingMessage?.id });
      setReplyingMessage(null);
    }
    if (chat?.id) {
      localStorage.removeItem(`aether_chat_draft_${chat.id}`);
    }
    setInputText("");
  };

  const lastReceivedMsg = [...messages].reverse().find((m) => m.senderId !== "user-me");

  const [dynamicSmartReplies, setDynamicSmartReplies] = useState<string[]>([]);
  const [isGeneratingSmartReplies, setIsGeneratingSmartReplies] = useState(false);
  const [smartReplySource, setSmartReplySource] = useState<"ai" | "rule">("rule");

  // AI Smart Reply Auto-Analysis Effect
  useEffect(() => {
    if (!lastReceivedMsg) {
      setDynamicSmartReplies([]);
      return;
    }

    // Set immediate rule-based fallbacks for zero latency UI
    const initialFallback = getSmartReplies(lastReceivedMsg);
    setDynamicSmartReplies(initialFallback);
    setSmartReplySource("rule");

    let isSubscribed = true;
    setIsGeneratingSmartReplies(true);

    fetch("/api/ai/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "smart-reply",
        text: lastReceivedMsg.text || `[${lastReceivedMsg.type}]`,
        chatId: chat.id,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!isSubscribed) return;
        if (Array.isArray(data.result) && data.result.length >= 3) {
          setDynamicSmartReplies(data.result.slice(0, 3));
          setSmartReplySource("ai");
        }
      })
      .catch((err) => console.error("AI Smart Reply API error:", err))
      .finally(() => {
        if (isSubscribed) setIsGeneratingSmartReplies(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [lastReceivedMsg?.id, chat.id]);

  const handleRegenerateSmartReplies = () => {
    if (!lastReceivedMsg) return;
    setIsGeneratingSmartReplies(true);

    fetch("/api/ai/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "smart-reply",
        text: lastReceivedMsg.text || `[${lastReceivedMsg.type}]`,
        chatId: chat.id,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.result) && data.result.length >= 3) {
          setDynamicSmartReplies(data.result.slice(0, 3));
          setSmartReplySource("ai");
        } else {
          setDynamicSmartReplies([
            "Understood, thanks for confirming! 👍",
            "Could you elaborate a bit more on that?",
            "Let's sync up on this shortly ⚡"
          ]);
        }
      })
      .catch(() => {
        setDynamicSmartReplies([
          "Acknowledged 👍",
          "Checking on this right now!",
          "Thanks for the update!"
        ]);
      })
      .finally(() => {
        setIsGeneratingSmartReplies(false);
      });
  };

  const handleTapSmartReply = (replyText: string) => {
    onSendMessage(replyText, "text", { replyToId: replyingMessage?.id });
    setReplyingMessage(null);
    if (chat?.id) {
      localStorage.removeItem(`aether_chat_draft_${chat.id}`);
    }
    setInputText("");
  };

  const handleFillSmartReply = (e: React.MouseEvent, replyText: string) => {
    e.stopPropagation();
    setInputText(replyText);
  };

  const handleTriggerAttachment = (type: "image" | "document" | "location" | "audio") => {
    setShowAttachments(false);
    if (type === "image") {
      onSendMessage("Shared image asset", "image", {
        mediaUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80",
        fileName: "prototype_metrics.png",
        fileSize: "1.2 MB",
      });
    } else if (type === "document") {
      onSendMessage("Shared architecture requirement note", "document", {
        fileName: "AETHER_ARCHITECTURE_SPECS.pdf",
        fileSize: "420 KB",
      });
    } else if (type === "location") {
      onSendMessage("Shared meeting coordination coordinates", "location", {
        latitude: 37.7749,
        longitude: -122.4194,
        locationName: "San Francisco Engineering Hub",
      });
    }
  };

  const startVoiceRecording = () => {
    setIsRecording(true);
  };

  const stopVoiceRecording = (dispatch: boolean) => {
    setIsRecording(false);
    if (dispatch) {
      onSendMessage("Dispatched audio brief note", "audio", {
        duration: `${Math.floor(recordSeconds / 60)}:${(recordSeconds % 60).toString().padStart(2, "0")}`,
        fileName: "voice_dispatch.mp3",
      });
    }
  };

  const getSenderName = (senderId: string) => {
    return users.find((u) => u.id === senderId)?.name || "Participant";
  };

  const getSenderColor = (senderId: string) => {
    return users.find((u) => u.id === senderId)?.avatarColor || "bg-slate-800";
  };

  const getOtherParticipantId = () => {
    return chat.participants.find((p) => p !== "user-me") || "user-gemini";
  };

  // Filter messages by search if open (supporting content, sender name, or date matching)
  const renderedMessages = messages.filter((msg) => {
    if (!chatSearchOpen || !chatSearchQuery.trim()) return true;
    const query = chatSearchQuery.toLowerCase();
    
    // 1. Match message contents
    const textMatch = msg.text?.toLowerCase().includes(query) || false;
    const fileNameMatch = msg.fileName?.toLowerCase().includes(query) || false;
    const locationMatch = msg.locationName?.toLowerCase().includes(query) || false;
    
    // 2. Match sender identity
    const senderName = getSenderName(msg.senderId).toLowerCase();
    const senderMatch = senderName.includes(query);
    
    // 3. Match date / timestamp
    const msgDate = new Date(msg.timestamp);
    const optionsFull: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const dateStrFull = msgDate.toLocaleDateString([], optionsFull).toLowerCase();
    const dateStrLocale = msgDate.toLocaleDateString().toLowerCase();
    const timeStrLocale = msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase();
    
    const dateMatch = dateStrFull.includes(query) || dateStrLocale.includes(query) || timeStrLocale.includes(query);
    
    const isStarredQuery = query === "starred" || query === "star";
    const starMatch = isStarredQuery && msg.starred;

    return textMatch || fileNameMatch || locationMatch || senderMatch || dateMatch || starMatch;
  });

  const emojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

  return (
    <div id="chat-area-container" className="flex-1 flex flex-col h-full bg-slate-50 relative">
      
      {/* Top chat area header */}
      <div className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-slate-200 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm ${chat.avatarColor || getSenderColor(getOtherParticipantId())}`}>
            {chat.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 leading-tight">{chat.name}</h3>
            {chat.typingUsers.length > 0 ? (
              <span className="text-[10px] text-emerald-500 font-bold animate-pulse block">typing...</span>
            ) : (
              <span className="text-[10px] text-slate-400 font-semibold block">Encrypted Channel active</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {chat.type === "one-to-one" && (
            <>
              <button
                id="voice-call-trigger-btn"
                onClick={() => onOpenCallScreen(getOtherParticipantId(), "voice")}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                title="Voice Call"
              >
                <Phone className="w-4.5 h-4.5" />
              </button>
              <button
                id="video-call-trigger-btn"
                onClick={() => onOpenCallScreen(getOtherParticipantId(), "video")}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                title="Video Call"
              >
                <Video className="w-4.5 h-4.5" />
              </button>
            </>
          )}

          <button
            id="chat-bg-pattern-toggle"
            onClick={() => {
              setShowBgSelector(!showBgSelector);
              if (chatSearchOpen) setChatSearchOpen(false);
            }}
            className={`p-2 rounded-lg transition ${showBgSelector ? "bg-slate-100 text-slate-900 ring-2 ring-indigo-500/30" : "text-slate-500 hover:bg-slate-100"}`}
            title="Chat Background Pattern"
          >
            <Palette className="w-4.5 h-4.5" />
          </button>

          <button
            id="chat-search-toggle"
            onClick={() => {
              setChatSearchOpen(!chatSearchOpen);
              if (showBgSelector) setShowBgSelector(false);
            }}
            className={`p-2 rounded-lg transition ${chatSearchOpen ? "bg-slate-100 text-slate-900 animate-pulse" : "text-slate-500 hover:bg-slate-100"}`}
            title="Search Messages"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          <button
            id="ai-assistant-panel-toggle"
            onClick={onToggleAIAssistant}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 hover:text-slate-900 transition flex items-center gap-1 text-xs font-bold"
            title="Toggle Gemini Assistant"
          >
            <Sparkles className="w-4.5 h-4.5 text-indigo-500" /> AI Assistant
          </button>

          {/* Settings / Options Menu Dropdown */}
          <div className="relative">
            <button
              id="chat-settings-menu-toggle"
              onClick={() => {
                setShowSettingsMenu(!showSettingsMenu);
                if (showBgSelector) setShowBgSelector(false);
                if (chatSearchOpen) setChatSearchOpen(false);
              }}
              className={`p-2 rounded-lg transition ${
                showSettingsMenu
                  ? "bg-slate-100 text-slate-900 ring-2 ring-indigo-500/30"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
              title="Chat Settings & Options"
            >
              <MoreVertical className="w-4.5 h-4.5" />
            </button>

            {showSettingsMenu && (
              <div
                id="chat-settings-dropdown-menu"
                className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-1.5 animate-fade-in"
              >
                <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Chat Settings
                </div>

                <button
                  id="export-chat-json-btn"
                  onClick={handleExportChat}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2.5 transition"
                >
                  <Download className="w-4 h-4 text-indigo-500" />
                  <div className="flex flex-col">
                    <span>Export Chat (JSON)</span>
                    <span className="text-[10px] text-slate-400 font-normal">Download full message archive</span>
                  </div>
                </button>

                <button
                  id="menu-bg-selector-btn"
                  onClick={() => {
                    setShowBgSelector(!showBgSelector);
                    setShowSettingsMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition"
                >
                  <Palette className="w-4 h-4 text-slate-500" />
                  <span>Change Background</span>
                </button>

                <button
                  id="menu-starred-filter-btn"
                  onClick={() => {
                    setChatSearchOpen(true);
                    setChatSearchQuery("starred");
                    setShowSettingsMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition"
                >
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span>Starred Messages</span>
                </button>

                <div className="px-3 py-1.5 border-t border-slate-100 mt-1 bg-slate-50/60 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-emerald-600" />
                  <span>Privacy</span>
                </div>

                <button
                  id="toggle-read-receipts-btn"
                  onClick={handleToggleReadReceipts}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between transition cursor-pointer"
                  title={readReceiptsEnabled ? "Click to disable read receipts" : "Click to enable read receipts"}
                >
                  <div className="flex items-center gap-2.5">
                    {readReceiptsEnabled ? (
                      <Eye className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div className="flex flex-col">
                      <span>Read Receipts</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {readReceiptsEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`w-8 h-4.5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out shrink-0 ${
                      readReceiptsEnabled ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                        readReceiptsEnabled ? "translate-x-3.5" : "translate-x-0"
                      }`}
                    />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Background Selector Bar */}
      {showBgSelector && (
        <ChatBackgroundSelector
          selectedPatternId={bgPatternId}
          onSelectPattern={(id) => {
            setBgPatternId(id);
            localStorage.setItem("aether_chat_bg", id);
          }}
          onClose={() => setShowBgSelector(false)}
        />
      )}

      {/* Inline Search Bar */}
      {chatSearchOpen && (
        <ChatSearch
          searchQuery={chatSearchQuery}
          onSearchQueryChange={setChatSearchQuery}
          onClose={() => setChatSearchOpen(false)}
          matchCount={renderedMessages.length}
        />
      )}

      {/* Messages Pane Container */}
      <div className={`flex-1 overflow-y-auto px-6 py-4 space-y-4 relative scrollbar-thin transition-colors duration-300 ${activePattern.containerBg}`}>
        {/* Wallpapers background textures */}
        <div className={`absolute inset-0 pointer-events-none transition-all duration-300 ${activePattern.patternCss}`} />

        {/* Queued Messages Sync Banner */}
        {messages.some((m) => m.status === "pending" || m.status === "queued" || m.status === "offline") && (
          <div className="relative z-10 p-3 bg-amber-500/15 border border-amber-500/40 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-amber-200 shadow-md backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
              <span className="truncate">
                {messages.filter((m) => m.status === "pending" || m.status === "queued" || m.status === "offline").length} message(s) queued due to poor network conditions.
              </span>
            </div>
            {onFlushQueue && (
              <button
                id="chat-flush-queue-banner-btn"
                onClick={onFlushQueue}
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold px-3 py-1 rounded-lg text-[10px] uppercase tracking-wider transition shrink-0 cursor-pointer shadow-2xs"
              >
                Flush & Deliver Now
              </button>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {renderedMessages.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-center py-24 text-slate-400 italic text-xs w-full"
            >
              {chatSearchQuery ? "No matching messages found." : "Handshake established. Begin safe chatting logs."}
            </motion.div>
          ) : (
            renderedMessages.map((msg) => {
              const isMe = msg.senderId === "user-me";
              const senderName = getSenderName(msg.senderId);
              const repliesTo = messages.find((m) => m.id === msg.replyToId);

              // Calculate whether read receipts preference is enabled for both sender and receiver(s)
              const senderUser = users.find((u) => u.id === msg.senderId) || (msg.senderId === "user-me" ? users.find((u) => u.id === "user-me") : null);
              const senderReadReceipts = senderUser ? senderUser.readReceipts !== false : true;

              let receiverReadReceipts = true;
              if (chat) {
                const otherParticipantIds = chat.participants.filter((p) => p !== msg.senderId);
                const receiverUsers = users.filter((u) => otherParticipantIds.includes(u.id));
                if (receiverUsers.length > 0) {
                  receiverReadReceipts = receiverUsers.every((u) => u.readReceipts !== false);
                }
              }
              const bothReadReceiptsEnabled = senderReadReceipts && receiverReadReceipts && readReceiptsEnabled;

              return (
                <motion.div
                  key={msg.id}
                  id={`message-bubble-${msg.id}`}
                  layout="position"
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"} relative group w-full`}
                  onMouseEnter={() => setHoveredMessageId(msg.id)}
                  onMouseLeave={() => setHoveredMessageId(null)}
                >
                {/* Bubble card */}
                <div className={`max-w-md rounded-2xl p-3.5 shadow-sm relative ${
                  isMe
                    ? activePattern.isDark
                      ? "bg-indigo-600 text-white rounded-tr-none border border-indigo-500/50 shadow-md"
                      : "bg-slate-900 text-white rounded-tr-none"
                    : activePattern.isDark
                      ? "bg-slate-900/95 text-slate-100 rounded-tl-none border border-slate-700/80 shadow-md"
                      : "bg-white text-slate-800 rounded-tl-none border border-slate-200/80"
                }`}>
                  
                  {/* Queued / Offline status banner inside message bubble */}
                  {isMe && (msg.status === "pending" || msg.status === "queued") && (
                    <div className="text-[10px] bg-amber-500/20 text-amber-200 border border-amber-500/30 p-2 rounded-lg mb-2 font-semibold flex items-center justify-between gap-2 shadow-2xs">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" /> Queued (Poor Network)</span>
                      <button
                        onClick={() => onMessageAction(msg.id, "sync")}
                        className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold px-2 py-0.5 rounded text-[9px] transition cursor-pointer"
                        title="Force sync message to server"
                      >
                        Retry Now
                      </button>
                    </div>
                  )}

                  {isMe && msg.status === "offline" && (
                    <div className="text-[10px] bg-rose-500/20 text-rose-200 border border-rose-500/30 p-2 rounded-lg mb-2 font-semibold flex items-center justify-between gap-2 shadow-2xs">
                      <span className="flex items-center gap-1.5"><WifiOff className="w-3.5 h-3.5 text-rose-400 shrink-0" /> Queued Offline</span>
                      <button
                        onClick={() => onMessageAction(msg.id, "sync")}
                        className="bg-rose-500 hover:bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded text-[9px] transition cursor-pointer"
                        title="Force sync message to server"
                      >
                        Deliver Now
                      </button>
                    </div>
                  )}

                  {/* Pinned label header */}
                  {msg.pinned && (
                    <div className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider mb-1 ${isMe ? "text-slate-300" : "text-slate-900"}`}>
                      <Pin className="w-3 h-3 fill-slate-400" /> Pinned Message
                    </div>
                  )}

                  {/* Group Participant Name eyebrow */}
                  {!isMe && chat.type === "group" && (
                    <span className="text-[10px] font-bold text-slate-900 block mb-1">
                      {senderName}
                    </span>
                  )}

                  {/* Nested Message Reply reference */}
                  {repliesTo && (
                    <div className={`text-[10px] border-l-2 p-2 rounded mb-2 font-medium truncate ${
                      isMe ? "bg-slate-800/80 border-slate-400 text-slate-200" : "bg-slate-50 border-slate-900 text-slate-600"
                    }`}>
                      <span className="font-bold block text-[9px] uppercase tracking-wider">
                        Replying to {getSenderName(repliesTo.senderId)}
                      </span>
                      {renderHighlightedText(repliesTo.text, chatSearchQuery, isMe)}
                    </div>
                  )}

                  {/* Text or Rich message content */}
                  <div className="text-xs leading-relaxed font-medium whitespace-pre-line break-words">
                    {msg.type === "text" && (
                      msg.text.startsWith("📊 POLL:") ? (
                        <PollCard msg={msg} isMe={isMe} />
                      ) : (
                        renderHighlightedText(msg.text, chatSearchQuery, isMe)
                      )
                    )}
                    
                    {msg.type === "image" && (
                      <div className="space-y-2">
                        <img
                          src={msg.mediaUrl}
                          alt="Shared Media"
                          referrerPolicy="no-referrer"
                          className="rounded-lg max-h-48 object-cover w-full"
                        />
                        <p className="font-semibold text-[11px] flex items-center gap-1">
                          <Image className="w-3.5 h-3.5" /> {renderHighlightedText(msg.fileName, chatSearchQuery, isMe)} ({msg.fileSize})
                        </p>
                      </div>
                    )}

                    {msg.type === "document" && (
                      <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${isMe ? "bg-white/10 border-white/20" : "bg-slate-50 border-slate-200"}`}>
                        <FileText className="w-8 h-8 text-indigo-500" />
                        <div>
                          <p className="font-bold text-[11px] truncate">{renderHighlightedText(msg.fileName, chatSearchQuery, isMe)}</p>
                          <span className="text-[10px] opacity-70">{msg.fileSize}</span>
                        </div>
                      </div>
                    )}

                    {msg.type === "location" && (
                      <div className="space-y-2">
                        <div className="h-28 w-full rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center relative overflow-hidden">
                          <MapPin className="w-7 h-7 text-red-500 animate-bounce" />
                        </div>
                        <p className="font-semibold text-[11px] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {renderHighlightedText(msg.locationName, chatSearchQuery, isMe)}
                        </p>
                      </div>
                    )}

                    {msg.type === "audio" && (
                      <div className={`flex items-center gap-3 p-2.5 rounded-lg border ${isMe ? "bg-white/10 border-white/10" : "bg-slate-50 border-slate-200"} text-slate-700`}>
                        <Mic className={`w-5 h-5 ${isMe ? "text-white" : "text-slate-900"}`} />
                        <div>
                          <p className={`font-bold text-[10px] ${isMe ? "text-white" : "text-slate-800"}`}>Simulated Audio Brief</p>
                          <span className={`text-[9px] ${isMe ? "text-slate-300" : "text-slate-500"}`}>Duration: {msg.duration || "0:12"}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bubble timestamp & metadata status */}
                  <div className="flex justify-end items-center gap-1.5 mt-2 text-[9px]">
                    <button
                      id={`star-bubble-toggle-${msg.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMessageAction(msg.id, "star");
                      }}
                      className={`p-0.5 rounded transition ${
                        msg.starred
                          ? "text-amber-400 opacity-100 hover:scale-110"
                          : "text-slate-400 opacity-0 group-hover:opacity-70 hover:opacity-100"
                      }`}
                      title={msg.starred ? "Unstar message" : "Star message"}
                    >
                      <Star className={`w-3 h-3 ${msg.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                    </button>

                    <div className="flex items-center gap-1 text-[9px]">
                      {msg.edited && <span className="opacity-60">Edited</span>}
                      <span className="opacity-60">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {isMe && (
                        <DeliveryStatusIndicator
                          status={msg.readStatus || msg.status}
                          readReceiptsEnabled={bothReadReceiptsEnabled}
                        />
                      )}
                    </div>
                  </div>

                  {/* Interactive Reactions strip & badges */}
                  <div className={`absolute -bottom-3 ${isMe ? "right-2" : "left-2"} flex items-center gap-1 z-20 flex-wrap max-w-[85%]`}>
                    {groupReactions(msg.reactions || [], users).map((group, idx) => {
                      const hasMe = group.userIds.includes("user-me");
                      return (
                        <button
                          key={idx}
                          id={`reaction-badge-${msg.id}-${group.emoji}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMessageAction(msg.id, "react", { emoji: group.emoji });
                          }}
                          className={`flex items-center gap-1 border rounded-full px-2 py-0.5 text-[11px] transition-all shadow-2xs font-semibold cursor-pointer ${
                            hasMe
                              ? "bg-indigo-600 text-white border-indigo-600 scale-105 ring-1 ring-indigo-400"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                          }`}
                          title={`${group.userNames.join(", ")} reacted with ${group.emoji}${hasMe ? " (Click to remove)" : " (Click to add)"}`}
                        >
                          <span>{group.emoji}</span>
                          {group.count > 1 && <span className="text-[10px] font-bold">{group.count}</span>}
                        </button>
                      );
                    })}

                    {msg.reactions && msg.reactions.length > 0 && (
                      <button
                        id={`add-reaction-strip-btn-${msg.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEmojiPickerMsgId(emojiPickerMsgId === msg.id ? null : msg.id);
                        }}
                        className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-full p-1 text-[10px] shadow-2xs transition active:scale-95 cursor-pointer"
                        title="Add reaction"
                      >
                        <Smile className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Emoji Picker Popover */}
                  {emojiPickerMsgId === msg.id && (
                    <div
                      id={`emoji-picker-popover-${msg.id}`}
                      className={`absolute z-30 bottom-8 ${isMe ? "right-0" : "left-0"} bg-white border border-slate-200 rounded-2xl shadow-xl p-3 w-64 animate-fade-in`}
                    >
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                          <Smile className="w-3.5 h-3.5 text-indigo-500" /> React to message
                        </span>
                        <button
                          onClick={() => setEmojiPickerMsgId(null)}
                          className="text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-6 gap-1.5 max-h-36 overflow-y-auto scrollbar-thin">
                        {EXTENDED_EMOJIS.map((em) => {
                          const myReaction = msg.reactions?.find((r) => r.userId === "user-me");
                          const isSelected = myReaction?.emoji === em;
                          return (
                            <button
                              key={em}
                              id={`picker-emoji-${msg.id}-${em}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onMessageAction(msg.id, "react", { emoji: em });
                                setEmojiPickerMsgId(null);
                              }}
                              className={`p-1.5 text-base rounded-xl hover:bg-indigo-50 hover:scale-125 transition flex items-center justify-center cursor-pointer ${
                                isSelected ? "bg-indigo-100 ring-2 ring-indigo-500 scale-110" : ""
                              }`}
                              title={isSelected ? `Remove ${em} reaction` : `React with ${em}`}
                            >
                              {em}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bubble action toolbars (visible on hover) */}
                {hoveredMessageId === msg.id && (
                  <div className={`absolute -top-7 z-20 flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-md transition-all ${
                    isMe ? "right-0" : "left-0"
                  }`}>
                    {/* Reactions buttons */}
                    <div className="flex items-center border-r border-neutral-200 pr-1.5 mr-1.5 gap-1">
                      {QUICK_EMOJIS.map((em) => {
                        const myReaction = msg.reactions?.find((r) => r.userId === "user-me");
                        const isSelected = myReaction?.emoji === em;
                        return (
                          <button
                            key={em}
                            id={`react-btn-${msg.id}-${em}`}
                            onClick={() => onMessageAction(msg.id, "react", { emoji: em })}
                            className={`hover:scale-125 transition text-xs p-0.5 rounded ${
                              isSelected ? "bg-indigo-100 ring-1 ring-indigo-400 scale-110" : ""
                            }`}
                            title={isSelected ? `Remove ${em} reaction` : `React with ${em}`}
                          >
                            {em}
                          </button>
                        );
                      })}
                      <button
                        id={`open-emoji-picker-btn-${msg.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEmojiPickerMsgId(emojiPickerMsgId === msg.id ? null : msg.id);
                        }}
                        className="p-0.5 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded transition"
                        title="More Reactions"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      id={`reply-btn-${msg.id}`}
                      onClick={() => setReplyingMessage(msg)}
                      className="p-1 hover:bg-slate-100 rounded text-neutral-500"
                      title="Reply"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </button>

                    <button
                      id={`star-btn-${msg.id}`}
                      onClick={() => onMessageAction(msg.id, "star")}
                      className={`p-1 hover:bg-slate-100 rounded transition ${msg.starred ? "text-amber-500 font-bold" : "text-slate-400 hover:text-slate-600"}`}
                      title={msg.starred ? "Unstar Message" : "Star Message"}
                    >
                      <Star className={`w-3.5 h-3.5 ${msg.starred ? "fill-amber-400 text-amber-500" : ""}`} />
                    </button>

                    <button
                      id={`pin-btn-${msg.id}`}
                      onClick={() => onMessageAction(msg.id, "pin")}
                      className={`p-1 hover:bg-slate-100 rounded ${msg.pinned ? "text-slate-900 font-bold" : "text-slate-400"}`}
                      title="Pin"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>

                    {isMe && (
                      <>
                        <button
                          id={`edit-btn-${msg.id}`}
                          onClick={() => {
                            setEditingMessage(msg);
                            setInputText(msg.text);
                          }}
                          className="p-1 hover:bg-slate-100 rounded text-slate-500"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`delete-btn-${msg.id}`}
                          onClick={() => onMessageAction(msg.id, "delete")}
                          className="p-1 hover:bg-slate-100 rounded text-rose-500"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {!isMe && (
                      <button
                        id={`report-btn-${msg.id}`}
                        onClick={() => {
                          const reason = prompt("Select or type violation reason (e.g., Spam, Abuse, Corporate Secrets Leak, Harassment):");
                          if (reason) {
                            onReportMessage(msg.id, reason);
                          }
                        }}
                        className="p-1 hover:bg-rose-50 rounded text-rose-500 transition-colors"
                        title="Report Spam/Violation"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })
        )}
        </AnimatePresence>
        {/* Floating Action Button (FAB) for Quick Actions */}
        <div className="sticky bottom-4 right-4 z-30 flex flex-col items-end gap-2 float-right clear-both my-2 pointer-events-auto">
          <AnimatePresence>
            {fabOpen && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col items-end gap-2 mb-1"
              >
                {/* Quick Action: Create Poll */}
                <button
                  id="fab-action-poll"
                  onClick={() => {
                    setShowPollModal(true);
                    setFabOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 rounded-full shadow-lg text-xs font-semibold transition active:scale-95 group cursor-pointer"
                >
                  <span className="text-slate-700 group-hover:text-indigo-600 transition">Create Poll</span>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                </button>

                {/* Quick Action: Voice Brief */}
                <button
                  id="fab-action-voice"
                  onClick={() => {
                    startVoiceRecording();
                    setFabOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 rounded-full shadow-lg text-xs font-semibold transition active:scale-95 group cursor-pointer"
                >
                  <span className="text-slate-700 group-hover:text-rose-600 transition">Voice Brief</span>
                  <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-600 group-hover:text-white transition">
                    <Mic className="w-4 h-4" />
                  </div>
                </button>

                {/* Quick Action: Attach Media */}
                <button
                  id="fab-action-media"
                  onClick={() => {
                    handleTriggerAttachment("image");
                    setFabOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 rounded-full shadow-lg text-xs font-semibold transition active:scale-95 group cursor-pointer"
                >
                  <span className="text-slate-700 group-hover:text-emerald-600 transition">Attach Media</span>
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition">
                    <Image className="w-4 h-4" />
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FAB Toggle Button */}
          <button
            id="chat-fab-toggle-btn"
            onClick={() => setFabOpen(!fabOpen)}
            className={`w-11 h-11 rounded-full text-white shadow-xl flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer ${
              fabOpen
                ? "bg-slate-900 rotate-45 hover:bg-slate-800 ring-2 ring-slate-400/50"
                : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105"
            }`}
            title={fabOpen ? "Close quick actions" : "Quick actions menu"}
          >
            <Plus className="w-5 h-5 transition-transform duration-200" />
          </button>
        </div>

        <div ref={messagesEndRef} />
      </div>

      {/* Composition Footer Area */}
      <div className="bg-white border-t border-slate-200 px-6 py-4.5 z-10 flex flex-col gap-3">
        
        {/* AI-Powered Smart Replies Suggestions Row */}
        {lastReceivedMsg && dynamicSmartReplies.length > 0 && !editingMessage && (
          <div id="smart-replies-container" className="flex flex-col gap-1.5 animate-fade-in bg-slate-50/80 p-2 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100 shadow-2xs">
                  {isGeneratingSmartReplies ? (
                    <Loader2 className="w-3 h-3 text-indigo-500 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
                  )}
                  <span>AI Smart Replies</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                    smartReplySource === "ai"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-slate-200 text-slate-700"
                  }`}>
                    {smartReplySource === "ai" ? "Gemini 3.6 AI" : "Context Engine"}
                  </span>
                </div>

                <span className="text-[10px] text-slate-600 font-medium truncate max-w-[220px] hidden sm:inline-block">
                  Analyzing: &ldquo;{lastReceivedMsg.text ? (lastReceivedMsg.text.length > 25 ? `${lastReceivedMsg.text.slice(0, 25)}...` : lastReceivedMsg.text) : `[${lastReceivedMsg.type}]`}&rdquo;
                </span>
              </div>

              <button
                id="regenerate-smart-replies-btn"
                onClick={handleRegenerateSmartReplies}
                disabled={isGeneratingSmartReplies}
                className="flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-indigo-600 hover:bg-slate-200/70 px-2 py-0.5 rounded-lg transition-all duration-150 disabled:opacity-50 cursor-pointer"
                title="Regenerate context-aware AI smart replies"
              >
                <RotateCw className={`w-3 h-3 ${isGeneratingSmartReplies ? "animate-spin text-indigo-600" : ""}`} />
                <span className="hidden sm:inline">Regenerate</span>
              </button>
            </div>

            <div id="smart-replies-row" className="flex items-center gap-2 overflow-x-auto pb-0.5 pt-0.5 scrollbar-none">
              {dynamicSmartReplies.map((reply, idx) => (
                <div
                  key={idx}
                  id={`smart-reply-wrapper-${idx}`}
                  className="group relative shrink-0 flex items-center bg-white hover:bg-indigo-600 hover:text-white border border-slate-200/90 hover:border-indigo-600 rounded-xl transition-all duration-150 shadow-2xs overflow-hidden"
                >
                  <button
                    id={`smart-reply-pill-${idx}`}
                    onClick={() => handleTapSmartReply(reply)}
                    className="text-xs font-semibold text-slate-800 group-hover:text-white px-3 py-1.5 transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="Tap to send instantly"
                  >
                    <span>{reply}</span>
                  </button>

                  <button
                    id={`fill-smart-reply-${idx}`}
                    onClick={(e) => handleFillSmartReply(e, reply)}
                    className="pr-2.5 pl-1.5 py-1.5 text-slate-400 group-hover:text-indigo-100 hover:text-white border-l border-slate-100 group-hover:border-indigo-500/50 transition-colors cursor-pointer"
                    title="Insert reply into composer to edit before sending"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reply indicator banner */}
        {replyingMessage && (
          <div className="flex items-center justify-between bg-slate-50 border-l-4 border-slate-900 p-2.5 rounded-r-lg text-xs font-semibold animate-fade-in">
            <div className="truncate">
              <span className="block text-[10px] text-slate-600 font-bold uppercase tracking-wider">REPLYING REFERENCE</span>
              <span className="text-slate-500 truncate">{replyingMessage.text}</span>
            </div>
            <button id="cancel-reply-btn" onClick={() => setReplyingMessage(null)} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Edit indicator banner */}
        {editingMessage && (
          <div className="flex items-center justify-between bg-slate-50 border-l-4 border-slate-900 p-2.5 rounded-r-lg text-xs font-semibold animate-fade-in">
            <div className="truncate">
              <span className="block text-[10px] text-slate-600 font-bold uppercase tracking-wider">EDITING MESSAGE</span>
              <span className="text-slate-500 truncate">{editingMessage.text}</span>
            </div>
            <button
              id="cancel-edit-btn"
              onClick={() => {
                setEditingMessage(null);
                const draft = chat?.id ? localStorage.getItem(`aether_chat_draft_${chat.id}`) || "" : "";
                setInputText(draft);
              }}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Draft auto-saved notification banner */}
        {inputText.trim() && !editingMessage && (
          <div id="draft-saved-indicator" className="flex items-center justify-between bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-900 animate-fade-in shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[11px]">Unsent draft saved for this chat</span>
            </div>
            <button
              id="discard-draft-btn"
              onClick={() => {
                if (chat?.id) localStorage.removeItem(`aether_chat_draft_${chat.id}`);
                setInputText("");
              }}
              className="text-amber-700 hover:text-amber-950 text-[10px] font-bold uppercase tracking-wide hover:underline cursor-pointer"
              title="Discard draft message"
            >
              Discard Draft
            </button>
          </div>
        )}

        {/* Input panel bar */}
        <div className="flex items-center gap-3 relative">
          
          {/* Audio recording banner */}
          {isRecording ? (
            <div className="flex-1 bg-slate-100 text-slate-800 border border-slate-200 px-4 py-2.5 rounded-xl flex items-center justify-between font-semibold animate-pulse text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block" /> Recording Audio Brief ({recordSeconds}s)
              </div>
              <div className="flex gap-2">
                <button
                  id="cancel-voice-btn"
                  onClick={() => stopVoiceRecording(false)}
                  className="px-3 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-lg text-[10px]"
                >
                  Discard
                </button>
                <button
                  id="submit-voice-btn"
                  onClick={() => stopVoiceRecording(true)}
                  className="px-3 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-[10px]"
                >
                  Dispatch
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Attachments dropdown trigger */}
              <div className="relative">
                <button
                  id="attachments-dropdown-trigger"
                  onClick={() => setShowAttachments(!showAttachments)}
                  className={`p-2.5 rounded-lg transition ${showAttachments ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-100"}`}
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                {/* Attachments Panel dropdown card */}
                {showAttachments && (
                  <div className="absolute bottom-12 left-0 bg-white border border-slate-200 rounded-2xl p-2 shadow-lg flex flex-col gap-1 z-30 min-w-[140px] animate-slide-up">
                    <button
                      id="attach-image"
                      onClick={() => handleTriggerAttachment("image")}
                      className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
                    >
                      <Image className="w-4 h-4 text-slate-900" /> Share Image
                    </button>
                    <button
                      id="attach-doc"
                      onClick={() => handleTriggerAttachment("document")}
                      className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
                    >
                      <FileText className="w-4 h-4 text-indigo-500" /> Share Doc PDF
                    </button>
                    <button
                      id="attach-location"
                      onClick={() => handleTriggerAttachment("location")}
                      className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition"
                    >
                      <MapPin className="w-4 h-4 text-red-500" /> Share Location
                    </button>
                  </div>
                )}
              </div>

              {/* Main Text Area input */}
              <input
                id="message-composer-input"
                type="text"
                placeholder={editingMessage ? "Apply your edits..." : "Type secure messages here..."}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSend();
                }}
                className="flex-1 bg-slate-50 text-xs border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-slate-400 transition shadow-inner font-medium"
              />

              {/* Voice Note Trigger button */}
              <button
                id="voice-recording-btn"
                onClick={startVoiceRecording}
                className="p-2.5 rounded-lg text-slate-400 hover:bg-slate-100 transition"
                title="Record Audio Note"
              >
                <Mic className="w-5 h-5" />
              </button>

              {/* Submit message button */}
              <button
                id="message-submit-btn"
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="p-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl shadow-sm transition"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </>
          )}

        </div>
      </div>

      {/* Poll Creation Overlay Modal */}
      <AnimatePresence>
        {showPollModal && (
          <div
            id="poll-creation-modal-backdrop"
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setShowPollModal(false)}
          >
            <motion.div
              id="poll-creation-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <BarChart2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">Create a Quick Poll</h3>
                    <p className="text-[11px] text-slate-500 font-medium">Gather feedback instantly from this chat</p>
                  </div>
                </div>
                <button
                  id="close-poll-modal-btn"
                  onClick={() => setShowPollModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreatePoll} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Poll Question
                  </label>
                  <input
                    id="poll-question-input"
                    type="text"
                    required
                    placeholder="e.g. Which design spec should we approve?"
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Poll Options
                  </label>
                  <div className="space-y-2">
                    {pollOptions.map((option, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 w-4 text-center">{idx + 1}.</span>
                        <input
                          id={`poll-option-input-${idx}`}
                          type="text"
                          required
                          placeholder={`Option ${idx + 1}`}
                          value={option}
                          onChange={(e) => {
                            const updated = [...pollOptions];
                            updated[idx] = e.target.value;
                            setPollOptions(updated);
                          }}
                          className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                        />
                        {pollOptions.length > 2 && (
                          <button
                            type="button"
                            id={`remove-poll-option-${idx}`}
                            onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {pollOptions.length < 5 && (
                    <button
                      type="button"
                      id="add-poll-option-btn"
                      onClick={() => setPollOptions([...pollOptions, ""])}
                      className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add another option
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    id="cancel-poll-btn"
                    onClick={() => setShowPollModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="submit-poll-btn"
                    disabled={!pollQuestion.trim() || pollOptions.map((o) => o.trim()).filter(Boolean).length < 2}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white shadow-md transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Launch Poll
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ChatSearchProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  onClose: () => void;
  matchCount: number;
}

function ChatSearch({ searchQuery, onSearchQueryChange, onClose, matchCount }: ChatSearchProps) {
  return (
    <div id="inline-search-bar" className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center gap-3 animate-slide-down">
      <Search className="w-4.5 h-4.5 text-slate-400" />
      <input
        id="chat-message-search-input"
        type="text"
        placeholder="Search message text, sender name, or date (e.g., 'Sarah', 'July 21', 'pdf')..."
        value={searchQuery}
        onChange={(e) => onSearchQueryChange(e.target.value)}
        className="flex-1 bg-slate-50 text-xs border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none"
      />
      {searchQuery.trim() && (
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[10px] bg-[#25D366]/10 text-[#25D366] px-2.5 py-1 rounded-full font-bold">
            {matchCount} {matchCount === 1 ? "match" : "matches"}
          </span>
          {searchQuery.trim().toLowerCase() !== "starred" && searchQuery.trim().toLowerCase() !== "star" && (
            <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-semibold hidden sm:inline-flex items-center gap-1">
              Highlighted
            </span>
          )}
        </div>
      )}
      <button
        id="chat-search-close"
        onClick={() => {
          onSearchQueryChange("");
          onClose();
        }}
        className="text-xs text-slate-400 hover:text-slate-700 font-bold"
      >
        Cancel
      </button>
    </div>
  );
}

function DeliveryStatusIndicator({
  status,
  readReceiptsEnabled = true,
}: {
  status?: "sending" | "sent" | "delivered" | "read" | "pending" | "queued" | "offline";
  readReceiptsEnabled?: boolean;
}) {
  let currentStatus = status || "sent";
  if (!readReceiptsEnabled && currentStatus === "read") {
    currentStatus = "delivered";
  }

  switch (currentStatus) {
    case "pending":
    case "queued":
      return (
        <span className="flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider shadow-2xs" title="Pending: Queued due to poor network conditions">
          <Clock className="w-2.5 h-2.5 text-amber-400 animate-pulse" /> Pending
        </span>
      );
    case "offline":
      return (
        <span className="flex items-center gap-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider shadow-2xs" title="Offline: Queued locally until internet reconnects">
          <WifiOff className="w-2.5 h-2.5 text-rose-400" /> Offline
        </span>
      );
    case "sending":
      return (
        <span className="flex items-center gap-0.5 text-slate-400 opacity-80" title="Sending...">
          <Clock className="w-3 h-3 animate-spin" />
        </span>
      );
    case "read":
      return (
        <span className="flex items-center gap-0.5 text-sky-400" title="Read">
          <CheckCheck className="w-3.5 h-3.5 stroke-[2.5] text-sky-400" />
        </span>
      );
    case "sent":
    case "delivered":
    default:
      return (
        <span className="flex items-center gap-0.5 text-slate-400 opacity-80" title={currentStatus === "delivered" ? "Delivered" : "Sent"}>
          <CheckCheck className="w-3.5 h-3.5" />
        </span>
      );
  }
}

interface ChatBackgroundSelectorProps {
  selectedPatternId: string;
  onSelectPattern: (id: string) => void;
  onClose: () => void;
}

function ChatBackgroundSelector({ selectedPatternId, onSelectPattern, onClose }: ChatBackgroundSelectorProps) {
  return (
    <div id="chat-background-selector-bar" className="bg-white border-b border-slate-200 px-6 py-3.5 animate-slide-down shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Custom Chat Background
          </h4>
          <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
            Abstract Dark & Light Patterns
          </span>
        </div>
        <button
          id="chat-bg-selector-close"
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-slate-700 font-bold p-1 rounded hover:bg-slate-100 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        {BACKGROUND_PATTERNS.map((pattern) => {
          const isSelected = pattern.id === selectedPatternId;
          return (
            <button
              key={pattern.id}
              id={`bg-pattern-opt-${pattern.id}`}
              onClick={() => onSelectPattern(pattern.id)}
              className={`flex flex-col items-start text-left p-2 rounded-xl border transition relative overflow-hidden group ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50"
              }`}
            >
              {/* Pattern Thumbnail Box */}
              <div className={`w-full h-12 rounded-lg mb-2 relative overflow-hidden border ${pattern.isDark ? "border-slate-800" : "border-slate-200"} ${pattern.previewClass}`}>
                {isSelected && (
                  <div className="absolute top-1 right-1 bg-indigo-600 text-white p-0.5 rounded-full shadow">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </div>

              <span className={`text-xs font-bold truncate w-full ${isSelected ? "text-indigo-900" : "text-slate-800"}`}>
                {pattern.name}
              </span>
              <span className="text-[9px] text-slate-400 line-clamp-1">
                {pattern.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
