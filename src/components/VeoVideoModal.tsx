import React, { useState, useEffect, useRef } from "react";
import {
  Video,
  Sparkles,
  X,
  Play,
  RotateCw,
  Download,
  Send,
  Monitor,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Clock,
  Film,
} from "lucide-react";

interface VeoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendVideoToChat: (videoUrl: string, promptText: string, aspectRatio: "16:9" | "9:16") => void;
  chatId?: string;
}

const SAMPLE_PROMPTS = [
  "A cinematic neon cyber-city at twilight with violet auroras and flying vehicles",
  "Close-up macro shot of an iridescent crystal orb pulsing with glowing purple light",
  "A majestic eagle soaring above mist-covered volcanic mountain peaks at golden hour",
  "A sleek autonomous spacecraft gliding gracefully past the rings of Saturn",
];

const GENERATION_STAGES = [
  { minSec: 0, text: "Initializing Veo 3 Neural Synthesis engine..." },
  { minSec: 10, text: "Composing spatial geometry, perspective, and lighting..." },
  { minSec: 25, text: "Synthesizing temporal consistency and realistic motion frames..." },
  { minSec: 45, text: "Rendering high-fidelity preview and interpolating frame rates..." },
  { minSec: 65, text: "Finalizing and encoding high-definition MP4 stream..." },
];

