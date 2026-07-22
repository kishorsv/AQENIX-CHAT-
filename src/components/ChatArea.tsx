import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Video, Search, Sparkles, Send, Paperclip, Smile, Image, MapPin, FileText, Star, Pin, CornerDownLeft, MoreVertical, Trash2, Edit3, Mic, X, CheckCheck, ShieldAlert } from "lucide-react";
import { Chat, Message, User } from "../types";

interface ChatAreaProps {
  chat: Chat | null;
  messages: Message[];
  users: User[];
  onSendMessage: (text: string, type: string, extra?: any) => void;
  onMessageAction: (messageId: string, action: string, extra?: any) => void;
  onOpenCallScreen: (receiverId: string, type: "voice" | "video") => void;
  onToggleAIAssistant: () => void;
  onReportMessage: (messageId: string, reason: string) => void;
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
}: ChatAreaProps) {
  const [inputText, setInputText] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [replyingMessage, setReplyingMessage] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<any>(null);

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
          <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Aether Enterprise Workspace</h3>
          <p className="text-xs leading-relaxed text-slate-500">
            Select an encrypted conversation stream from the sidebar directory, or sync new developer lines to begin instant real-time messaging.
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
    setInputText("");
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
    
    return textMatch || fileNameMatch || locationMatch || senderMatch || dateMatch;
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
            id="chat-search-toggle"
            onClick={() => setChatSearchOpen(!chatSearchOpen)}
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
        </div>
      </div>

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
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-slate-100 relative scrollbar-thin">
        {/* Wallpapers background textures */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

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
                  isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-800 rounded-tl-none border border-slate-200/80"
                }`}>
                  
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
                      {repliesTo.text}
                    </div>
                  )}

                  {/* Text or Rich message content */}
                  <div className="text-xs leading-relaxed font-medium whitespace-pre-line break-words">
                    {msg.type === "text" && msg.text}
                    
                    {msg.type === "image" && (
                      <div className="space-y-2">
                        <img
                          src={msg.mediaUrl}
                          alt="Shared Media"
                          referrerPolicy="no-referrer"
                          className="rounded-lg max-h-48 object-cover w-full"
                        />
                        <p className="font-semibold text-[11px] flex items-center gap-1">
                          <Image className="w-3.5 h-3.5" /> {msg.fileName} ({msg.fileSize})
                        </p>
                      </div>
                    )}

                    {msg.type === "document" && (
                      <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${isMe ? "bg-white/10 border-white/20" : "bg-slate-50 border-slate-200"}`}>
                        <FileText className="w-8 h-8 text-indigo-500" />
                        <div>
                          <p className="font-bold text-[11px] truncate">{msg.fileName}</p>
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
                          <MapPin className="w-3.5 h-3.5" /> {msg.locationName}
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
                  <div className="flex justify-end items-center gap-1.5 mt-2 text-[9px] opacity-60">
                    {msg.edited && <span>Edited</span>}
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    {isMe && <CheckCheck className="w-3.5 h-3.5 text-slate-400" />}
                  </div>

                  {/* Reactions strip */}
                  {msg.reactions.length > 0 && (
                    <div className="absolute -bottom-2.5 right-2 flex gap-0.5 bg-white border border-slate-200/80 rounded-full px-1.5 py-0.5 shadow-sm text-[10px] z-10">
                      {msg.reactions.map((r, idx) => (
                        <span key={idx} title={getSenderName(r.userId)}>
                          {r.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bubble action toolbars (visible on hover) */}
                {hoveredMessageId === msg.id && (
                  <div className={`absolute -top-7 z-20 flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-md transition-all ${
                    isMe ? "right-0" : "left-0"
                  }`}>
                    {/* Reactions buttons */}
                    <div className="flex border-r border-neutral-200 pr-1.5 mr-1.5 gap-1">
                      {emojis.map((em) => (
                        <button
                          key={em}
                          id={`react-btn-${msg.id}-${em}`}
                          onClick={() => onMessageAction(msg.id, "react", { emoji: em })}
                          className="hover:scale-125 transition text-xs"
                        >
                          {em}
                        </button>
                      ))}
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
                      className={`p-1 hover:bg-slate-100 rounded ${msg.starred ? "text-amber-500" : "text-slate-400"}`}
                      title="Star"
                    >
                      <Star className="w-3.5 h-3.5" />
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
        <div ref={messagesEndRef} />
      </div>

      {/* Composition Footer Area */}
      <div className="bg-white border-t border-slate-200 px-6 py-4.5 z-10 flex flex-col gap-3">
        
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
              <span className="block text-[10px] text-slate-600 font-bold uppercase tracking-wider">EDITING DRAFT</span>
              <span className="text-slate-500 truncate">{editingMessage.text}</span>
            </div>
            <button id="cancel-edit-btn" onClick={() => { setEditingMessage(null); setInputText(""); }} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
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
        <span className="text-[10px] bg-[#25D366]/10 text-[#25D366] px-2.5 py-1 rounded-full font-bold flex-shrink-0">
          {matchCount} {matchCount === 1 ? "match" : "matches"}
        </span>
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
