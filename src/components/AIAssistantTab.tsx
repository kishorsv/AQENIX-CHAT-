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
    } catch (err) {
      setSummary("Failed to fetch brief summary. Please check your Gemini credentials.");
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
    } catch (err) {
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
    } catch (err) {
      setSmartReplies(["Got it, thanks!", "Let's review this tomorrow.", "On it now!"]);
    } finally {
      setLoadingReplies(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div id="ai-assistant-container" className="flex flex-col h-full bg-white border-l border-slate-200">
      
      {/* Tab Header Banner */}
      <div className="p-4 border-b border-slate-200 bg-white flex items-center gap-2">
        <div className="p-2 bg-slate-900 text-emerald-400 rounded-lg">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-sm tracking-tight">AYQENIX Gemini Intelligence</h3>
          <p className="text-[10px] text-slate-400 font-semibold">Real-time global translation, summarization & smart draft helper</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin bg-slate-50">
        
        {/* Chat briefing summarizer */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
              <FileText className="w-4 h-4 text-indigo-500" /> Chat Briefing Summary
            </h4>
            {activeChat ? (
              <button
                id="ai-summary-btn"
                onClick={handleFetchSummary}
                disabled={loadingSummary}
                className="text-xs text-slate-900 hover:text-slate-700 font-bold flex items-center gap-1 transition"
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
                <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 p-3 rounded-lg max-h-48 overflow-y-auto font-medium whitespace-pre-line animate-fade-in shadow-inner">
                  {summary}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Click Compile to summarize the last 20 messages in this conversation.</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">Select an active chat conversation to compile summaries.</p>
          )}
        </div>

        {/* Smart contextual fast-clicks */}
        {activeChat ? (
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-emerald-500" /> Contextual Smart Replies
              </h4>
              <button
                id="ai-replies-btn"
                onClick={handleFetchSmartReplies}
                disabled={loadingReplies}
                className="text-xs text-slate-900 hover:text-slate-700 font-bold flex items-center gap-1 transition"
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
                    className="w-full text-left px-3 py-2 bg-white hover:bg-slate-50 hover:border-slate-300 text-xs font-medium text-slate-700 rounded-lg border border-slate-200 flex items-center justify-between group transition shadow-sm"
                  >
                    <span className="truncate">{reply}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition" />
                  </button>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">Click Draft to analyze recent conversation metrics and fetch smart responses.</p>
              )}
            </div>
          </div>
        ) : null}

        {/* Enterprise drafts rewriter / Translate */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
            <Languages className="w-4 h-4 text-indigo-500" /> Draft Assistant Playground
          </h4>

          <div className="space-y-3">
            <textarea
              id="ai-draft-input"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Type your loose draft response here..."
              className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-slate-400 transition shadow-inner h-24 resize-none"
            />

            {/* Translation targets */}
            <div className="flex gap-2 items-center justify-between">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Target Language</span>
              <select
                id="lang-target-selector"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none font-medium"
              >
                {["Spanish", "Japanese", "German", "Hindi", "French", "Arabic"].map((lang) => (
                  <option key={lang} value={lang}>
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
                className="py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-[10px] font-bold border border-slate-200 rounded-lg text-slate-700 flex flex-col items-center justify-center gap-1 transition shadow-sm"
              >
                <Languages className="w-3.5 h-3.5 text-indigo-500" /> Translate
              </button>

              <button
                id="ai-action-rewrite"
                onClick={() => handleAiAction("rewrite")}
                disabled={loadingAi || !draftText.trim()}
                className="py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-[10px] font-bold border border-slate-200 rounded-lg text-slate-700 flex flex-col items-center justify-center gap-1 transition shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-500" /> Business
              </button>

              <button
                id="ai-action-grammar"
                onClick={() => handleAiAction("grammar")}
                disabled={loadingAi || !draftText.trim()}
                className="py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-[10px] font-bold border border-slate-200 rounded-lg text-slate-700 flex flex-col items-center justify-center gap-1 transition shadow-sm"
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> Grammar
              </button>
            </div>
          </div>

          {/* AI Result Area */}
          {loadingAi ? (
            <div className="flex items-center justify-center py-4">
              <RefreshCw className="w-5 h-5 text-indigo-500 animate-spin" />
            </div>
          ) : aiResult ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-800 font-medium space-y-3 relative shadow-inner animate-fade-in">
              <p>{aiResult}</p>
              
              <div className="flex gap-2 justify-end border-t border-slate-200 pt-2">
                <button
                  id="ai-result-copy"
                  onClick={() => copyToClipboard(aiResult)}
                  className="px-2 py-1 bg-white hover:bg-slate-50 text-[10px] text-slate-600 font-bold border border-slate-200 rounded flex items-center gap-1 transition"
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
                  className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-[10px] text-white font-bold rounded flex items-center gap-1 transition"
                >
                  <Send className="w-3 h-3" /> Send message
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