export default function VeoVideoModal({
  isOpen,
  onClose,
  onSendVideoToChat,
  chatId,
}: VeoVideoModalProps) {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [isGenerating, setIsGenerating] = useState(false);
  const [operationName, setOperationName] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentStageText, setCurrentStageText] = useState(GENERATION_STAGES[0].text);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pollIntervalRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (!isOpen) {
      cleanup();
    }
  }, [isOpen]);

  const cleanup = () => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  // Timer update and status message progression
  useEffect(() => {
    if (isGenerating) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          const stage = [...GENERATION_STAGES].reverse().find((s) => next >= s.minSec);
          if (stage) setCurrentStageText(stage.text);
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isGenerating]);

  const handleStartGeneration = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setErrorMsg(null);
    setVideoUrl(null);
    setElapsedSeconds(0);
    setCurrentStageText(GENERATION_STAGES[0].text);

    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
          chatId,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to start Veo 3 video generation.");
      }

      const opName = data.operationName;
      setOperationName(opName);

      // Begin polling
      startPolling(opName);
    } catch (err: any) {
      console.error("Error triggering Veo 3 generation:", err);
      setIsGenerating(false);
      setErrorMsg(err.message || "Failed to initiate video generation.");
    }
  };

  const startPolling = (opName: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch("/api/video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName: opName }),
        });

        const statusData = await res.json();
        if (statusData.error) {
          throw new Error(
            typeof statusData.error === "string"
              ? statusData.error
              : statusData.error.message || "Video rendering encountered an error."
          );
        }

        if (statusData.done) {
          clearInterval(pollIntervalRef.current);
          await fetchVideoBlob(opName);
        }
      } catch (err: any) {
        console.error("Polling error:", err);
        clearInterval(pollIntervalRef.current);
        setIsGenerating(false);
        setErrorMsg(err.message || "Failed during video status polling.");
      }
    }, 4000);
  };

  const fetchVideoBlob = async (opName: string) => {
    try {
      setCurrentStageText("Downloading completed MP4 video...");
      const downloadRes = await fetch("/api/video-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationName: opName }),
      });

      if (!downloadRes.ok) {
        throw new Error("Failed to download generated video.");
      }

      const blob = await downloadRes.blob();
      const localUrl = URL.createObjectURL(blob);
      setVideoUrl(localUrl);
      setIsGenerating(false);
    } catch (err: any) {
      console.error("Video download error:", err);
      setIsGenerating(false);
      setErrorMsg(err.message || "Failed to retrieve generated video file.");
    }
  };

  const handleShareToChat = () => {
    if (!videoUrl) return;
    onSendVideoToChat(videoUrl, prompt, aspectRatio);
    onClose();
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `ayqenix-veo3-${Date.now()}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!isOpen) return null;

  return (
    <div
      id="veo-video-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={() => {
        if (!isGenerating) onClose();
      }}
    >
      <div
        id="veo-video-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D1426] border border-[#293047] rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col text-[#F4F3FA] max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#293047] flex items-center justify-between bg-[#0C1020]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] flex items-center justify-center text-white shadow-lg shadow-[#7629E8]/30">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-[#F4F3FA]">Veo 3 Video Generator</h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#7629E8]/20 text-[#9B5CFF] border border-[#7629E8]/40">
                  veo-3.1-fast-generate-preview
                </span>
              </div>
              <p className="text-[11px] text-[#A4A8BB]">Generate high-fidelity AI video clips from text prompts</p>
            </div>
          </div>

          <button
            id="close-veo-modal-btn"
            onClick={onClose}
            disabled={isGenerating}
            className="p-1.5 rounded-lg text-[#A4A8BB] hover:text-[#F4F3FA] hover:bg-[#171B2B] transition cursor-pointer disabled:opacity-40"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* If video is ready, show preview */}
          {videoUrl ? (
            <div className="space-y-4 animate-fade-in">
              <div className="relative rounded-xl overflow-hidden border border-[#293047] bg-black flex items-center justify-center">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className={`w-full max-h-80 object-contain ${
                    aspectRatio === "9:16" ? "max-w-[260px] mx-auto" : ""
                  }`}
                />
              </div>

              <div className="p-3 rounded-xl bg-[#171B2B] border border-[#293047] text-xs">
                <span className="text-[10px] uppercase font-bold text-[#9B5CFF] block mb-1">Generated Prompt</span>
                <p className="text-[#F4F3FA]">{prompt}</p>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-[#A4A8BB] font-mono">
                  <span>Aspect: {aspectRatio}</span>
                  <span>Model: veo-3.1-fast-generate-preview</span>
                  <span>Resolution: 720p HD</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  id="veo-generate-another-btn"
                  onClick={() => {
                    setVideoUrl(null);
                    setOperationName(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#171B2B] hover:bg-[#1e2438] text-xs font-semibold text-[#A4A8BB] hover:text-[#F4F3FA] border border-[#293047] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Generate Another</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    id="veo-download-video-btn"
                    onClick={handleDownload}
                    className="px-3.5 py-2.5 rounded-xl bg-[#171B2B] hover:bg-[#1e2438] text-xs font-semibold text-[#F4F3FA] border border-[#293047] transition flex items-center gap-1.5 cursor-pointer"
                    title="Download MP4"
                  >
                    <Download className="w-4 h-4 text-sky-400" />
                    <span>Download</span>
                  </button>

                  <button
                    id="veo-send-to-chat-btn"
                    onClick={handleShareToChat}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-[#7629E8]/30 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send to Chat</span>
                  </button>
                </div>
              </div>
            </div>
          ) : isGenerating ? (
            /* Generating state */
            <div className="py-8 px-4 flex flex-col items-center justify-center text-center space-y-5 animate-fade-in">
              {/* Pulsing visual orb */}
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-tr from-[#7629E8]/40 via-[#9B5CFF]/30 to-sky-500/20 rounded-full blur-xl animate-pulse" />
                <div className="relative w-16 h-16 rounded-full bg-[#171B2B] border border-[#7629E8]/50 flex items-center justify-center shadow-xl">
                  <Film className="w-7 h-7 text-[#9B5CFF] animate-bounce" />
                </div>
              </div>

              <div className="space-y-1.5 max-w-md">
                <h4 className="text-sm font-bold text-[#F4F3FA]">Generating Veo 3 Video</h4>
                <p className="text-xs text-[#A4A8BB] leading-relaxed">{currentStageText}</p>
              </div>

              {/* Progress timer bar */}
              <div className="w-full max-w-sm space-y-2">
                <div className="h-2 w-full bg-[#171B2B] border border-[#293047] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] transition-all duration-500"
                    style={{
                      width: `${Math.min(95, Math.max(10, (elapsedSeconds / 75) * 100))}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#A4A8BB] font-mono">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#9B5CFF] animate-spin" />
                    <span>Elapsed: {elapsedSeconds}s</span>
                  </span>
                  <span>Format: {aspectRatio}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#A4A8BB]/80 italic max-w-xs">
                Video synthesis typically takes around 45–90 seconds. Please keep this modal open.
              </p>
            </div>
          ) : (
            /* Creation Form */
            <div className="space-y-4">
              {/* Error Banner */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-bold block">Generation Issue</span>
                    <span className="text-[11px]">{errorMsg}</span>
                  </div>
                </div>
              )}

              {/* Text Prompt Area */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#A4A8BB] block mb-1.5">
                  Video Description Prompt
                </label>
                <textarea
                  id="veo-prompt-input"
                  rows={3}
                  placeholder="Describe your scene: subjects, lighting, camera motion, atmosphere, and colors..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-[#171B2B] text-[#F4F3FA] placeholder-[#A4A8BB] text-xs sm:text-sm border border-[#293047] rounded-xl p-3 focus:outline-none focus:border-[#9B5CFF] focus:ring-1 focus:ring-[#7629E8]/30 transition resize-none"
                />
              </div>

              {/* Sample inspiration prompts */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A4A8BB] block mb-1.5">
                  Try an example
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPrompt(sample)}
                      className="text-[11px] text-left px-2.5 py-1 rounded-lg bg-[#171B2B] hover:bg-[#1e2438] text-[#A4A8BB] hover:text-[#F4F3FA] border border-[#293047] transition cursor-pointer"
                    >
                      {sample.length > 40 ? `${sample.slice(0, 40)}...` : sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio Selection */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#A4A8BB] block mb-1.5">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    id="veo-aspect-16-9-btn"
                    onClick={() => setAspectRatio("16:9")}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition cursor-pointer text-left ${
                      aspectRatio === "16:9"
                        ? "bg-[#171B2B] border-[#9B5CFF] ring-1 ring-[#7629E8]/40 text-[#F4F3FA]"
                        : "bg-[#0C1020] border-[#293047] text-[#A4A8BB] hover:border-[#3d4666]"
                    }`}
                  >
                    <div className="w-8 h-5 rounded border border-current flex items-center justify-center shrink-0">
                      <Monitor className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-xs block">16:9 Landscape</span>
                      <span className="text-[10px] text-[#A4A8BB] block">Widescreen / Desktop</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="veo-aspect-9-16-btn"
                    onClick={() => setAspectRatio("9:16")}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition cursor-pointer text-left ${
                      aspectRatio === "9:16"
                        ? "bg-[#171B2B] border-[#9B5CFF] ring-1 ring-[#7629E8]/40 text-[#F4F3FA]"
                        : "bg-[#0C1020] border-[#293047] text-[#A4A8BB] hover:border-[#3d4666]"
                    }`}
                  >
                    <div className="w-5 h-8 rounded border border-current flex items-center justify-center shrink-0">
                      <Smartphone className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-xs block">9:16 Portrait</span>
                      <span className="text-[10px] text-[#A4A8BB] block">Vertical / Mobile stories</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                id="veo-submit-generate-btn"
                onClick={handleStartGeneration}
                disabled={!prompt.trim() || isGenerating}
                className="w-full py-3 bg-gradient-to-r from-[#7629E8] via-[#8B3DFF] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] disabled:opacity-40 text-white rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-[#7629E8]/25 active:scale-[0.99] cursor-pointer mt-2"
              >
                <Sparkles className="w-4 h-4 text-white" />
                <span>Generate Video with Veo 3</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
