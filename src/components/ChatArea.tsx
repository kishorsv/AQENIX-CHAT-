import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Video, Search, Sparkles, Send, Paperclip, Smile, Image, MapPin, FileText, Star, Pin, CornerDownLeft, MoreVertical, Trash2, Edit3, Mic, X, Check, CheckCheck, Clock, ShieldAlert, Palette, Download, Eye, EyeOff, Shield, Plus, BarChart2, CheckCircle2, Wifi, WifiOff, RotateCw, Loader2, Zap, Play, Pause, Volume2, VolumeX, Square, Disc, Upload, Sliders, Pipette, Grid, Wallpaper, Link, RefreshCw, Clipboard, AlertCircle, Sun, Moon, Menu, ArrowUp, Bot, User as UserIcon, Film } from "lucide-react";
import { Chat, Message, User } from "../types";
import { EmojiPickerPopover } from "./EmojiPickerPopover";
import QuickReplyMenu from "./QuickReplyMenu";
import MarkdownMessage from "./MarkdownMessage";
import WelcomeScreen from "./WelcomeScreen";
import VeoVideoModal from "./VeoVideoModal";
import { uploadVoiceClipToStorage } from "../lib/storageService";

export interface BackgroundPattern {
  id: string;
  category: "pattern" | "color" | "wallpaper" | "custom";
  name: string;
  description: string;
  containerBg?: string;
  containerBgStyle?: React.CSSProperties;
  patternCss?: string;
  imageUrl?: string;
  previewClass?: string;
  isDark: boolean;
}

export const BACKGROUND_PATTERNS: BackgroundPattern[] = [
  // 1. HD Wallpaper Images
  {
    id: "img-cosmic",
    category: "wallpaper",
    name: "Cosmic Nebula",
    description: "Deep space starry cosmos wallpaper",
    imageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-cyberpunk",
    category: "wallpaper",
    name: "Cyberpunk City",
    description: "Vibrant neon night city streets",
    imageUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-nature",
    category: "wallpaper",
    name: "Pine Forest Mist",
    description: "Serene misty evergreen mountain woods",
    imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-sunset",
    category: "wallpaper",
    name: "Mountain Sunset",
    description: "Warm golden twilight over peaks",
    imageUrl: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-waves",
    category: "wallpaper",
    name: "Gradient Waves",
    description: "Modern vibrant pastel wave art",
    imageUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-abstract",
    category: "wallpaper",
    name: "Neon Fluid Art",
    description: "Abstract swirling neon paint glow",
    imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },
  {
    id: "img-beach",
    category: "wallpaper",
    name: "Tropical Beach",
    description: "Turquoise ocean waves & white sand",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    isDark: false,
  },
  {
    id: "img-cozy",
    category: "wallpaper",
    name: "Cozy Cafe",
    description: "Warm interior coffee shop ambiance",
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
    isDark: true,
  },

  // 2. Solid & Gradient Colors
  {
    id: "color-midnight",
    category: "color",
    name: "Midnight Black",
    description: "Pure dark obsidian canvas",
    containerBg: "bg-[#090d16]",
    previewClass: "bg-[#090d16]",
    isDark: true,
  },
  {
    id: "color-slate",
    category: "color",
    name: "Slate Graphite",
    description: "Cool charcoal slate gray background",
    containerBg: "bg-[#1e293b]",
    previewClass: "bg-[#1e293b]",
    isDark: true,
  },
  {
    id: "color-pure-white",
    category: "color",
    name: "Pure Minimal White",
    description: "Crisp ultra-clean white canvas",
    containerBg: "bg-white",
    previewClass: "bg-white border border-slate-200",
    isDark: false,
  },
  {
    id: "color-cream",
    category: "color",
    name: "Soft Warm Cream",
    description: "Gentle eye-friendly pastel cream",
    containerBg: "bg-[#fefce8]",
    previewClass: "bg-[#fefce8] border border-amber-200",
    isDark: false,
  },
  {
    id: "color-sunset",
    category: "color",
    name: "Sunset Glow",
    description: "Rich orange to purple gradient",
    containerBg: "bg-gradient-to-br from-orange-600 via-rose-600 to-purple-800",
    previewClass: "bg-gradient-to-br from-orange-600 via-rose-600 to-purple-800",
    isDark: true,
  },
  {
    id: "color-indigo",
    category: "color",
    name: "Royal Indigo",
    description: "Deep royal indigo to slate gradient",
    containerBg: "bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900",
    previewClass: "bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900",
    isDark: true,
  },
  {
    id: "color-emerald",
    category: "color",
    name: "Emerald Forest",
    description: "Deep green emerald glow gradient",
    containerBg: "bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950",
    previewClass: "bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950",
    isDark: true,
  },
  {
    id: "color-cyber",
    category: "color",
    name: "Cyber Violet",
    description: "Deep violet futuristic night",
    containerBg: "bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950",
    previewClass: "bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950",
    isDark: true,
  },
  {
    id: "color-ocean",
    category: "color",
    name: "Deep Ocean",
    description: "Ocean abyss deep blue gradient",
    containerBg: "bg-gradient-to-b from-blue-950 via-cyan-950 to-slate-950",
    previewClass: "bg-gradient-to-b from-blue-950 via-cyan-950 to-slate-950",
    isDark: true,
  },
  {
    id: "color-rose",
    category: "color",
    name: "Rose Blush",
    description: "Gentle soft pink rose gradient",
    containerBg: "bg-gradient-to-br from-rose-50 via-pink-100 to-slate-100",
    previewClass: "bg-gradient-to-br from-rose-50 via-pink-100 to-slate-100 border border-pink-200",
    isDark: false,
  },
  {
    id: "color-mint",
    category: "color",
    name: "Mint Refresh",
    description: "Soft mint teal pastel gradient",
    containerBg: "bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100",
    previewClass: "bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 border border-emerald-200",
    isDark: false,
  },

  // 3. Grid & Dot Patterns
  {
    id: "dark-dots",
    category: "pattern",
    name: "Dark Dot Matrix",
    description: "Subtle dark slate dot grid",
    containerBg: "bg-[#0b0f17]",
    patternCss: "bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-70",
    previewClass: "bg-[#0b0f17] bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] [background-size:10px_10px]",
    isDark: true,
  },
  {
    id: "cyber-grid",
    category: "pattern",
    name: "Cyber Blueprint",
    description: "Deep blue tech grid mesh",
    containerBg: "bg-[#060b18]",
    patternCss: "bg-[linear-gradient(to_right,rgba(59,130,246,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.15)_1px,transparent_1px)] bg-[size:24px_24px]",
    previewClass: "bg-[#060b18] bg-[linear-gradient(to_right,rgba(59,130,246,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.25)_1px,transparent_1px)] bg-[size:12px_12px]",
    isDark: true,
  },
  {
    id: "emerald-matrix",
    category: "pattern",
    name: "Emerald Matrix",
    description: "Dark emerald geometric grid",
    containerBg: "bg-[#04120f]",
    patternCss: "bg-[linear-gradient(to_right,rgba(16,185,129,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.15)_1px,transparent_1px)] bg-[size:20px_20px]",
    previewClass: "bg-[#04120f] bg-[linear-gradient(to_right,rgba(16,185,129,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.25)_1px,transparent_1px)] bg-[size:10px_10px]",
    isDark: true,
  },
  {
    id: "midnight-mesh",
    category: "pattern",
    name: "Midnight Mesh",
    description: "Dark indigo mesh with radial focus",
    containerBg: "bg-[#090914]",
    patternCss: "bg-[radial-gradient(#4338ca_1.5px,transparent_1.5px)] [background-size:14px_14px] opacity-80",
    previewClass: "bg-[#090914] bg-[radial-gradient(#4338ca_1.5px,transparent_1.5px)] [background-size:8px_8px]",
    isDark: true,
  },
  {
    id: "abstract-charcoal",
    category: "pattern",
    name: "Abstract Charcoal",
    description: "Minimalist dark slate texture",
    containerBg: "bg-[#111827]",
    patternCss: "bg-[radial-gradient(#4b5563_1.2px,transparent_1.2px)] [background-size:12px_12px] opacity-60",
    previewClass: "bg-[#111827] bg-[radial-gradient(#4b5563_1.2px,transparent_1.2px)] [background-size:8px_8px]",
    isDark: true,
  },
  {
    id: "default-light",
    category: "pattern",
    name: "Default Light Dots",
    description: "Classic light workspace canvas",
    containerBg: "bg-slate-100",
    patternCss: "bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]",
    previewClass: "bg-slate-100 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]",
    isDark: false,
  },

  // 4. Custom Options
  {
    id: "custom-img",
    category: "custom",
    name: "Custom Wallpaper",
    description: "Your uploaded or linked background image",
    isDark: true,
  },
  {
    id: "custom-color",
    category: "custom",
    name: "Custom Color",
    description: "Your chosen custom background color",
    isDark: true,
  },
];

