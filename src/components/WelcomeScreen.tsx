import React from "react";
import { Code2, CalendarCheck, Lightbulb, ArrowUpRight, Sparkles } from "lucide-react";

interface WelcomeScreenProps {
  key?: React.Key;
  onSelectPrompt: (promptText: string) => void;
  activeModel?: string;
}

const PROMPT_SUGGESTIONS = [
  {
    id: "explain-code",
    title: "Explain Code",
    description: "Help me understand and debug a code snippet.",
    prompt: "Explain this code snippet, break down how it works step-by-step, and point out any potential bugs or performance bottlenecks:",
    icon: Code2,
    iconColor: "text-[#9B5CFF]",
    iconBg: "bg-[#7629E8]/15 border-[#7629E8]/30",
  },
  {
    id: "plan-project",
    title: "Plan a Project",
    description: "Help me organize my next project into clear steps.",
    prompt: "Help me organize my next software development project into clear milestones, deliverables, tech stack choices, and execution steps.",
    icon: CalendarCheck,
    iconColor: "text-sky-400",
    iconBg: "bg-sky-500/15 border-sky-500/30",
  },
  {
    id: "brainstorm-ideas",
    title: "Brainstorm Ideas",
    description: "Generate creative ideas for my next big project.",
    prompt: "Generate 5 creative, high-impact project ideas combining AI, intuitive user experience, and real-world utility.",
    icon: Lightbulb,
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/15 border-amber-500/30",
  },
];

export default function WelcomeScreen({ onSelectPrompt, activeModel }: WelcomeScreenProps) {
  return (
    <div
      id="welcome-screen-container"
      className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 max-w-3xl mx-auto w-full text-center select-none"
    >
      {/* Abstract AI-inspired Violet Glowing Orb */}
      <div className="relative mb-6 flex items-center justify-center">
        {/* Ambient atmospheric glow */}
        <div className="absolute -inset-4 bg-gradient-to-tr from-[#7629E8]/30 via-[#9B5CFF]/20 to-sky-500/10 rounded-full blur-2xl opacity-75 animate-pulse-slow" />
        
        {/* Outer rotating/pulsing ring */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-[#171B2B] to-[#0D1426] border border-[#293047] p-1.5 shadow-2xl flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#7629E8] via-[#9B5CFF] to-violet-400 flex items-center justify-center shadow-lg shadow-[#7629E8]/40 relative overflow-hidden group">
            {/* Core highlight reflection */}
            <div className="absolute top-1 left-2 w-5 h-2.5 bg-white/30 rounded-full blur-[1px] transform -rotate-12" />
            <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-white animate-pulse" />
          </div>
        </div>
      </div>

      {/* Main Headline */}
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F4F3FA] tracking-tight mb-2.5">
        Welcome to your AI-powered workspace.
      </h2>

      {/* Supporting Text */}
      <p className="text-sm sm:text-base text-[#A4A8BB] max-w-lg mb-8 sm:mb-10 leading-relaxed">
        I&apos;m AYQENIX. Ask questions, explore ideas, write, code, and solve problems.
      </p>

      {/* Three Interactive Suggestion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full text-left">
        {PROMPT_SUGGESTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`welcome-prompt-${item.id}`}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group relative p-4 rounded-xl border border-[#293047] bg-[#171B2B]/90 hover:bg-[#1d2338] hover:border-[#9B5CFF]/60 hover:shadow-lg hover:shadow-[#7629E8]/10 transition-all duration-200 flex flex-col justify-between cursor-pointer text-left overflow-hidden"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 rounded-lg ${item.iconBg} border flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${item.iconColor}`} />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#A4A8BB] group-hover:text-[#9B5CFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#F4F3FA] group-hover:text-white transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A4A8BB] leading-snug mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Subtle hover gradient bottom edge */}
              <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-[#9B5CFF]/0 group-hover:via-[#9B5CFF] to-transparent transition-all duration-300" />
            </button>
          );
        })}
      </div>

      {/* Active Model Indicator Tag */}
      {activeModel && (
        <div className="mt-8 text-[11px] font-mono text-[#A4A8BB]/80 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#171B2B]/60 border border-[#293047]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#9B5CFF] animate-pulse" />
          <span>Active Engine: {activeModel}</span>
        </div>
      )}
    </div>
  );
}
