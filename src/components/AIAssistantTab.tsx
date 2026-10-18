import React, { useState } from "react";
import { Sparkles, Languages, CheckSquare, RefreshCw, Send, Clipboard, FileText, ChevronRight } from "lucide-react";
import { Chat } from "../types";

interface AIAssistantTabProps {
  activeChat: Chat | null;
  onSendText: (text: string) => void;
}

export default function AIAssistantTab({ activeChat, onSendText }: AIAssistantTabProps) {
  const [summary, setSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [draftText, setDraftText] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [targetLang, setTargetLang] = useState("Spanish");
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);

  const handleFetchSummary = async () => {
    if (!activeChat) return;
    setLoadingSummary(true);
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: activeChat.id }),
      });
      const data = await res.json();
      setSummary(data.summary);
    } catch {
      setSummary("Failed to fetch brief summary. Please check your AI service credentials.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleAiAction = async (action: "translate" | "rewrite" | "grammar") => {
    if (!draftText.trim()) return;
    setLoadingAi(true);
    setAiResult("");
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, text: draftText, targetLang }),
      });
      const data = await res.json();
      setAiResult(data.result);
    } catch {
      setAiResult("Assistant failed to process request.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleFetchSmartReplies = async () => {
    if (!activeChat) return;
    setLoadingReplies(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "smart-reply", chatId: activeChat.id }),
      });
      const data = await res.json();
      if (Array.isArray(data.result)) {
        setSmartReplies(data.result);
      } else {
        setSmartReplies(["Sounds good!", "I will review this.", "Let me check with the team."]);
      }
    } catch {
      setSmartReplies(["Got it, thanks!", "Let's review this tomorrow.", "On it now!"]);
    } finally {
      setLoadingReplies(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div id="ai-assistant-container" className="flex flex-col h-full bg-[#0C1020] border-l border-[#293047] text-[#F4F3FA]">
      
      {/* Tab Header Banner */}
      <div className="p-4 border-b border-[#293047] bg-[#0C1020] flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] flex items-center justify-center text-white shadow-lg shadow-[#7629E8]/30 shrink-0">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-[#F4F3FA] text-sm tracking-tight">AYQENIX Intelligence</h3>
          <p className="text-[10px] text-[#A4A8BB] font-medium">Real-time translation, summarization & smart drafts</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin bg-[#080B16]">
        
        {/* Chat briefing summarizer */}
        <div className="bg-[#171B2B] rounded-xl p-4 border border-[#293047] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[#F4F3FA] flex items-center gap-1.5 uppercase tracking-wider">
              <FileText className="w-4 h-4 text-[#9B5CFF]" /> Chat Briefing Summary
            </h4>
            {activeChat ? (
              <button
                id="ai-summary-btn"
                onClick={handleFetchSummary}
                disabled={loadingSummary}
                className="text-xs text-[#9B5CFF] hover:text-white font-bold flex items-center gap-1 transition cursor-pointer"
              >
                {loadingSummary ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <>Compile Summary</>
                )}
              </button>
            ) : null}
          </div>

          {activeChat ? (
            <div>
              {summary ? (
                <div className="text-xs text-[#F4F3FA] leading-relaxed bg-[#0D1426] border border-[#293047] p-3 rounded-lg max-h-48 overflow-y-auto font-medium whitespace-pre-line animate-fade-in shadow-inner">
                  {summary}
                </div>
              ) : (
                <p className="text-xs text-[#A4A8BB] italic">Click Compile to summarize the last 20 messages in this conversation.</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#A4A8BB] italic">Select an active chat conversation to compile summaries.</p>
          )}
        </div>

        {/* Smart contextual fast-clicks */}
        {activeChat ? (
          <div className="bg-[#171B2B] rounded-xl p-4 border border-[#293047] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#F4F3FA] flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-emerald-400" /> Contextual Smart Replies
              </h4>
              <button
                id="ai-replies-btn"
                onClick={handleFetchSmartReplies}
                disabled={loadingReplies}
                className="text-xs text-[#9B5CFF] hover:text-white font-bold flex items-center gap-1 transition cursor-pointer"
              >
                {loadingReplies ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <>Draft Suggestions</>
                )}
              </button>
            </div>

            <div className="space-y-2">
              {smartReplies.length > 0 ? (
                smartReplies.map((reply, i) => (
                  <button
                    key={i}
                    id={`smart-reply-option-${i}`}
                    onClick={() => {
                      onSendText(reply);
                      setSmartReplies([]);
                    }}
                    className="w-full text-left px-3 py-2 bg-[#0D1426] hover:bg-[#1e2438] hover:border-[#9B5CFF]/40 text-xs font-medium text-[#F4F3FA] rounded-lg border border-[#293047] flex items-center justify-between group transition shadow-sm cursor-pointer"
                  >
                    <span className="truncate">{reply}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#A4A8BB] group-hover:text-white group-hover:translate-x-0.5 transition" />
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#A4A8BB] italic">Click Draft to analyze recent conversation metrics and fetch smart responses.</p>
              )}
            </div>
          </div>
        ) : null}

        {/* Enterprise drafts rewriter / Translate */}
        <div className="bg-[#171B2B] rounded-xl p-4 border border-[#293047] shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-[#F4F3FA] flex items-center gap-1.5 uppercase tracking-wider">
            <Languages className="w-4 h-4 text-sky-400" /> Draft Assistant Playground
          </h4>

          <div className="space-y-3">
            <textarea
              id="ai-draft-input"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Type your loose draft response here..."
              className="w-full bg-[#0D1426] text-[#F4F3FA] placeholder-[#A4A8BB] text-xs border border-[#293047] rounded-lg p-3 focus:outline-none focus:border-[#9B5CFF] transition shadow-inner h-24 resize-none"
            />

            {/* Translation targets */}
            <div className="flex gap-2 items-center justify-between">
              <span className="text-[10px] font-semibold text-[#A4A8BB] uppercase tracking-wider">Target Language</span>
              <select
                id="lang-target-selector"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-[#0D1426] border border-[#293047] rounded-lg px-2.5 py-1 text-xs text-[#F4F3FA] focus:outline-none font-medium"
              >
                {["Spanish", "Japanese", "German", "Hindi", "French", "Arabic"].map((lang) => (
                  <option key={lang} value={lang} className="bg-[#0D1426] text-[#F4F3FA]">
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                id="ai-action-translate"
                onClick={() => handleAiAction("translate")}
                disabled={loadingAi || !draftText.trim()}
                className="py-2 bg-[#0D1426] hover:bg-[#1e2438] disabled:opacity-50 text-[10px] font-bold border border-[#293047] rounded-lg text-[#F4F3FA] flex flex-col items-center justify-center gap-1 transition shadow-sm cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-sky-400" /> Translate
              </button>

              <button
                id="ai-action-rewrite"
                onClick={() => handleAiAction("rewrite")}
                disabled={loadingAi || !draftText.trim()}
                className="py-2 bg-[#0D1426] hover:bg-[#1e2438] disabled:opacity-50 text-[10px] font-bold border border-[#293047] rounded-lg text-[#F4F3FA] flex flex-col items-center justify-center gap-1 transition shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#9B5CFF]" /> Business
              </button>

              <button
                id="ai-action-grammar"
                onClick={() => handleAiAction("grammar")}
                disabled={loadingAi || !draftText.trim()}
                className="py-2 bg-[#0D1426] hover:bg-[#1e2438] disabled:opacity-50 text-[10px] font-bold border border-[#293047] rounded-lg text-[#F4F3FA] flex flex-col items-center justify-center gap-1 transition shadow-sm cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> Grammar
              </button>
            </div>
          </div>

          {/* AI Result Area */}
          {loadingAi ? (
            <div className="flex items-center justify-center py-4">
              <RefreshCw className="w-5 h-5 text-[#9B5CFF] animate-spin" />
            </div>
          ) : aiResult ? (
            <div className="p-3 bg-[#0D1426] border border-[#293047] rounded-lg text-xs leading-relaxed text-[#F4F3FA] font-medium space-y-3 relative shadow-inner animate-fade-in">
              <p>{aiResult}</p>
              
              <div className="flex gap-2 justify-end border-t border-[#293047] pt-2">
                <button
                  id="ai-result-copy"
                  onClick={() => copyToClipboard(aiResult)}
                  className="px-2.5 py-1 bg-[#171B2B] hover:bg-[#1e2438] text-[10px] text-[#A4A8BB] hover:text-[#F4F3FA] font-bold border border-[#293047] rounded flex items-center gap-1 transition cursor-pointer"
                >
                  <Clipboard className="w-3 h-3" /> Copy
                </button>
                <button
                  id="ai-result-send"
                  onClick={() => {
                    onSendText(aiResult);
                    setAiResult("");
                    setDraftText("");
                  }}
                  className="px-2.5 py-1 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-[10px] text-white font-bold rounded flex items-center gap-1 transition shadow-md shadow-[#7629E8]/20 cursor-pointer"
                >
                  <Send className="w-3 h-3" /> Send
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
