import React, { useState } from "react";
import {
  Palette,
  Type,
  Ruler,
  ToggleLeft,
  Square,
  MessageSquare,
  Settings,
  User,
  Layout,
  Code,
  Copy,
  Check,
  RotateCcw,
  Info,
  Phone,
  Shield,
  Activity,
  Sparkles,
  Sliders,
  Contrast,
  Flame,
  Eye,
  Heart,
  Send,
  Smartphone,
  Laptop,
  Maximize2,
  Lock,
  ArrowRight,
  Search,
  CheckCheck,
  Smile,
  Paperclip,
  Trash2,
  Video,
  X
} from "lucide-react";

interface DesignSystemPlaybookProps {
  onBack: () => void;
}

export default function DesignSystemPlaybook({ onBack }: DesignSystemPlaybookProps) {
  const [activeSection, setActiveSection] = useState<
    "colors" | "typography" | "spacing" | "buttons" | "inputs" | "cards" | "chat_ui" | "mockups" | "tokens"
  >("colors");

  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [btnState, setBtnState] = useState<"normal" | "hover" | "active" | "disabled" | "loading">("normal");
  const [inputVal, setInputVal] = useState("");
  const [inputState, setInputState] = useState<"normal" | "focus" | "error" | "success">("normal");
  const [reactionSelected, setReactionSelected] = useState<string | null>(null);
  const [lightThemePreview, setLightThemePreview] = useState(false);

  // Copy helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(text);
    setTimeout(() => setCopiedToken(null), 1500);
  };

  // Color variables definitions
  const colorTokens = {
    brand: [
      { name: "Primary Green", hex: "#25D366", desc: "Main brand CTA, active tabs & indicators", varName: "--color-primary-green" },
      { name: "Primary Dark", hex: "#128C7E", desc: "Deep green accent headers & markers", varName: "--color-dark-green" },
      { name: "Accent Green", hex: "#10B981", desc: "Online indicator, security checks", varName: "--color-accent" },
    ],
    darkTheme: [
      { name: "Dark Background", hex: "#111B21", desc: "App background in Dark theme", varName: "bg-slate-900 / #111B21" },
      { name: "Dark Surface", hex: "#202C33", desc: "Sidebar, headers & chat input card", varName: "bg-slate-800 / #202C33" },
      { name: "Bubble Mine", hex: "#005C4B", desc: "User's sent message background", varName: "#005C4B" },
      { name: "Text Primary", hex: "#E9EDEF", desc: "Main white text readability", varName: "#E9EDEF" },
      { name: "Text Secondary", hex: "#8696A0", desc: "Muted gray text & secondary subtexts", varName: "#8696A0" },
      { name: "Border Dark", hex: "#2A3942", desc: "Dividers, line outlines", varName: "#2A3942" },
    ],
    lightTheme: [
      { name: "Light Background", hex: "#F0F2F5", desc: "Classic light viewport background", varName: "#F0F2F5" },
      { name: "Light Surface", hex: "#FFFFFF", desc: "Sidebar tabs, interactive surfaces", varName: "#FFFFFF" },
      { name: "Bubble Mine Light", hex: "#DCF8C6", desc: "Sent message light shade green", varName: "#DCF8C6" },
      { name: "Light Text Primary", hex: "#111827", desc: "Deep graphite color readability", varName: "#111827" },
      { name: "Light Text Secondary", hex: "#667781", desc: "Cool gray secondary label", varName: "#667781" },
    ],
    status: [
      { name: "Success Green", hex: "#22C55E", desc: "Successful delivery, verification done", varName: "#22C55E" },
      { name: "Warning Amber", hex: "#F59E0B", desc: "Audit flags, connection slow warning", varName: "#F59E0B" },
      { name: "Danger Red", hex: "#EF4444", desc: "Abuse reports, deactivation states", varName: "#EF4444" },
      { name: "Info Blue", hex: "#3B82F6", desc: "Enterprise notes, server updates", varName: "#3B82F6" },
    ],
  };

  const typographyScale = [
    { label: "Display Hero", size: "42px", weight: "800 ExtraBold", line: "1.2", sample: "Enterprise Messenger" },
    { label: "Page Title", size: "32px", weight: "700 Bold", line: "1.3", sample: "Design System Guidelines" },
    { label: "Screen Title", size: "28px", weight: "700 Bold", line: "1.35", sample: "Secure Workspace Hub" },
    { label: "Section Heading", size: "24px", weight: "600 SemiBold", line: "1.4", sample: "Core Identity & Style" },
    { label: "Card Title", size: "20px", weight: "600 SemiBold", line: "1.4", sample: "System Health Telemetry" },
    { label: "Chat Name", size: "18px", weight: "500 Medium", line: "1.5", sample: "Sarah Jenkins (QA Leader)" },
    { label: "Button & Inputs", size: "16px", weight: "600 SemiBold", line: "1.5", sample: "Send Encrypted File" },
    { label: "Message Text", size: "15px", weight: "400 Regular", line: "1.6", sample: "Here is the Figma layout for the Q3 release client. End-to-end security active." },
    { label: "Body Copy", size: "14px", weight: "400 Regular", line: "1.6", sample: "All data nodes on Cloud Run have executed successfully." },
    { label: "Caption & Muted", size: "13px", weight: "400 Regular", line: "1.5", sample: "Last backup synchronized 4m ago" },
    { label: "Timestamp Label", size: "12px", weight: "500 Medium", line: "1.4", sample: "08:36 AM" },
    { label: "Small Badge", size: "11px", weight: "700 Bold", line: "1.2", sample: "ADMIN" },
  ];

  return (
    <div
      id="design-system-playbook-root"
      className={`flex flex-col h-full w-full select-none font-sans overflow-hidden ${
        lightThemePreview ? "bg-[#F0F2F5] text-[#111827]" : "bg-[#111B21] text-[#E9EDEF]"
      }`}
    >
      {/* Header Bar */}
      <div
        className={`flex items-center justify-between border-b px-6 py-4 transition-colors ${
          lightThemePreview ? "bg-white border-slate-200" : "bg-[#202C33] border-[#2A3942]"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            id="playbook-back-btn"
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#25D366]" /> Figma Design System Playbook
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              Live enterprise component tokens, spacing maps, and pixel-perfect interactive states
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme preview toggle */}
          <button
            id="theme-preview-toggle-btn"
            onClick={() => setLightThemePreview(!lightThemePreview)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs rounded-lg font-bold transition"
          >
            <Contrast className="w-4 h-4 text-[#25D366]" />
            Preview: {lightThemePreview ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>

          <span className="px-2.5 py-1 bg-[#25D366]/20 text-[#25D366] text-[10px] font-bold rounded-full uppercase tracking-widest animate-pulse border border-[#25D366]/30">
            Figma Spec v1.0
          </span>
        </div>
      </div>

      {/* Main split viewport layout */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Navigation Sidebar */}
        <div
          className={`w-64 border-r overflow-y-auto flex flex-col justify-between p-4 flex-shrink-0 transition-colors ${
            lightThemePreview ? "bg-white border-slate-200" : "bg-[#202C33] border-[#2A3942]"
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 block mb-2">
              Style Foundations
            </span>
            {[
              { id: "colors", label: "Color Tokens", icon: Palette },
              { id: "typography", label: "Typography Scale", icon: Type },
              { id: "spacing", label: "Spacing & Radii", icon: Ruler },
              { id: "tokens", label: "Design Tokens (CSS)", icon: Code },
            ].map((item) => (
              <button
                key={item.id}
                id={`playbook-nav-${item.id}`}
                onClick={() => setActiveSection(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeSection === item.id
                    ? "bg-[#25D366] text-white"
                    : lightThemePreview
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}

            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 block pt-4 mb-2">
              Interactive Library
            </span>
            {[
              { id: "buttons", label: "Button Library", icon: Sliders },
              { id: "inputs", label: "Input Fields", icon: ToggleLeft },
              { id: "cards", label: "Card Components", icon: Square },
              { id: "chat_ui", label: "Chat UI Elements", icon: MessageSquare },
            ].map((item) => (
              <button
                key={item.id}
                id={`playbook-nav-${item.id}`}
                onClick={() => setActiveSection(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition ${
                  activeSection === item.id
                    ? "bg-[#25D366] text-white"
                    : lightThemePreview
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}

            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 block pt-4 mb-2">
              Figma Mockups
            </span>
            <button
              id="playbook-nav-mockups"
              onClick={() => setActiveSection("mockups")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition ${
                activeSection === "mockups"
                  ? "bg-[#25D366] text-white"
                  : lightThemePreview
                  ? "text-slate-700 hover:bg-slate-100"
                  : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <Layout className="w-4 h-4" />
              Responsive Screen Flows
            </button>
          </div>

          {/* Sidebar footer badge */}
          <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
              ACCESSIBILITY STANDARD
            </span>
            <p className="text-[10px] text-[#25D366] font-extrabold">WCAG AA COMPLIANT (4.5:1)</p>
          </div>
        </div>

        {/* Dynamic Detail Viewer area */}
        <div className="flex-1 p-8 overflow-y-auto scrollbar-thin">
          
          {/* SECTION: Color Tokens */}
          {activeSection === "colors" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[#25D366]" /> Color Spec Guidelines
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Click on any color tile to copy its direct token CSS value or variable.
                </p>
              </div>

              {/* Brand palette card */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1.5">
                  Core Brand Accents
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {colorTokens.brand.map((c, i) => (
                    <div
                      key={i}
                      id={`color-tile-brand-${i}`}
                      onClick={() => copyToClipboard(c.hex)}
                      className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:border-[#25D366] transition cursor-pointer flex flex-col justify-between h-28 hover:scale-[1.02] duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold">{c.name}</span>
                        <div className="w-7 h-7 rounded-lg shadow-md border border-white/10" style={{ backgroundColor: c.hex }} />
                      </div>
                      <div>
                        <code className="text-[11px] text-[#25D366] block font-bold">{c.hex}</code>
                        <span className="text-[10px] text-slate-400 font-medium">{c.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dark Theme palette card */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1.5">
                  Enterprise Dark Theme
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {colorTokens.darkTheme.map((c, i) => (
                    <div
                      key={i}
                      id={`color-tile-dark-${i}`}
                      onClick={() => copyToClipboard(c.hex)}
                      className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:border-[#25D366] transition cursor-pointer flex flex-col justify-between h-28 hover:scale-[1.02] duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold">{c.name}</span>
                        <div className="w-7 h-7 rounded-lg shadow-md border border-white/10" style={{ backgroundColor: c.hex }} />
                      </div>
                      <div>
                        <code className="text-[11px] text-[#25D366] block font-bold">{c.hex}</code>
                        <span className="text-[10px] text-slate-400 font-medium">{c.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Light Theme palette card */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1.5">
                  Classic Light Theme
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {colorTokens.lightTheme.map((c, i) => (
                    <div
                      key={i}
                      id={`color-tile-light-${i}`}
                      onClick={() => copyToClipboard(c.hex)}
                      className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:border-[#25D366] transition cursor-pointer flex flex-col justify-between h-28 hover:scale-[1.02] duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold">{c.name}</span>
                        <div className="w-7 h-7 rounded-lg shadow-md border border-white/10" style={{ backgroundColor: c.hex }} />
                      </div>
                      <div>
                        <code className="text-[11px] text-[#25D366] block font-bold">{c.hex}</code>
                        <span className="text-[10px] text-slate-400 font-medium">{c.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status values */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-1.5">
                  Status & Feedback Indicators
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {colorTokens.status.map((c, i) => (
                    <div
                      key={i}
                      id={`color-tile-status-${i}`}
                      onClick={() => copyToClipboard(c.hex)}
                      className="bg-white/5 border border-white/10 rounded-xl p-3.5 hover:border-[#25D366] transition cursor-pointer flex flex-col justify-between h-28 hover:scale-[1.02] duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold">{c.name}</span>
                        <div className="w-6 h-6 rounded-lg shadow-md border border-white/10" style={{ backgroundColor: c.hex }} />
                      </div>
                      <div>
                        <code className="text-[11px] text-[#25D366] block font-bold">{c.hex}</code>
                        <span className="text-[10px] text-slate-400 font-medium">{c.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Typography Scale */}
          {activeSection === "typography" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Type className="w-5 h-5 text-[#25D366]" /> Typographic Scale Matrix
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Our typography incorporatesInter as displays, optimizing legibility, tracking, and leading spacing.
                </p>
              </div>

              {/* Interactive preview box */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Typographic Scale Spec Cards
                </span>

                <div className="divide-y divide-white/10 space-y-4">
                  {typographyScale.map((t, i) => (
                    <div key={i} className="pt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#25D366]">{t.label}</span>
                          <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-slate-300 font-mono">
                            {t.size} • {t.weight}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">Line-height: {t.line}</p>
                      </div>

                      <div className="flex-1 max-w-xl text-left md:text-right">
                        <p style={{ fontSize: t.size, fontWeight: t.weight.split(" ")[0] }} className="truncate">
                          {t.sample}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Spacing & Radii */}
          {activeSection === "spacing" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-[#25D366]" /> Spacing System & Border Radii
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  We enforce an strict 4px-8px baseline grid to ensure mathematical balance across containers and corners.
                </p>
              </div>

              {/* Spacing diagram */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 block border-b pb-1.5">
                    Rhythmic Spacing Grid
                  </h3>

                  <div className="space-y-3">
                    {[
                      { val: "4px", desc: "Inner icon paddings, subtle gaps", w: "w-4" },
                      { val: "8px", desc: "Labels spacing, tiny elements grouping", w: "w-8" },
                      { val: "12px", desc: "List item gap, dense metadata layout", w: "w-12" },
                      { val: "16px", desc: "Standard container inner padding", w: "w-16" },
                      { val: "24px", desc: "Outer card padding, sections margin", w: "w-24" },
                      { val: "32px", desc: "Generous section gaps", w: "w-32" },
                      { val: "48px", desc: "Header limits, onboarding buffers", w: "w-48" },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center gap-4 text-xs">
                        <span className="w-12 font-mono font-bold text-[#25D366]">{s.val}</span>
                        <div className="flex-1 h-4 bg-[#25D366]/20 rounded border border-[#25D366]/30 flex items-center px-1">
                          <div className={`h-full bg-[#25D366] ${s.w} rounded-l`} />
                        </div>
                        <span className="text-slate-400 text-[10px] font-semibold">{s.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Border Radius specs */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 block border-b pb-1.5">
                    Corner Curvature Map
                  </h3>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "Small", radius: "8px", desc: "Small badges & tags", style: "rounded-[8px]" },
                      { id: "Medium", radius: "12px", desc: "Buttons & Input forms", style: "rounded-[12px]" },
                      { id: "Card", radius: "18px", desc: "Conversation items", style: "rounded-[18px]" },
                      { id: "Chat Bubble", radius: "20px", desc: "Message Bubbles", style: "rounded-[20px]" },
                    ].map((r, i) => (
                      <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-2 flex flex-col justify-between">
                        <span className="text-xs font-bold">{r.id} ({r.radius})</span>
                        <div className={`h-12 w-20 bg-gradient-to-tr from-[#128C7E] to-[#25D366] ${r.style} border border-white/20 self-center shadow-inner`} />
                        <span className="text-[10px] text-slate-400 font-medium block mt-1">{r.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Design Tokens Code */}
          {activeSection === "tokens" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Code className="w-5 h-5 text-[#25D366]" /> Tailwind CSS & Variable Tokens
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Ready-to-use variables configuration for Tailwind config or global css imports.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-3 relative">
                <button
                  onClick={() =>
                    copyToClipboard(`@theme {
  --color-primary-green: #25D366;
  --color-dark-green: #128C7E;
  --color-header-dark: #202C33;
  --color-background-gray: #111B21;
  --color-card-bg: #202C33;
  --color-bubble-user: #005C4B;
  --color-bubble-other: #202C33;
  --color-text-primary: #E9EDEF;
  --color-text-secondary: #8696A0;
  --color-border-gray: #2A3942;
}`)
                  }
                  className="absolute right-4 top-4 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-xs font-bold rounded-lg flex items-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5 text-[#25D366]" /> Copy CSS Config
                </button>

                <pre className="text-xs font-mono text-emerald-400 overflow-x-auto p-4 bg-black/40 rounded-xl leading-relaxed">
                  {`@theme {
  --color-primary-green: #25D366;
  --color-dark-green: #128C7E;
  --color-header-dark: #202C33;
  --color-background-gray: #111B21;
  --color-card-bg: #202C33;
  --color-bubble-user: #005C4B;
  --color-bubble-other: #202C33;
  --color-text-primary: #E9EDEF;
  --color-text-secondary: #8696A0;
  --color-border-gray: #2A3942;
}`}
                </pre>
              </div>
            </div>
          )}

          {/* SECTION: Button Library */}
          {activeSection === "buttons" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#25D366]" /> Buttons Sandbox Playbook
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Interact with buttons in real-time. Change active states below to preview responsive hover, active, loading and disabled feedback.
                </p>
              </div>

              {/* State switches */}
              <div className="flex gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                {["normal", "hover", "active", "disabled", "loading"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setBtnState(st as any)}
                    className={`px-3 py-1 bg-white/10 hover:bg-white/15 text-xs font-bold rounded-lg transition capitalize ${
                      btnState === st ? "bg-[#25D366] text-white" : ""
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Interactive display area */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 border border-white/10 p-6 rounded-2xl">
                
                {/* Visual rendering */}
                <div className="space-y-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                    Interactive Controls
                  </span>

                  {/* Primary CTA Button */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Primary Brand CTA</span>
                    <button
                      disabled={btnState === "disabled"}
                      className={`w-full py-3 px-6 bg-[#25D366] text-white font-bold text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 ${
                        btnState === "hover" ? "brightness-110" : ""
                      } ${btnState === "active" ? "scale-95" : ""} ${btnState === "disabled" ? "opacity-40" : ""}`}
                    >
                      {btnState === "loading" ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        "Verify Security Keys"
                      )}
                    </button>
                  </div>

                  {/* Secondary Line */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Secondary Accent Button</span>
                    <button
                      disabled={btnState === "disabled"}
                      className={`w-full py-3 px-6 bg-transparent border-2 border-[#25D366] text-[#25D366] font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 ${
                        btnState === "hover" ? "bg-[#25D366]/10" : ""
                      } ${btnState === "active" ? "scale-95" : ""} ${btnState === "disabled" ? "opacity-40" : ""}`}
                    >
                      Retrieve Archived Backups
                    </button>
                  </div>

                  {/* Danger Button */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Danger / Destructive CTA</span>
                    <button
                      disabled={btnState === "disabled"}
                      className={`w-full py-3 px-6 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 ${
                        btnState === "hover" ? "brightness-110" : ""
                      } ${btnState === "active" ? "scale-95" : ""} ${btnState === "disabled" ? "opacity-40" : ""}`}
                    >
                      Deactivate Handset Identity
                    </button>
                  </div>
                </div>

                {/* Properties specifications */}
                <div className="p-4 bg-black/40 rounded-xl space-y-3 font-mono text-[11px] text-slate-300">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-sans">
                    UI Specs & Dimensions
                  </span>
                  <p>• Height: <span className="text-[#25D366]">52px</span></p>
                  <p>• Border Radius: <span className="text-[#25D366]">14px (Medium-Large)</span></p>
                  <p>• Click Ripple Duration: <span className="text-[#25D366]">150ms</span></p>
                  <p>• Hover Scale Adjustment: <span className="text-[#25D366]">Slightly Darker / scale(1.01)</span></p>
                  <p>• Pressed Scale Limit: <span className="text-[#25D366]">scale(0.98)</span></p>
                  <p>• Touch Target Box: <span className="text-[#25D366]">48x48px (Minimum WCAG AA)</span></p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Input Fields */}
          {activeSection === "inputs" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ToggleLeft className="w-5 h-5 text-[#25D366]" /> Input Fields Playbook
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Beautiful input forms showing focus, error validation, and verification markers.
                </p>
              </div>

              {/* State buttons */}
              <div className="flex gap-2 bg-white/5 border border-white/10 p-3 rounded-xl">
                {["normal", "focus", "error", "success"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setInputState(st as any)}
                    className={`px-3 py-1 bg-white/10 hover:bg-white/15 text-xs font-bold rounded-lg transition capitalize ${
                      inputState === st ? "bg-[#25D366] text-white" : ""
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 border border-white/10 p-6 rounded-2xl">
                
                {/* Live component inputs list */}
                <div className="space-y-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                    Interactive Input Preview
                  </span>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Secure Corporate Phone Line
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
                      <input
                        type="text"
                        placeholder="+1 (555) 019-2834"
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        className={`w-full pl-10 pr-4 py-3 bg-transparent text-sm border rounded-xl focus:outline-none transition-colors ${
                          inputState === "focus"
                            ? "border-[#25D366] ring-2 ring-[#25D366]/20"
                            : inputState === "error"
                            ? "border-rose-500 ring-2 ring-rose-500/10"
                            : inputState === "success"
                            ? "border-emerald-500 ring-2 ring-emerald-500/10"
                            : "border-white/10"
                        }`}
                      />
                    </div>
                    {inputState === "error" && (
                      <span className="text-[10px] text-rose-500 font-bold block mt-1">
                        ⚠️ Corporate line identity not verified. Enter dynamic OTP credentials.
                      </span>
                    )}
                    {inputState === "success" && (
                      <span className="text-[10px] text-emerald-500 font-bold block mt-1">
                        ✓ Secure Line Connection validated. Authentication key synchronizing.
                      </span>
                    )}
                  </div>
                </div>

                {/* Specs */}
                <div className="p-4 bg-black/40 rounded-xl space-y-3 font-mono text-[11px] text-slate-300">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block font-sans">
                    Figma Asset Specifications
                  </span>
                  <p>• Height: <span className="text-[#25D366]">52px</span></p>
                  <p>• Border: <span className="text-[#25D366]">1px solid / 2px on Focus</span></p>
                  <p>• Padding: <span className="text-[#25D366]">16px Left/Right</span></p>
                  <p>• Focus Ring Color: <span className="text-[#25D366]">#25D366 (Primary Green)</span></p>
                  <p>• Placeholder Shade: <span className="text-[#25D366]">#9CA3AF / #8696A0</span></p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Card Components */}
          {activeSection === "cards" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Square className="w-5 h-5 text-[#25D366]" /> Card Layout Systems
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Card components with subtle shadow depth, elevations, and hover-lift behaviors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Standard card */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl hover:translate-y-[-4px] transition-transform duration-300 space-y-3 cursor-pointer">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-[#25D366]">Interactive Hover Lift</span>
                    <span className="text-[9px] bg-emerald-500/20 text-[#25D366] px-2 py-0.5 rounded-full font-bold">
                      ACTIVE
                    </span>
                  </div>
                  <h4 className="text-sm font-bold">Encrypted Workspace Nodes</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    This card showcases the default 18px corner radius with an elastic translate-y hover gesture.
                  </p>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-[#25D366] w-3/4" />
                  </div>
                </div>

                {/* Audit Node details */}
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Handshake Protocol Details</h4>
                      <p className="text-[10px] text-slate-400">Validated 4m ago</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    "All workspace encryption keys correspond to SHA-256 standard blocks. Ingress checks bypass successfully."
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Chat UI Elements */}
          {activeSection === "chat_ui" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#25D366]" /> Chat UI Components
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Figma-perfect chat bubbles, reaction triggers, receipts, and typing flows.
                </p>
              </div>

              {/* Chat bubbles sandbox */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-6">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Interactive Thread Preview
                </span>

                <div className="space-y-4 max-w-lg mx-auto">
                  
                  {/* Bubble - Other user */}
                  <div className="flex items-end gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                      SJ
                    </div>
                    <div className="bg-[#202C33] border border-[#2A3942] rounded-2xl p-3.5 max-w-[75%] relative shadow-sm text-slate-200">
                      <span className="text-[10px] text-[#25D366] font-bold block mb-1">Sarah Jenkins</span>
                      <p className="text-xs leading-relaxed">
                        Hey team! Did the design tokens load properly? Can we preview the light theme styles too?
                      </p>
                      <div className="flex justify-between items-center mt-1 text-[9px] text-slate-400">
                        <span>08:31 AM</span>
                      </div>
                    </div>
                  </div>

                  {/* Bubble - Me */}
                  <div className="flex items-end justify-end gap-2.5">
                    <div className="bg-[#005C4B] rounded-2xl p-3.5 max-w-[75%] relative shadow-sm text-slate-100">
                      <p className="text-xs leading-relaxed">
                        Yes, Sarah! The colors, buttons, and responsive screens are fully loaded in the playbook layout!
                      </p>
                      <div className="flex justify-end items-center gap-1 mt-1 text-[9px] text-emerald-300">
                        <span>08:32 AM</span>
                        <CheckCheck className="w-3.5 h-3.5 text-[#25D366]" />
                      </div>

                      {/* Interactive reactions */}
                      <div className="absolute -bottom-2.5 right-3 flex gap-1 bg-[#202C33] border border-[#2A3942] rounded-full px-1.5 py-0.5 shadow-md">
                        {["❤️", "👍", "🔥", "🚀"].map((em) => (
                          <button
                            key={em}
                            onClick={() => setReactionSelected(em)}
                            className={`text-xs hover:scale-125 transition ${
                              reactionSelected === em ? "bg-white/10 rounded-full" : ""
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Figma responsive Screen flows */}
          {activeSection === "mockups" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Layout className="w-5 h-5 text-[#25D366]" /> Responsive Screen Flows
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Fully structured templates representing responsive viewport scales (Mobile, Tablet, Desktop).
                </p>
              </div>

              {/* Viewport switch widgets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Mobile (Login / Welcome onboarding) */}
                <div className="bg-[#202C33] border border-[#2A3942] rounded-3xl p-4 space-y-4 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[420px]">
                  {/* Top Status Bar indicator */}
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold tracking-wider px-1">
                    <span>AYQENIX Sec</span>
                    <span>08:36 AM</span>
                  </div>

                  <div className="space-y-4 my-auto">
                    <div className="w-12 h-12 bg-gradient-to-tr from-[#128C7E] to-[#25D366] rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg animate-bounce">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div className="text-center space-y-1">
                      <h3 className="text-sm font-extrabold text-white">Unlock Your Line Identity</h3>
                      <p className="text-[10px] text-slate-400 px-3">
                        Enter corporate passcode to establish secure handshakes
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <input
                        disabled
                        type="text"
                        placeholder="Encrypted Pin Code"
                        className="w-full text-center py-2.5 bg-[#111B21] text-xs rounded-xl border border-white/10"
                      />
                      <button className="w-full py-2.5 bg-[#25D366] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow">
                        Validate Keys <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <span className="text-[9px] text-slate-400 text-center uppercase tracking-widest block font-bold">
                    [ MOBILE VIEWPORT - Login ]
                  </span>
                </div>

                {/* 2. Tablet (User directory & call screen grid) */}
                <div className="bg-[#202C33] border border-[#2A3942] rounded-3xl p-4 space-y-4 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[420px]">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs font-extrabold text-white">Call Channels Active</span>
                    <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 text-[9px] rounded-full font-bold">
                      LIVE CONV
                    </span>
                  </div>

                  {/* Active Call screen grid */}
                  <div className="grid grid-cols-2 gap-2 my-auto">
                    <div className="relative aspect-square bg-[#111B21] rounded-2xl border border-white/10 overflow-hidden flex flex-col justify-end p-2.5">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="text-[10px] font-bold text-white z-10">Me (Host)</span>
                      <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>
                    <div className="relative aspect-square bg-slate-900 rounded-2xl border border-white/10 overflow-hidden flex flex-col justify-end p-2.5">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="text-[10px] font-bold text-white z-10">Sarah J.</span>
                    </div>
                  </div>

                  <div className="flex justify-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs cursor-pointer">
                      🎤
                    </span>
                    <span className="w-8 h-8 rounded-full bg-rose-600 flex items-center justify-center text-xs cursor-pointer">
                      🛑
                    </span>
                  </div>

                  <span className="text-[9px] text-slate-400 text-center uppercase tracking-widest block font-bold">
                    [ TABLET VIEWPORT - Live Calls ]
                  </span>
                </div>

                {/* 3. Laptop/Desktop Dashboard overview */}
                <div className="bg-[#202C33] border border-[#2A3942] rounded-3xl p-4 space-y-4 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[420px]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-xs font-extrabold text-white">System Logs Monitoring</span>
                    <Activity className="w-4 h-4 text-[#25D366] animate-pulse" />
                  </div>

                  {/* Telemetry charts summary */}
                  <div className="space-y-2 my-auto">
                    <div className="p-2.5 bg-[#111B21] rounded-xl border border-white/5 space-y-1.5">
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Memory Saturation</span>
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 w-[15%]" />
                      </div>
                      <span className="text-[10px] text-slate-300 font-semibold block">76MB / 512MB limit allocated</span>
                    </div>

                    <div className="p-2.5 bg-[#111B21] rounded-xl border border-white/5 space-y-1.5">
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">API Response Latency</span>
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-[#25D366] w-2/5" />
                      </div>
                      <span className="text-[10px] text-slate-300 font-semibold block">42ms average load</span>
                    </div>
                  </div>

                  <span className="text-[9px] text-slate-400 text-center uppercase tracking-widest block font-bold">
                    [ LAPTOP/DESKTOP VIEWPORT - Telemetry ]
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
