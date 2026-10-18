import React from "react";
import { Sparkles, BookOpen, PenTool, Code2, Lightbulb, ArrowUpRight } from "lucide-react";

interface WelcomeScreenProps {
  key?: React.Key;
  onSelectPrompt: (promptText: string) => void;
  activeModel?: string;
}

const PROMPT_SUGGESTIONS = [
  {
    id: "learn",
    category: "Learn something",
    prompt: "Explain a complex topic in simple terms.",
    icon: BookOpen,
    accent: "text-sky-500 dark:text-sky-400",
    bgAccent: "bg-sky-50 dark:bg-sky-950/40 border-sky-200/60 dark:border-sky-900/50",
  },
  {
    id: "write",
    category: "Write better",
    prompt: "Help me write a professional email.",
    icon: PenTool,
    accent: "text-purple-500 dark:text-purple-400",
    bgAccent: "bg-purple-50 dark:bg-purple-950/40 border-purple-200/60 dark:border-purple-900/50",
  },
  {
    id: "build",
    category: "Build something",
    prompt: "Help me plan and develop an application.",
    icon: Code2,
    accent: "text-indigo-500 dark:text-indigo-400",
    bgAccent: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-900/50",
  },
  {
    id: "creative",
    category: "Think creatively",
    prompt: "Brainstorm innovative project ideas.",
    icon: Lightbulb,
    accent: "text-amber-500 dark:text-amber-400",
    bgAccent: "bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/50",
  },
];

export default function WelcomeScreen({ onSelectPrompt, activeModel }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full text-center animate-fade-in select-none">
      {/* Brand Icon */}
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 mb-5">
        <Sparkles className="w-6 h-6 animate-pulse-subtle" />
      </div>

      {/* Main Headline */}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
        Your ideas deserve a smarter conversation.
      </h2>

      {/* Supporting Text */}
      <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-lg mb-8 leading-relaxed">
        Explore ideas, solve problems, write, learn, and create with AYQENIX AI.
      </p>

      {/* 4 Interactive Prompt Suggestions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
        {PROMPT_SUGGESTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`welcome-prompt-${item.id}`}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:bg-slate-50 dark:hover:bg-slate-850 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all duration-150 flex items-start justify-between shadow-2xs hover:shadow-sm cursor-pointer"
            >
              <div className="space-y-1 pr-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Icon className={`w-3.5 h-3.5 ${item.accent}`} />
                  <span>{item.category}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  {item.prompt}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors shrink-0 mt-0.5" />
            </button>
          );
        })}
      </div>

      {activeModel && (
        <div className="mt-8 text-[11px] font-mono text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Connected: {activeModel}</span>
        </div>
      )}
    </div>
  );
}