function getSmartReplies(lastMsg?: Message): string[] {
  if (!lastMsg) {
    return ["Yes", "No", "Talk later", "Sounds good! 👍"];
  }

  if (lastMsg.type === "image") {
    return ["Great photo! 📷", "Yes, looks good!", "Thanks for sharing!"];
  }
  if (lastMsg.type === "location") {
    return ["On my way! 📍", "Yes, see you there!", "Talk later 🚗"];
  }
  if (lastMsg.type === "document") {
    return ["Received 📄", "I'll review now", "Talk later"];
  }
  if (lastMsg.type === "audio") {
    return ["Listening now 🎧", "Yes, got it!", "Talk later"];
  }

  const text = (lastMsg.text || "").toLowerCase();

  if (
    text.includes("?") ||
    text.includes("when") ||
    text.includes("time") ||
    text.includes("available") ||
    text.includes("free") ||
    text.includes("meet") ||
    text.includes("schedule") ||
    text.includes("can you") ||
    text.includes("are you")
  ) {
    return [
      "Yes",
      "No",
      "Talk later",
      "I'm available now 👍",
      "Let me check my schedule 📅",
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
      "Almost finished",
      "Talk later",
    ];
  }

  if (
    text.includes("thank") ||
    text.includes("thanks") ||
    text.includes("appreciation") ||
    text.includes("great")
  ) {
    return [
      "You're welcome! 😊",
      "Anytime!",
      "Glad to help!",
    ];
  }

  if (
    text.includes("hi") ||
    text.includes("hello") ||
    text.includes("hey")
  ) {
    return [
      "Hey! How can I help?",
      "Talk later",
      "Hi there!",
    ];
  }

  return [
    "Yes",
    "No",
    "Talk later",
    "Sounds good! 👍",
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

export interface EmojiCategory {
  id: string;
  name: string;
  icon: string;
  emojis: string[];
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: "popular",
    name: "Popular",
    icon: "🔥",
    emojis: [
      "👍", "❤️", "😂", "😮", "😢", "🔥", "🎉", "🙏", "👏", "🚀",
      "💯", "😍", "🤩", "🤔", "👀", "🥳", "✨", "🤝", "💡", "✅",
      "❌", "👎", "😎", "🙌", "🥰", "🤯", "💀", "💩", "😴", "💖"
    ],
  },
  {
    id: "smileys",
    name: "Smileys",
    icon: "😃",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃",
      "😉", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗", "😚", "😋",
      "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐",
      "🤨", "😐", "😑", "😶", "😏", "😒", "🙄", "😬", "🤥", "😌",
      "😔", "😪", "🤤", "😴", "😷", "🤒", "🤕", "🤢", "🤮", "🤧",
      "🥵", "🥶", "🥴", "😵", "🤯", "🤠", "🥳", "😎", "🤓", "🧐"
    ],
  },
  {
    id: "gestures",
    name: "Hands",
    icon: "👋",
    emojis: [
      "👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞",
      "🤟", "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "👍",
      "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝",
      "🙏", "✍️", "💅", "🤳", "💪", "🦾", "🦿", "🦵", "🦶", "👂"
    ],
  },
  {
    id: "hearts",
    name: "Hearts",
    icon: "❤️",
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔",
      "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "💌",
      "💋", "💎", "💯", "💥", "💫", "💦", "💨", "🕳️", "💣", "💬"
    ],
  },
  {
    id: "celebration",
    name: "Celebration",
    icon: "🎉",
    emojis: [
      "🎉", "🎊", "🎈", "🎂", "🎁", "🎗️", "🏆", "🏅", "🥇", "🥈",
      "🥉", "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏",
      "🎯", "🎮", "🕹️", "🎰", "🎲", "🧩", "🎨", "🎬", "🎤", "🎧",
      "🎼", "🎹", "🥁", "🎷", "🎺", "🎸", "🪕", "🎻", "🚗", "🚀"
    ],
  },
  {
    id: "nature",
    name: "Animals",
    icon: "🐶",
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯",
      "🦁", "🐮", "🐷", "🐸", "🐵", "🙈", "🙉", "🙊", "🐒", "🐔",
      "🐧", "🐦", "🐤", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴",
      "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐜", "🦟", "🦗", "🕷️",
      "🌸", "🌺", "🌻", "🌼", "🌷", "🌱", "🌲", "🌳", "🌴", "🌵"
    ],
  },
  {
    id: "food",
    name: "Food",
    icon: "🍕",
    emojis: [
      "🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐",
      "🍓", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🥑", "🍆",
      "🌽", "🌶️", "🥦", "🍄", "🍞", "🥐", "🥖", "🥨", "🥯", "🥞",
      "🧀", "🍖", "🍗", "🥩", "🍔", "🍟", "🍕", "🌭", "🥪", "🌮",
      "🌯", "🍿", "🍱", "🍣", "🍦", "🍧", "🍨", "🍩", "🍪", "🎂",
      "🍰", "🧁", "🍫", "🍬", "🍭", "☕", "🍵", "🧃", "🥤", "🧋"
    ],
  },
];

const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥", "🎉", "🙏", "👏", "🚀", "💯", "😍"];
const EXTENDED_EMOJIS = EMOJI_CATEGORIES.flatMap((c) => c.emojis).filter(
  (v, i, a) => a.indexOf(v) === i
);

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

function generateSyntheticAudioDataUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate * 1;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  function writeString(v: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      v.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sample = Math.sin(2 * Math.PI * 523.25 * t) * 0.3 + Math.sin(2 * Math.PI * 659.25 * t) * 0.2;
    view.setInt16(44 + i * 2, sample * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return "data:audio/wav;base64," + btoa(binary);
}

function VoiceMessagePlayer({ msg, isMe }: { msg: Message; isMe: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [hoverSeekSec, setHoverSeekSec] = useState<number | null>(null);
  const [hoverSeekX, setHoverSeekX] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const simulateTimerRef = useRef<any>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (msg.duration) {
      const parts = msg.duration.split(":");
      if (parts.length === 2) {
        const secs = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        if (!isNaN(secs) && secs > 0) setDurationSec(secs);
      }
    }
  }, [msg.duration]);

  const togglePlay = () => {
    if (!audioRef.current && msg.mediaUrl) {
      const aud = new Audio(msg.mediaUrl);
      audioRef.current = aud;
      aud.playbackRate = playbackRate;

      aud.ontimeupdate = () => {
        setCurrentTime(aud.currentTime);
        if (aud.duration && !isNaN(aud.duration)) {
          setDurationSec(aud.duration);
        }
      };

      aud.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
    }

    if (audioRef.current && msg.mediaUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.warn("Audio element playback catch, simulating UI audio wave:", err);
            simulatePlayback();
          });
      }
    } else {
      simulatePlayback();
    }
  };

  const simulatePlayback = () => {
    if (isPlaying) {
      if (simulateTimerRef.current) clearInterval(simulateTimerRef.current);
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    const total = durationSec || 8;
    simulateTimerRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= total) {
          clearInterval(simulateTimerRef.current);
          setIsPlaying(false);
          return 0;
        }
        return prev + 0.2;
      });
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (simulateTimerRef.current) {
        clearInterval(simulateTimerRef.current);
      }
    };
  }, []);

  const changeSpeed = () => {
    const rates = [1, 1.25, 1.5, 2];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const totalDuration = durationSec > 0 ? durationSec : 8;
  const progressPct = Math.min(100, (currentTime / totalDuration) * 100);

  // Dynamic bar heights for rich waveform
  const barHeights = [
    30, 55, 40, 75, 90, 60, 45, 80, 100, 65,
    35, 85, 70, 95, 50, 40, 80, 60, 85, 45,
    70, 90, 55, 35
  ];

  const handleWaveformSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const seekPct = clickX / rect.width;
    const seekTime = seekPct * totalDuration;

    setCurrentTime(seekTime);
    if (audioRef.current) {
      audioRef.current.currentTime = seekTime;
    }
  };

  const handleWaveformMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const seekPct = clickX / rect.width;
    setHoverSeekSec(seekPct * totalDuration);
    setHoverSeekX(clickX);
  };

  const handleWaveformMouseLeave = () => {
    setHoverSeekSec(null);
  };

  return (
    <div
      className={`p-3 rounded-2xl border flex flex-col gap-2.5 min-w-[250px] max-w-[300px] shadow-xs select-none ${
        isMe
          ? "bg-white/10 border-white/20 text-white"
          : "bg-slate-50 border-slate-200 text-slate-800"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Play/Pause Button */}
        <button
          id={`play-voice-btn-${msg.id}`}
          onClick={togglePlay}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 shadow-md cursor-pointer ${
            isMe
              ? "bg-white text-indigo-700 hover:bg-slate-100 ring-2 ring-white/30"
              : "bg-indigo-600 text-white hover:bg-indigo-700 ring-2 ring-indigo-400/30"
          }`}
          title={isPlaying ? "Pause voice note" : "Play voice note"}
        >
          {isPlaying ? (
            <Pause className="w-4.5 h-4.5 fill-current" />
          ) : (
            <Play className="w-4.5 h-4.5 fill-current ml-0.5" />
          )}
        </button>

        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          {/* Waveform & Seeking Container */}
          <div
            ref={waveformRef}
            onClick={handleWaveformSeek}
            onMouseMove={handleWaveformMouseMove}
            onMouseLeave={handleWaveformMouseLeave}
            className="relative h-8 w-full flex items-end gap-[2px] cursor-pointer group py-1 px-0.5"
            title="Click to seek audio position"
          >
            {/* Hover timestamp tooltip */}
            {hoverSeekSec !== null && (
              <div
                className="absolute -top-6 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow z-10 pointer-events-none"
                style={{ left: `${hoverSeekX}px` }}
              >
                {formatTime(hoverSeekSec)}
              </div>
            )}

            {/* Waveform Frequency Bars */}
            {barHeights.map((h, i) => {
              const barPct = (i / barHeights.length) * 100;
              const isPast = barPct <= progressPct;

              // Equalizer bouncing factor when playing
              let heightPct = h;
              if (isPlaying) {
                const phase = (i * 0.7 + currentTime * 10) % 3.14;
                heightPct = Math.max(25, Math.min(100, h * (0.6 + 0.5 * Math.sin(phase))));
              }

              return (
                <div
                  key={i}
                  className={`flex-1 rounded-full transition-all duration-100 ${
                    isPast
                      ? isMe
                        ? "bg-white shadow-2xs"
                        : "bg-indigo-600 shadow-2xs"
                      : isMe
                      ? "bg-white/30 hover:bg-white/50"
                      : "bg-slate-300 hover:bg-slate-400"
                  }`}
                  style={{
                    height: `${heightPct}%`,
                  }}
                />
              );
            })}
          </div>

          {/* Progress Bar Track with Scrubber */}
          <div
            onClick={handleWaveformSeek}
            className="relative w-full h-1.5 rounded-full overflow-visible bg-current/15 cursor-pointer group/track"
            title="Drag or click to seek audio duration"
          >
            {/* Filled Progress Track */}
            <div
              className={`h-full rounded-full transition-all duration-75 relative ${
                isMe ? "bg-white" : "bg-indigo-600"
              }`}
              style={{ width: `${progressPct}%` }}
            >
              {/* Glowing Scrubber Thumb */}
              <div
                className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full shadow-md border transition-transform group-hover/track:scale-125 ${
                  isMe
                    ? "bg-white border-indigo-600 ring-2 ring-white/50"
                    : "bg-indigo-600 border-white ring-2 ring-indigo-400/50"
                }`}
              />
            </div>
          </div>

          {/* Audio Duration & Playback Speed Controls */}
          <div className="flex items-center justify-between text-[10px] font-mono font-extrabold opacity-90 px-0.5 pt-0.5">
            <span className="flex items-center gap-1">
              <span>{formatTime(currentTime)}</span>
              <span className="opacity-50">/</span>
              <span className="opacity-70">{msg.duration || formatTime(totalDuration)}</span>
            </span>

            <button
              id={`speed-btn-${msg.id}`}
              onClick={changeSpeed}
              className={`px-1.5 py-0.2 rounded text-[9px] font-sans font-extrabold border transition cursor-pointer active:scale-95 ${
                isMe
                  ? "border-white/40 hover:bg-white/20 text-white"
                  : "border-slate-300 hover:bg-slate-200 text-slate-800"
              }`}
              title="Change playback speed (1x, 1.25x, 1.5x, 2x)"
            >
              {playbackRate}x
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[9px] font-semibold border-t pt-1.5 border-current/15 opacity-80">
        <span className="truncate flex items-center gap-1">
          <Mic className={`w-3 h-3 shrink-0 ${isMe ? "text-indigo-200" : "text-indigo-600"}`} />
          <span className="truncate">{msg.fileName || "voice_note.webm"}</span>
        </span>
        {msg.fileSize && <span className="font-mono text-[9px]">{msg.fileSize}</span>}
      </div>
    </div>
  );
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
  currentUserId?: string;
  onSendMessage: (text: string, type: string, extra?: any) => void;
  onMessageAction: (messageId: string, action: string, extra?: any) => void;
  onOpenCallScreen: (receiverId: string, type: "voice" | "video") => void;
  onToggleAIAssistant: () => void;
  onReportMessage: (messageId: string, reason: string) => void;
  networkMode?: "online" | "poor" | "offline";
  onFlushQueue?: () => void;
  isStreaming?: boolean;
  streamingMessageText?: string;
  onCancelGeneration?: () => void;
  onRenameChat?: (chatId: string, newTitle: string) => void;
  onDeleteChat?: (chatId: string) => void;
  aiStatus?: any;
  chatError?: string | null;
  onClearChatError?: () => void;
  onToggleMobileSidebar?: () => void;
  currentTheme?: "light" | "dark" | "system";
  onToggleTheme?: () => void;
}

export default function ChatArea({
  chat,
  messages,
  users,
  currentUserId = "user-me",
  onSendMessage,
  onMessageAction,
  onOpenCallScreen,
  onToggleAIAssistant,
  onReportMessage,
  networkMode = "online",
  onFlushQueue,
  isStreaming = false,
  streamingMessageText = "",
  onCancelGeneration,
  onRenameChat,
  onDeleteChat,
  aiStatus,
  chatError,
  onClearChatError,
  onToggleMobileSidebar,
  currentTheme = "dark",
  onToggleTheme,
}: ChatAreaProps) {
  const [inputText, setInputText] = useState(() => {
    return chat?.id ? localStorage.getItem(`aether_chat_draft_${chat.id}`) || "" : "";
  });
  const [replyingMessage, setReplyingMessage] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when messages update or streaming tokens arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingMessageText, isStreaming]);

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
  const [showVeoModal, setShowVeoModal] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [showBgSelector, setShowBgSelector] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [bgPatternId, setBgPatternId] = useState<string>(
    () => localStorage.getItem("aether_chat_bg") || "img-cosmic"
  );
  const [customBgImage, setCustomBgImage] = useState<string>(
    () => localStorage.getItem("aether_chat_custom_bg_img") || "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80"
  );
  const [customBgColor, setCustomBgColor] = useState<string>(
    () => localStorage.getItem("aether_chat_custom_bg_color") || "#090d16"
  );
  const [bgOverlayOpacity, setBgOverlayOpacity] = useState<number>(
    () => Number(localStorage.getItem("aether_chat_bg_overlay") || "30")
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

  // Apply saved chat window background CSS variable on mount
  useEffect(() => {
    try {
      const savedBg = localStorage.getItem("aether_chat_window_bg_css_var");
      if (savedBg) {
        document.documentElement.style.setProperty("--chat-window-bg", savedBg);
      }
    } catch (e) {
      console.error("Failed to restore chat window bg css var", e);
    }
  }, []);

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
  const [showComposerEmojiPicker, setShowComposerEmojiPicker] = useState(false);
  const [showQuickReplyMenu, setShowQuickReplyMenu] = useState(false);
  const [composerEmojiCategory, setComposerEmojiCategory] = useState("popular");
  const [composerEmojiSearch, setComposerEmojiSearch] = useState("");
  const [reactionEmojiCategory, setReactionEmojiCategory] = useState("popular");
  const [reactionEmojiSearch, setReactionEmojiSearch] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingPaused, setIsRecordingPaused] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  // Recorded Voice Clip Preview state
  const [voicePreview, setVoicePreview] = useState<{
    blob: Blob;
    url: string;
    durationSeconds: number;
    durationFormatted: string;
    fileSize: string;
    fileName: string;
  } | null>(null);
  const [previewIsPlaying, setPreviewIsPlaying] = useState(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);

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

  let bgContainerStyle: React.CSSProperties = {};
  let isWallpaperOrCustomImage = false;

  if (bgPatternId === "custom-img" && customBgImage) {
    isWallpaperOrCustomImage = true;
    bgContainerStyle = {
      backgroundImage: `url(${customBgImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  } else if (bgPatternId === "custom-color" && customBgColor) {
    bgContainerStyle = {
      backgroundColor: customBgColor,
    };
  } else if (activePattern.category === "wallpaper" && activePattern.imageUrl) {
    isWallpaperOrCustomImage = true;
    bgContainerStyle = {
      backgroundImage: `url(${activePattern.imageUrl})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  }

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
    if (isRecording && !isRecordingPaused) {
      recordingTimerRef.current = setInterval(() => {
        setRecordSeconds((p) => p + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (!isRecording) {
        setRecordSeconds(0);
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording, isRecordingPaused]);

  const lastReceivedMsg = [...messages].reverse().find((m) => m.senderId !== "user-me");
  const lastSender = users.find((u) => u.id === lastReceivedMsg?.senderId);

  const [dynamicSmartReplies, setDynamicSmartReplies] = useState<string[]>([]);
  const [isGeneratingSmartReplies, setIsGeneratingSmartReplies] = useState(false);
  const [smartReplySource, setSmartReplySource] = useState<"ai" | "rule">("rule");

  // AI Smart Reply Auto-Analysis Effect
  useEffect(() => {
    if (!chat || !lastReceivedMsg) {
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
  }, [lastReceivedMsg?.id, chat?.id]);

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

  const handleRegenerateSmartReplies = () => {
    if (!lastReceivedMsg || !chat) return;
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

  const startVoiceRecording = async () => {
    // If an existing preview was open, clean it up
    if (voicePreview) {
      URL.revokeObjectURL(voicePreview.url);
      setVoicePreview(null);
    }
    setPreviewIsPlaying(false);
    setPreviewCurrentTime(0);

    setIsRecording(true);
    setIsRecordingPaused(false);
    setRecordSeconds(0);
    audioChunksRef.current = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

        const options = mimeType ? { mimeType } : undefined;
        const mediaRecorder = new MediaRecorder(stream, options);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.start(100);
      }
    } catch (err) {
      console.warn("Microphone access unavailable or denied, falling back to simulated recorder mode:", err);
    }
  };

  const togglePauseVoiceRecording = () => {
    if (mediaRecorderRef.current) {
      if (isRecordingPaused) {
        try { mediaRecorderRef.current.resume(); } catch (e) {}
        setIsRecordingPaused(false);
      } else {
        try { mediaRecorderRef.current.pause(); } catch (e) {}
        setIsRecordingPaused(true);
      }
    } else {
      setIsRecordingPaused(!isRecordingPaused);
    }
  };

  const cancelVoiceRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch (e) {}
    }
    mediaRecorderRef.current = null;

    setIsRecording(false);
    setIsRecordingPaused(false);
    setRecordSeconds(0);
    audioChunksRef.current = [];

    if (voicePreview) {
      URL.revokeObjectURL(voicePreview.url);
      setVoicePreview(null);
    }
    setPreviewIsPlaying(false);
    setPreviewCurrentTime(0);
  };

  const stopAndPreviewVoiceRecording = async () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    const finalSeconds = Math.max(1, recordSeconds);

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch (e) {}
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;

    setIsRecording(false);
    setIsRecordingPaused(false);
    setRecordSeconds(0);

    let audioBlob: Blob | null = null;
    const mimeType = recorder?.mimeType || "audio/webm";
    if (audioChunksRef.current.length > 0) {
      audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
    }

    if (!audioBlob || audioBlob.size === 0) {
      const syntheticBase64 = generateSyntheticAudioDataUrl();
      const res = await fetch(syntheticBase64);
      audioBlob = await res.blob();
    }

    const previewUrl = URL.createObjectURL(audioBlob);
    const formattedDuration = `${Math.floor(finalSeconds / 60)}:${(finalSeconds % 60).toString().padStart(2, "0")}`;
    const extension = mimeType.includes("mp4") ? "mp4" : "webm";
    const fileName = `voice_note_${Date.now()}.${extension}`;
    const sizeKb = Math.round(audioBlob.size / 1024);
    const fileSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, sizeKb)} KB`;

    setVoicePreview({
      blob: audioBlob,
      url: previewUrl,
      durationSeconds: finalSeconds,
      durationFormatted: formattedDuration,
      fileSize,
      fileName,
    });
    setPreviewIsPlaying(false);
    setPreviewCurrentTime(0);
  };

  const togglePlayPreview = () => {
    if (!previewAudioRef.current) return;
    if (previewIsPlaying) {
      previewAudioRef.current.pause();
      setPreviewIsPlaying(false);
    } else {
      previewAudioRef.current.play().then(() => {
        setPreviewIsPlaying(true);
      }).catch((e) => console.warn("Preview play error:", e));
    }
  };

  const handlePreviewSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!previewAudioRef.current || !voicePreview) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = pct * (voicePreview.durationSeconds || previewAudioRef.current.duration || 1);
    previewAudioRef.current.currentTime = newTime;
    setPreviewCurrentTime(newTime);
  };

  const sendVoiceClip = async (
    targetBlob?: Blob,
    targetDuration?: string,
    targetFileName?: string,
    targetFileSize?: string
  ) => {
    const blobToSend = targetBlob || voicePreview?.blob;
    const duration = targetDuration || voicePreview?.durationFormatted || "0:01";
    const fileName = targetFileName || voicePreview?.fileName || `voice_note_${Date.now()}.webm`;
    const fileSize = targetFileSize || voicePreview?.fileSize || "48 KB";

    if (!blobToSend) return;

    setIsUploadingAudio(true);
    try {
      // Primary: Upload audio blob to Firebase Cloud Storage!
      const uploadResult = await uploadVoiceClipToStorage(blobToSend, currentUserId || "user-me", fileName);

      onSendMessage("Dispatched audio brief note", "audio", {
        mediaUrl: uploadResult.downloadUrl,
        duration: duration,
        fileName: uploadResult.fileName,
        fileSize: uploadResult.fileSize,
        replyToId: replyingMessage?.id,
      });
      setReplyingMessage(null);
    } catch (err) {
      console.error("Failed to upload audio to Firebase Storage, sending with fallback:", err);
    } finally {
      setIsUploadingAudio(false);
      if (voicePreview) {
        URL.revokeObjectURL(voicePreview.url);
        setVoicePreview(null);
      }
      setPreviewIsPlaying(false);
      setPreviewCurrentTime(0);
      audioChunksRef.current = [];
    }
  };

  const stopAndDirectSendVoiceRecording = async () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    const finalSeconds = Math.max(1, recordSeconds);

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch (e) {}
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;

    setIsRecording(false);
    setIsRecordingPaused(false);
    setRecordSeconds(0);

    let audioBlob: Blob | null = null;
    const mimeType = recorder?.mimeType || "audio/webm";
    if (audioChunksRef.current.length > 0) {
      audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
    }

    if (!audioBlob || audioBlob.size === 0) {
      const syntheticBase64 = generateSyntheticAudioDataUrl();
      const res = await fetch(syntheticBase64);
      audioBlob = await res.blob();
    }

    const formattedDuration = `${Math.floor(finalSeconds / 60)}:${(finalSeconds % 60).toString().padStart(2, "0")}`;
    const extension = mimeType.includes("mp4") ? "mp4" : "webm";
    const fileName = `voice_note_${Date.now()}.${extension}`;
    const sizeKb = Math.round(audioBlob.size / 1024);
    const fileSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, sizeKb)} KB`;

    await sendVoiceClip(audioBlob, formattedDuration, fileName, fileSize);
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
    <div id="chat-area-container" className="flex-1 flex flex-col h-full bg-[#0D1426] text-[#F4F3FA] relative overflow-hidden">
      
      {/* Atmospheric blue-violet gradient glow at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[240px] bg-[radial-gradient(ellipse_at_top,_rgba(118,41,232,0.12),_transparent_70%)] pointer-events-none z-0" />

      {/* Top chat area header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#0D1426] border-b border-[#293047] z-10 shadow-xs transition-colors relative">
        <div className="flex items-center gap-3">
          {onToggleMobileSidebar && (
            <button
              id="mobile-sidebar-toggle-btn"
              onClick={onToggleMobileSidebar}
              className="md:hidden p-2 -ml-1 text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B] rounded-lg transition cursor-pointer"
              title="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] flex items-center justify-center text-white shadow-md shadow-[#7629E8]/30 font-bold text-xs shrink-0">
            {chat.type === "ai_chat" ? (
              <Sparkles className="w-4 h-4 text-white" />
            ) : (
              chat.name.slice(0, 2).toUpperCase()
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-[#F4F3FA] leading-tight truncate">
                {chat.name}
              </h3>
              {onRenameChat && (
                <button
                  id="header-rename-chat-btn"
                  onClick={() => {
                    const newTitle = prompt("Enter new title for conversation:", chat.name);
                    if (newTitle && newTitle.trim()) {
                      onRenameChat(chat.id, newTitle.trim());
                    }
                  }}
                  className="p-1 hover:bg-[#171B2B] rounded text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                  title="Rename conversation"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              {onDeleteChat && (
                <button
                  id="header-delete-chat-btn"
                  onClick={() => {
                    if (confirm(`Delete conversation "${chat.name}"? This cannot be undone.`)) {
                      onDeleteChat(chat.id);
                    }
                  }}
                  className="p-1 hover:bg-rose-950/60 rounded text-[#A4A8BB] hover:text-rose-400 transition cursor-pointer"
                  title="Delete conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-[#A4A8BB]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9B5CFF] animate-pulse" />
                <span className="truncate">{aiStatus?.activeModel || "gemini-3.8-flash"}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Theme Toggle Button */}
          {onToggleTheme && (
            <button
              id="theme-toggle-btn"
              onClick={onToggleTheme}
              className="p-2 rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B] transition cursor-pointer"
              title={`Switch to ${currentTheme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {currentTheme === "dark" ? (
                <Sun className="w-4.5 h-4.5 text-amber-400" />
              ) : (
                <Moon className="w-4.5 h-4.5 text-slate-300" />
              )}
            </button>
          )}

          {chat.type === "one-to-one" && (
            <>
              <button
                id="voice-call-trigger-btn"
                onClick={() => onOpenCallScreen(getOtherParticipantId(), "voice")}
                className="p-2 hover:bg-[#171B2B] rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                title="Voice Call"
              >
                <Phone className="w-4.5 h-4.5" />
              </button>
              <button
                id="video-call-trigger-btn"
                onClick={() => onOpenCallScreen(getOtherParticipantId(), "video")}
                className="p-2 hover:bg-[#171B2B] rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] transition cursor-pointer"
                title="Video Call"
              >
                <Video className="w-4.5 h-4.5" />
              </button>
            </>
          )}

          <button
            id="chat-search-toggle"
            onClick={() => {
              setChatSearchOpen(!chatSearchOpen);
              if (showBgSelector) setShowBgSelector(false);
            }}
            className={`p-2 rounded-lg transition cursor-pointer ${
              chatSearchOpen
                ? "bg-[#171B2B] text-[#9B5CFF]"
                : "text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#F4F3FA]"
            }`}
            title="Search Messages"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          <button
            id="ai-assistant-panel-toggle"
            onClick={onToggleAIAssistant}
            className="hidden sm:flex items-center gap-1 p-2 hover:bg-[#171B2B] rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] transition text-xs font-semibold cursor-pointer"
            title="Toggle AI Companion Panel"
          >
            <Sparkles className="w-4 h-4 text-[#9B5CFF]" />
            <span>Assistant</span>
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
              className={`p-2 rounded-lg transition cursor-pointer ${
                showSettingsMenu
                  ? "bg-[#171B2B] text-[#F4F3FA]"
                  : "text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#F4F3FA]"
              }`}
              title="Chat Options"
            >
              <MoreVertical className="w-4.5 h-4.5" />
            </button>

            {showSettingsMenu && (
              <div
                id="chat-settings-dropdown-menu"
                className="absolute right-0 mt-2 w-56 bg-[#171B2B] border border-[#293047] rounded-xl shadow-2xl z-50 py-1.5 animate-fade-in text-[#F4F3FA]"
              >
                <div className="px-3 py-1.5 border-b border-[#293047] text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider">
                  Chat Settings
                </div>

                <button
                  id="export-chat-json-btn"
                  onClick={handleExportChat}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#F4F3FA] hover:bg-[#0D1426] hover:text-[#9B5CFF] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#9B5CFF]" />
                  <div className="flex flex-col">
                    <span>Export Chat (JSON)</span>
                    <span className="text-[10px] text-[#A4A8BB] font-normal">Download full message archive</span>
                  </div>
                </button>

                <button
                  id="menu-bg-selector-btn"
                  onClick={() => {
                    setShowBgSelector(!showBgSelector);
                    setShowSettingsMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#F4F3FA] hover:bg-[#0D1426] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Palette className="w-4 h-4 text-[#A4A8BB]" />
                  <span>Change Background</span>
                </button>

                <button
                  id="menu-starred-filter-btn"
                  onClick={() => {
                    setChatSearchOpen(true);
                    setChatSearchQuery("starred");
                    setShowSettingsMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#F4F3FA] hover:bg-[#0D1426] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>Starred Messages</span>
                </button>

                <div className="px-3 py-1.5 border-t border-[#293047] mt-1 bg-[#0D1426]/50 text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Privacy</span>
                </div>

                <button
                  id="toggle-read-receipts-btn"
                  onClick={handleToggleReadReceipts}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#F4F3FA] hover:bg-[#0D1426] flex items-center justify-between transition cursor-pointer"
                  title={readReceiptsEnabled ? "Click to disable read receipts" : "Click to enable read receipts"}
                >
                  <div className="flex items-center gap-2.5">
                    {readReceiptsEnabled ? (
                      <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[#A4A8BB] shrink-0" />
                    )}
                    <div className="flex flex-col">
                      <span>Read Receipts</span>
                      <span className="text-[10px] text-[#A4A8BB] font-normal">
                        {readReceiptsEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`w-8 h-4.5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out shrink-0 ${
                      readReceiptsEnabled ? "bg-emerald-500" : "bg-[#293047]"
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
          customBgImage={customBgImage}
          onCustomBgImageChange={(url) => {
            setCustomBgImage(url);
            localStorage.setItem("aether_chat_custom_bg_img", url);
          }}
          customBgColor={customBgColor}
          onCustomBgColorChange={(color) => {
            setCustomBgColor(color);
            localStorage.setItem("aether_chat_custom_bg_color", color);
          }}
          bgOverlayOpacity={bgOverlayOpacity}
          onBgOverlayOpacityChange={(opacity) => {
            setBgOverlayOpacity(opacity);
            localStorage.setItem("aether_chat_bg_overlay", opacity.toString());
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
      <div
        className={`flex-1 overflow-y-auto px-6 py-4 space-y-4 relative scrollbar-thin transition-all duration-300 ${
          activePattern.containerBg || ""
        }`}
        style={bgContainerStyle}
      >
        {/* Dark Overlay for Wallpapers/Custom Photos to guarantee high message contrast */}
        {isWallpaperOrCustomImage && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-0 bg-black"
            style={{ opacity: bgOverlayOpacity / 100 }}
          />
        )}

        {/* Pattern CSS background texture */}
        {activePattern.category === "pattern" && activePattern.patternCss && (
          <div className={`absolute inset-0 pointer-events-none transition-all duration-300 ${activePattern.patternCss}`} />
        )}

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
            chatSearchQuery ? (
              <motion.div
                key="empty-search"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-center py-24 text-slate-400 italic text-xs w-full"
              >
                No matching messages found for &ldquo;{chatSearchQuery}&rdquo;.
              </motion.div>
            ) : (
              <WelcomeScreen
                key="welcome-screen"
                onSelectPrompt={(promptText) => onSendMessage(promptText, "text")}
                activeModel={aiStatus?.activeModel}
              />
            )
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
                {/* Assistant Name & Avatar Header */}
                {!isMe && (
                  <div className="flex items-center gap-2 mb-1.5 px-0.5 text-xs font-semibold text-[#F4F3FA]">
                    <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#7629E8]/30">
                      <Sparkles className="w-3 h-3 text-white" />
                    </div>
                    <span className="truncate">{senderName}</span>
                    <span className="text-[10px] font-normal text-[#A4A8BB] font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                )}

                {/* Bubble card */}
                <div className={`max-w-[88%] sm:max-w-2xl rounded-2xl p-4 shadow-sm relative transition-all ${
                  isMe
                    ? "bg-[#171B2B] text-[#F4F3FA] rounded-tr-xs border border-[#7629E8]/40 shadow-md shadow-[#7629E8]/5"
                    : "bg-[#0D1426] text-[#F4F3FA] rounded-tl-xs border border-[#293047] shadow-sm"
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
                    <div className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider mb-1 ${isMe ? "text-slate-300" : "text-slate-900 dark:text-slate-100"}`}>
                      <Pin className="w-3 h-3 fill-slate-400" /> Pinned Message
                    </div>
                  )}

                  {/* Group Participant Name eyebrow */}
                  {!isMe && chat.type === "group" && (
                    <span className="text-[10px] font-bold text-slate-900 dark:text-slate-100 block mb-1">
                      {senderName}
                    </span>
                  )}

                  {/* Nested Message Reply reference */}
                  {repliesTo && (
                    <div className={`text-[10px] border-l-2 p-2 rounded mb-2 font-medium truncate ${
                      isMe ? "bg-slate-800/80 border-slate-400 text-slate-200" : "bg-slate-50 dark:bg-slate-800 border-indigo-500 text-slate-600 dark:text-slate-300"
                    }`}>
                      <span className="font-bold block text-[9px] uppercase tracking-wider">
                        Replying to {getSenderName(repliesTo.senderId)}
                      </span>
                      {renderHighlightedText(repliesTo.text, chatSearchQuery, isMe)}
                    </div>
                  )}

                  {/* Text or Rich message content */}
                  <div className="text-xs sm:text-sm leading-relaxed font-normal break-words">
                    {msg.type === "text" && (
                      msg.text.startsWith("📊 POLL:") ? (
                        <PollCard msg={msg} isMe={isMe} />
                      ) : chatSearchQuery ? (
                        renderHighlightedText(msg.text, chatSearchQuery, isMe)
                      ) : (
                        <MarkdownMessage content={msg.text} isUser={isMe} />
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

                    {msg.type === "video" && (
                      <div className="space-y-2">
                        <div className="relative rounded-xl overflow-hidden bg-black/95 border border-[#293047] shadow-lg flex items-center justify-center">
                          <video
                            src={msg.mediaUrl}
                            controls
                            playsInline
                            className="w-full max-h-72 object-contain mx-auto"
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#A4A8BB]">
                          <span className="flex items-center gap-1.5 truncate">
                            <Film className="w-3.5 h-3.5 text-[#9B5CFF] shrink-0" />
                            <span className="truncate">{renderHighlightedText(msg.text || msg.fileName || "Veo 3 Video", chatSearchQuery, isMe)}</span>
                          </span>
                          {msg.mediaUrl && (
                            <a
                              href={msg.mediaUrl}
                              download="ayqenix-veo-video.mp4"
                              className="text-[#9B5CFF] hover:text-[#b482ff] flex items-center gap-1 shrink-0 ml-2 cursor-pointer font-bold"
                              title="Download MP4"
                            >
                              <Download className="w-3 h-3" />
                              <span>Save</span>
                            </a>
                          )}
                        </div>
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
                      <VoiceMessagePlayer msg={msg} isMe={isMe} />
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
                      className={`absolute z-30 bottom-8 ${isMe ? "right-0" : "left-0"} bg-white border border-slate-200 rounded-2xl shadow-2xl p-3 w-72 max-w-[90vw] animate-fade-in flex flex-col gap-2`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                        <span className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                          <Smile className="w-4 h-4 text-indigo-600" /> React to message
                        </span>
                        <button
                          onClick={() => setEmojiPickerMsgId(null)}
                          className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Reaction Category Tabs */}
                      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
                        {EMOJI_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => setReactionEmojiCategory(cat.id)}
                            className={`p-1 rounded-lg text-xs transition cursor-pointer shrink-0 ${
                              reactionEmojiCategory === cat.id
                                ? "bg-indigo-600 text-white shadow-2xs scale-105"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                            title={cat.name}
                          >
                            <span>{cat.icon}</span>
                          </button>
                        ))}
                      </div>

                      {/* Emoji Grid */}
                      <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto p-1 scrollbar-thin">
                        {(
                          EMOJI_CATEGORIES.find((c) => c.id === reactionEmojiCategory)?.emojis ||
                          EMOJI_CATEGORIES[0].emojis
                        ).map((em, idx) => {
                          const myReaction = msg.reactions?.find((r) => r.userId === "user-me");
                          const isSelected = myReaction?.emoji === em;
                          return (
                            <button
                              key={idx}
                              id={`picker-emoji-${msg.id}-${idx}`}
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
                      id={`copy-btn-${msg.id}`}
                      onClick={() => {
                        navigator.clipboard.writeText(msg.text);
                        setCopiedMessageId(msg.id);
                        setTimeout(() => setCopiedMessageId(null), 2000);
                      }}
                      className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition cursor-pointer"
                      title={copiedMessageId === msg.id ? "Copied!" : "Copy content"}
                    >
                      {copiedMessageId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Clipboard className="w-3.5 h-3.5" />
                      )}
                    </button>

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

        {/* Live Streaming Assistant Message Bubble */}
        {isStreaming && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-start relative group w-full mb-3"
          >
            <div className={`max-w-md rounded-2xl p-4 shadow-md rounded-tl-none border ${
              activePattern.isDark
                ? "bg-slate-900/95 text-slate-100 border-purple-500/50 shadow-purple-900/10"
                : "bg-white text-slate-800 border-purple-200 shadow-purple-500/5"
            }`}>
              <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-purple-100/50">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-purple-600 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>AYQENIX Real AI Generating</span>
                </span>
                {onCancelGeneration && (
                  <button
                    onClick={onCancelGeneration}
                    className="px-2 py-0.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[10px] font-bold flex items-center gap-1 transition cursor-pointer border border-rose-200"
                    title="Stop AI generation"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" /> Stop
                  </button>
                )}
              </div>
              <div className="text-xs leading-relaxed font-sans whitespace-pre-wrap font-medium">
                {streamingMessageText || "Reasoning over prompt..."}
                <span className="inline-block w-1.5 h-3.5 bg-purple-500 animate-pulse ml-0.5 align-middle" />
              </div>
            </div>
          </motion.div>
        )}

        {/* AI Error Notification Banner */}
        {chatError && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl text-xs flex items-center justify-between gap-3 mb-3 animate-shake shadow-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-rose-950">Provider Generation Issue</span>
                <span className="text-[11px] text-rose-700">{chatError}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  onClearChatError?.();
                  const lastUserMsg = [...messages].reverse().find((m) => m.senderId === "user-me");
                  if (lastUserMsg) {
                    onSendMessage(lastUserMsg.text, "text");
                  }
                }}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
              >
                Retry
              </button>
              {onClearChatError && (
                <button
                  onClick={onClearChatError}
                  className="text-rose-400 hover:text-rose-700 text-sm font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom scroll anchor ref */}
        <div ref={messagesEndRef} className="h-2" />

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
      <div className="bg-[#0D1426] border-t border-[#293047] px-4 sm:px-6 py-3.5 z-10 flex flex-col gap-2.5 transition-colors">
        
        {/* AI-Powered Smart Replies Suggestions Row */}
        {lastReceivedMsg && dynamicSmartReplies.length > 0 && !editingMessage && (
          <div id="smart-replies-container" className="flex flex-col gap-1.5 animate-fade-in bg-[#171B2B] p-2 rounded-2xl border border-[#293047] shadow-sm">
            <div className="flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9B5CFF] bg-[#7629E8]/20 px-2.5 py-0.5 rounded-full border border-[#7629E8]/40 shadow-xs">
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

              <div className="flex items-center gap-1.5">
                <button
                  id="open-quick-reply-menu-header-btn"
                  onClick={() => setShowQuickReplyMenu(true)}
                  className="flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-900 border border-indigo-200/80 px-2.5 py-0.5 rounded-lg transition-all duration-150 cursor-pointer shadow-2xs"
                  title="Open full AI Quick Reply Menu"
                >
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span className="hidden sm:inline">Quick Reply Menu</span>
                </button>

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
          
          {/* Audio voice preview player */}
          {voicePreview ? (
            <div className="flex-1 bg-[#0C1020] text-white border border-[#293047] px-3.5 sm:px-4 py-2.5 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between font-semibold shadow-xl animate-fade-in text-xs gap-3">
              <audio
                ref={previewAudioRef}
                src={voicePreview.url}
                onTimeUpdate={() => {
                  if (previewAudioRef.current) {
                    setPreviewCurrentTime(previewAudioRef.current.currentTime);
                  }
                }}
                onEnded={() => {
                  setPreviewIsPlaying(false);
                  setPreviewCurrentTime(0);
                }}
              />

              {/* Play/Pause & Audio scrubber */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  id="btn-play-voice-preview"
                  onClick={togglePlayPreview}
                  className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] flex items-center justify-center text-white shrink-0 shadow-md shadow-[#7629E8]/30 transition active:scale-95 cursor-pointer"
                  title={previewIsPlaying ? "Pause voice preview" : "Play voice preview"}
                >
                  {previewIsPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  )}
                </button>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
                    <span className="text-[#9B5CFF] flex items-center gap-1.5 font-sans uppercase tracking-wider text-[10px]">
                      <Mic className="w-3 h-3 text-[#9B5CFF]" /> Voice Clip Preview
                    </span>
                    <span className="text-[#A4A8BB]">
                      {Math.floor(previewCurrentTime / 60)}:{(Math.floor(previewCurrentTime) % 60).toString().padStart(2, "0")} / {voicePreview.durationFormatted} <span className="text-[#A4A8BB]/50 text-[10px]">({voicePreview.fileSize})</span>
                    </span>
                  </div>

                  {/* Interactive Scrubbable Waveform / Progress Track */}
                  <div
                    onClick={handlePreviewSeek}
                    className="relative w-full h-2.5 rounded-full bg-[#171B2B] border border-[#293047] overflow-hidden cursor-pointer group flex items-center"
                    title="Click or drag to seek audio"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-[#7629E8] via-[#9B5CFF] to-sky-400 transition-all duration-75 rounded-full"
                      style={{
                        width: `${Math.min(100, Math.max(0, (previewCurrentTime / (voicePreview.durationSeconds || 1)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-2 shrink-0 border-t sm:border-t-0 border-[#293047] pt-2 sm:pt-0">
                <button
                  type="button"
                  id="btn-discard-voice-preview"
                  onClick={cancelVoiceRecording}
                  disabled={isUploadingAudio}
                  className="px-2.5 py-1.5 bg-[#171B2B] hover:bg-rose-950/40 text-[#A4A8BB] hover:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer border border-[#293047]"
                  title="Discard voice clip"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Discard</span>
                </button>

                <button
                  type="button"
                  id="btn-rerecord-voice-preview"
                  onClick={startVoiceRecording}
                  disabled={isUploadingAudio}
                  className="px-2.5 py-1.5 bg-[#171B2B] hover:bg-[#202538] text-[#A4A8BB] hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer border border-[#293047]"
                  title="Record new clip"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#9B5CFF]" />
                  <span className="hidden sm:inline">Re-record</span>
                </button>

                <button
                  type="button"
                  id="btn-send-voice-clip"
                  onClick={() => sendVoiceClip()}
                  disabled={isUploadingAudio}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#7629E8]/30 transition active:scale-95 cursor-pointer disabled:opacity-50"
                  title="Upload to Firebase Storage and send"
                >
                  {isUploadingAudio ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving to Firebase...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Voice Clip</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : isRecording ? (
            /* Active Audio Recording Banner */
            <div className="flex-1 bg-[#0C1020] text-white border border-[#293047] px-4 py-3 rounded-2xl flex items-center justify-between font-semibold shadow-lg animate-fade-in text-xs gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex items-center justify-center shrink-0">
                  {!isRecordingPaused && (
                    <span className="w-3.5 h-3.5 rounded-full bg-rose-500 animate-ping absolute" />
                  )}
                  <span className={`w-3.5 h-3.5 rounded-full relative flex items-center justify-center ${isRecordingPaused ? "bg-amber-500" : "bg-rose-600 shadow-md shadow-rose-500/50"}`}>
                    <Mic className="w-2 h-2 text-white" />
                  </span>
                </div>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs text-white uppercase tracking-wider">
                      {isRecordingPaused ? "Recording Paused" : "Recording Audio Clip"}
                    </span>
                    <span className="font-mono text-xs font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/80">
                      {Math.floor(recordSeconds / 60).toString().padStart(2, "0")}:{(recordSeconds % 60).toString().padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 h-3 mt-1">
                    {[40, 70, 30, 90, 60, 100, 45, 80, 50, 75, 35, 95].map((h, i) => (
                      <div
                        key={i}
                        className={`w-1 rounded-full bg-rose-500 transition-all duration-150 ${
                          !isRecordingPaused ? "animate-pulse" : "opacity-40"
                        }`}
                        style={{
                          height: !isRecordingPaused ? `${Math.max(25, h * (i % 2 === 0 ? 1 : 0.6))}%` : "30%",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  id="cancel-voice-btn"
                  onClick={cancelVoiceRecording}
                  disabled={isUploadingAudio}
                  className="px-2.5 py-1.5 bg-[#171B2B] hover:bg-rose-950/40 text-slate-300 hover:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-[#293047]"
                  title="Discard recording"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Discard</span>
                </button>

                <button
                  id="pause-voice-btn"
                  onClick={togglePauseVoiceRecording}
                  disabled={isUploadingAudio}
                  className="p-2 bg-[#171B2B] hover:bg-[#202538] text-slate-200 rounded-xl transition cursor-pointer border border-[#293047]"
                  title={isRecordingPaused ? "Resume recording" : "Pause recording"}
                >
                  {isRecordingPaused ? <Play className="w-4 h-4 fill-current text-emerald-400" /> : <Pause className="w-4 h-4 fill-current text-amber-400" />}
                </button>

                {/* Stop & Review Button */}
                <button
                  id="review-voice-btn"
                  onClick={stopAndPreviewVoiceRecording}
                  disabled={isUploadingAudio}
                  className="px-3 py-1.5 bg-[#171B2B] hover:bg-[#202538] text-[#9B5CFF] hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-[#9B5CFF]/40 shadow-sm"
                  title="Stop recording and preview before sending"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Review</span>
                </button>

                {/* Direct Send Button */}
                <button
                  id="submit-voice-btn"
                  onClick={stopAndDirectSendVoiceRecording}
                  disabled={isUploadingAudio}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#7629E8]/30 transition cursor-pointer active:scale-95 disabled:opacity-50"
                  title="Upload to Firebase Storage and send now"
                >
                  {isUploadingAudio ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Send</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Attachments dropdown trigger */}
              <div className="relative">
                <button
                  id="attachments-dropdown-trigger"
                  onClick={() => {
                    setShowAttachments(!showAttachments);
                    setShowComposerEmojiPicker(false);
                    setShowQuickReplyMenu(false);
                  }}
                  className={`p-2.5 rounded-lg transition cursor-pointer ${showAttachments ? "bg-[#171B2B] text-[#9B5CFF]" : "text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#F4F3FA]"}`}
                  title="Attach media or document"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                {/* Attachments Panel dropdown card */}
                {showAttachments && (
                  <div className="absolute bottom-12 left-0 bg-[#171B2B] border border-[#293047] rounded-2xl p-2 shadow-2xl flex flex-col gap-1 z-30 min-w-[160px] animate-slide-up text-[#F4F3FA]">
                    <button
                      id="attach-veo-video"
                      onClick={() => {
                        setShowAttachments(false);
                        setShowVeoModal(true);
                      }}
                      className="flex items-center gap-2 p-2 hover:bg-[#0D1426] rounded-lg text-xs font-semibold text-[#9B5CFF] transition cursor-pointer"
                    >
                      <Film className="w-4 h-4" /> Generate Video (Veo 3)
                    </button>
                    <button
                      id="attach-image"
                      onClick={() => handleTriggerAttachment("image")}
                      className="flex items-center gap-2 p-2 hover:bg-[#0D1426] rounded-lg text-xs font-semibold text-[#F4F3FA] transition cursor-pointer"
                    >
                      <Image className="w-4 h-4 text-emerald-400" /> Share Image
                    </button>
                    <button
                      id="attach-doc"
                      onClick={() => handleTriggerAttachment("document")}
                      className="flex items-center gap-2 p-2 hover:bg-[#0D1426] rounded-lg text-xs font-semibold text-[#F4F3FA] transition cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-sky-400" /> Share Doc PDF
                    </button>
                    <button
                      id="attach-location"
                      onClick={() => handleTriggerAttachment("location")}
                      className="flex items-center gap-2 p-2 hover:bg-[#0D1426] rounded-lg text-xs font-semibold text-[#F4F3FA] transition cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-rose-400" /> Share Location
                    </button>
                  </div>
                )}
              </div>

              {/* Composer Emoji Picker Trigger Button */}
              <div className="relative">
                <button
                  id="composer-emoji-btn"
                  onClick={() => {
                    setShowComposerEmojiPicker(!showComposerEmojiPicker);
                    setShowAttachments(false);
                    setShowQuickReplyMenu(false);
                  }}
                  className={`p-2.5 rounded-lg transition cursor-pointer ${
                    showComposerEmojiPicker
                      ? "bg-[#171B2B] text-[#9B5CFF] font-bold shadow-xs"
                      : "text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#F4F3FA]"
                  }`}
                  title="Emoji Keyboard & Picker"
                >
                  <Smile className="w-5 h-5" />
                </button>

                {/* Composer Emoji Picker Panel using emoji-picker-react */}
                {showComposerEmojiPicker && (
                  <EmojiPickerPopover
                    onEmojiSelect={(emoji) => setInputText((prev) => prev + emoji)}
                    onClose={() => setShowComposerEmojiPicker(false)}
                  />
                )}
              </div>

              {/* Quick Reply Menu Trigger Button */}
              <div className="relative">
                <button
                  id="quick-reply-menu-btn"
                  onClick={() => {
                    setShowQuickReplyMenu(!showQuickReplyMenu);
                    setShowComposerEmojiPicker(false);
                    setShowAttachments(false);
                  }}
                  className={`p-2.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                    showQuickReplyMenu
                      ? "bg-[#7629E8]/20 text-[#9B5CFF] ring-1 ring-[#9B5CFF] font-bold shadow-xs"
                      : "text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#9B5CFF]"
                  }`}
                  title="Quick Reply Menu (AI-generated suggested responses based on thread)"
                >
                  <Zap className={`w-5 h-5 ${showQuickReplyMenu ? "fill-[#9B5CFF] text-[#9B5CFF]" : "text-[#9B5CFF]"}`} />
                  <span className="hidden xl:inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#9B5CFF] bg-[#7629E8]/20 px-1.5 py-0.5 rounded border border-[#7629E8]/40">
                    Quick Reply
                  </span>
                </button>

                {/* Quick Reply Menu Popover */}
                {showQuickReplyMenu && (
                  <QuickReplyMenu
                    isOpen={showQuickReplyMenu}
                    onClose={() => setShowQuickReplyMenu(false)}
                    lastMessage={lastReceivedMsg}
                    lastSenderName={lastSender?.name || (chat.type === "ai_chat" ? "AYQENIX Assistant" : chat.name)}
                    chatId={chat.id}
                    onSendReply={(replyText) => {
                      onSendMessage(replyText, "text", { replyToId: replyingMessage?.id });
                      setReplyingMessage(null);
                      if (chat?.id) localStorage.removeItem(`aether_chat_draft_${chat.id}`);
                      setInputText("");
                    }}
                    onInsertReply={(replyText) => {
                      setInputText((prev) => (prev ? `${prev} ${replyText}` : replyText));
                      const inputEl = document.getElementById("message-composer-input") as HTMLInputElement;
                      if (inputEl) inputEl.focus();
                    }}
                  />
                )}
              </div>

              {/* Veo 3 Video Studio Trigger Button */}
              <button
                id="composer-veo-video-btn"
                type="button"
                onClick={() => {
                  setShowVeoModal(true);
                  setShowAttachments(false);
                  setShowComposerEmojiPicker(false);
                  setShowQuickReplyMenu(false);
                }}
                className="p-2.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 text-[#A4A8BB] hover:bg-[#171B2B] hover:text-[#9B5CFF]"
                title="Generate AI Video with Veo 3 (veo-3.1-fast-generate-preview)"
              >
                <Film className="w-5 h-5 text-[#9B5CFF]" />
                <span className="hidden xl:inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#9B5CFF] bg-[#7629E8]/20 px-1.5 py-0.5 rounded border border-[#7629E8]/40">
                  Veo 3
                </span>
              </button>

              {/* Main Text Area input */}
              <textarea
                id="message-composer-input"
                rows={1}
                placeholder={editingMessage ? "Apply your edits..." : "Send a message to AYQENIX…"}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="flex-1 bg-[#171B2B] text-[#F4F3FA] placeholder-[#A4A8BB] text-xs sm:text-sm border border-[#293047] focus:border-[#9B5CFF] focus:ring-1 focus:ring-[#7629E8]/30 rounded-xl px-4 py-2.5 sm:py-3 focus:outline-none transition shadow-inner font-medium resize-none max-h-36 scrollbar-thin"
              />

              {/* Voice Note Trigger button */}
              <button
                id="voice-recording-btn"
                onClick={startVoiceRecording}
                className="p-2.5 rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B] transition cursor-pointer"
                title="Record Audio Note"
              >
                <Mic className="w-5 h-5" />
              </button>

              {/* Submit message or Stop button */}
              {isStreaming ? (
                <button
                  id="message-stop-btn"
                  onClick={onCancelGeneration}
                  className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm transition flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
                  title="Stop generating"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button
                  id="message-submit-btn"
                  onClick={handleSend}
                  disabled={!inputText.trim()}
                  className="p-3 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] disabled:opacity-30 disabled:hover:from-[#7629E8] text-white rounded-xl shadow-lg shadow-[#7629E8]/25 transition cursor-pointer shrink-0 active:scale-95"
                  title="Send message (Enter)"
                >
                  <ArrowUp className="w-4.5 h-4.5" />
                </button>
              )}
            </>
          )}

        </div>

        {/* AI Disclaimer note */}
        <p className="text-[11px] text-center text-[#A4A8BB] font-medium">
          AYQENIX Chat AI can make mistakes. Verify important information.
        </p>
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

        {/* Veo 3 Video Generator Modal */}
      {chat && (
        <VeoVideoModal
          isOpen={showVeoModal}
          onClose={() => setShowVeoModal(false)}
          chatId={chat.id}
          onSendVideoToChat={(videoUrl, promptText, aspectRatio) => {
            onSendMessage(
              promptText ? `Generated Video with Veo 3: "${promptText}"` : "Generated Video with Veo 3",
              "video",
              {
                mediaUrl: videoUrl,
                fileName: `veo3-${aspectRatio}.mp4`,
                fileSize: "720p HD",
                providerMetadata: {
                  model: "veo-3.1-fast-generate-preview",
                  aspectRatio,
                  prompt: promptText,
                },
              }
            );
          }}
        />
      )}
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
        <span className="flex items-center gap-0.5 text-blue-500 font-bold" title="Read by recipient">
          <CheckCheck className="w-3.5 h-3.5 stroke-[2.5] text-blue-500" />
        </span>
      );
    case "delivered":
      return (
        <span className="flex items-center gap-0.5 text-slate-400 opacity-80" title="Delivered">
          <CheckCheck className="w-3.5 h-3.5" />
        </span>
      );
    case "sent":
    default:
      return (
        <span className="flex items-center gap-0.5 text-slate-400 opacity-80" title="Sent">
          <Check className="w-3.5 h-3.5" />
        </span>
      );
  }
}

interface ChatBackgroundSelectorProps {
  selectedPatternId: string;
  onSelectPattern: (id: string) => void;
  customBgImage: string;
  onCustomBgImageChange: (url: string) => void;
  customBgColor: string;
  onCustomBgColorChange: (color: string) => void;
  bgOverlayOpacity: number;
  onBgOverlayOpacityChange: (opacity: number) => void;
  onClose: () => void;
}

function ChatBackgroundSelector({
  selectedPatternId,
  onSelectPattern,
  customBgImage,
  onCustomBgImageChange,
  customBgColor,
  onCustomBgColorChange,
  bgOverlayOpacity,
  onBgOverlayOpacityChange,
  onClose,
}: ChatBackgroundSelectorProps) {
  const [activeTab, setActiveTab] = useState<"wallpaper" | "color" | "pattern" | "custom">("wallpaper");
  const [tempUrlInput, setTempUrlInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = BACKGROUND_PATTERNS.filter((p) => p.category === activeTab);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert("Image file is too large. Please select an image smaller than 8MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          onCustomBgImageChange(result);
          onSelectPattern("custom-img");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempUrlInput.trim()) {
      onCustomBgImageChange(tempUrlInput.trim());
      onSelectPattern("custom-img");
      setTempUrlInput("");
    }
  };

  return (
    <div
      id="chat-background-selector-bar"
      className="bg-white border-b border-slate-200 px-6 py-4 animate-slide-down shadow-md z-20"
    >
      {/* Selector Header */}
      <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Chat Background & Wallpapers
            </h4>
            <p className="text-[10px] text-slate-400 font-medium">
              Customize wall images, solid colors, tech grids or upload custom photo
            </p>
          </div>
        </div>

        <button
          id="chat-bg-selector-close"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          title="Close background settings"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 mb-3.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          id="chat-bg-tab-wallpaper"
          onClick={() => setActiveTab("wallpaper")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === "wallpaper"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Wallpaper className="w-3.5 h-3.5" /> HD Wallpapers
        </button>
        <button
          id="chat-bg-tab-color"
          onClick={() => setActiveTab("color")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === "color"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Pipette className="w-3.5 h-3.5" /> Colors & Gradients
        </button>
        <button
          id="chat-bg-tab-pattern"
          onClick={() => setActiveTab("pattern")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === "pattern"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Grid className="w-3.5 h-3.5" /> Patterns & Grids
        </button>
        <button
          id="chat-bg-tab-custom"
          onClick={() => setActiveTab("custom")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === "custom"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" /> Custom Upload & Hex
        </button>
      </div>

      {/* Preset Grid for Wallpapers, Colors, and Patterns */}
      {activeTab !== "custom" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5 max-h-48 overflow-y-auto p-1 scrollbar-thin">
          {filteredOptions.map((pattern) => {
            const isSelected = pattern.id === selectedPatternId;
            return (
              <button
                key={pattern.id}
                id={`bg-pattern-opt-${pattern.id}`}
                onClick={() => onSelectPattern(pattern.id)}
                className={`flex flex-col items-start text-left p-2 rounded-xl border transition relative overflow-hidden group cursor-pointer ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-100"
                }`}
              >
                {/* Thumbnail Preview Box */}
                <div
                  className={`w-full h-14 rounded-lg mb-2 relative overflow-hidden border ${
                    pattern.isDark ? "border-slate-800" : "border-slate-200"
                  } ${pattern.previewClass || ""}`}
                  style={
                    pattern.category === "wallpaper" && pattern.imageUrl
                      ? {
                          backgroundImage: `url(${pattern.imageUrl})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }
                      : undefined
                  }
                >
                  {/* Pattern Overlay Preview */}
                  {pattern.category === "pattern" && pattern.patternCss && (
                    <div className={`absolute inset-0 ${pattern.patternCss}`} />
                  )}

                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-indigo-600 text-white p-0.5 rounded-full shadow-md z-10">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>

                <span
                  className={`text-xs font-bold truncate w-full ${
                    isSelected ? "text-indigo-900 font-extrabold" : "text-slate-800"
                  }`}
                >
                  {pattern.name}
                </span>
                <span className="text-[9px] text-slate-400 line-clamp-1 font-medium">
                  {pattern.description}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Custom Tab Options */}
      {activeTab === "custom" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          {/* Custom Upload Image */}
          <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Upload className="w-3.5 h-3.5 text-indigo-600" /> Upload Image File
            </label>
            <p className="text-[10px] text-slate-400">Select any JPG/PNG from your computer or device</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              id="btn-upload-custom-wallpaper"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200 transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Upload className="w-4 h-4" /> Choose Local Photo
            </button>

            {selectedPatternId === "custom-img" && (
              <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                <Check className="w-3 h-3" /> Custom Wallpaper Active
              </div>
            )}
          </div>

          {/* Custom Image URL */}
          <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Link className="w-3.5 h-3.5 text-indigo-600" /> Image Web Link URL
            </label>
            <p className="text-[10px] text-slate-400">Paste any public web image address</p>

            <form onSubmit={handleApplyUrl} className="flex gap-1.5">
              <input
                id="input-custom-bg-url"
                type="text"
                placeholder="https://..."
                value={tempUrlInput}
                onChange={(e) => setTempUrlInput(e.target.value)}
                className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-indigo-500"
              />
              <button
                id="btn-apply-custom-bg-url"
                type="submit"
                disabled={!tempUrlInput.trim()}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition cursor-pointer shrink-0"
              >
                Apply
              </button>
            </form>
          </div>

          {/* Custom Hex Color & Dimming */}
          <div className="space-y-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                <Pipette className="w-3.5 h-3.5 text-indigo-600" /> Custom Solid Hex Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="picker-custom-bg-color"
                  type="color"
                  value={customBgColor}
                  onChange={(e) => {
                    onCustomBgColorChange(e.target.value);
                    onSelectPattern("custom-color");
                  }}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                />
                <input
                  id="input-custom-bg-color-hex"
                  type="text"
                  value={customBgColor}
                  onChange={(e) => {
                    onCustomBgColorChange(e.target.value);
                    onSelectPattern("custom-color");
                  }}
                  className="w-24 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                />
                {selectedPatternId === "custom-color" && (
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded">
                    Active
                  </span>
                )}
              </div>
            </div>

            {/* Dark Overlay Slider */}
            <div className="space-y-1 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                <span className="flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-slate-500" /> Wallpaper Dark Dimming
                </span>
                <span className="text-indigo-600">{bgOverlayOpacity}%</span>
              </div>
              <input
                id="slider-bg-overlay-opacity"
                type="range"
                min="0"
                max="85"
                step="5"
                value={bgOverlayOpacity}
                onChange={(e) => onBgOverlayOpacityChange(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
