import React, { useState, useEffect } from "react";
import { PhoneOff, Mic, MicOff, Video, VideoOff, ScreenShare, Sparkles, Volume2, ShieldCheck } from "lucide-react";
import { User } from "../types";

interface CallScreenProps {
  callId: string;
  callerUserId: string; // usually 'user-me'
  receiverUser: User;
  callType: "voice" | "video";
  onEndCall: (durationSeconds: number) => void;
}

export default function CallScreen({
  callId,
  callerUserId,
  receiverUser,
  callType,
  onEndCall,
}: CallScreenProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(callType === "video");
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [noiseSuppressed, setNoiseSuppressed] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveCaptions, setLiveCaptions] = useState<string[]>([]);

  // Simulated conversations sentences for live captions based on recipient
  const CAPTION_SCRIPTS: { [key: string]: string[] } = {
    "user-zara": [
      "Hello! Kishu, hope you are doing well.",
      "I was just looking over the enterprise architecture plan.",
      "The Gemini integration needs to be highly secure on the server side.",
      "We should make sure user metrics track correctly in the dashboard.",
      "Let's finalize the WebSocket flow and launch early tomorrow!",
    ],
    "user-daniel": [
      "Hey! Can you hear me okay? Sound is crystal clear.",
      "I'm reviewing our nested border radius calculations right now.",
      "Remember, the inner container corner must equal outer minus spacing.",
      "Let's stick to warm gray saturated tones to avoid clinical slop.",
      "The layout looks extremely responsive. Desktop-first precision is key!",
    ],
    "user-sophia": [
      "Hi Kishu! Support line is clear.",
      "I ran a scan of our in-memory cache allocations.",
      "Currently running at 72 megabytes with sub-millisecond query latencies.",
      "Let me know if you want to stress-test the simulated typing indicator logs.",
      "Everything looks ready on my side. Grounding systems are stable!",
    ],
  };

  const scripts = CAPTION_SCRIPTS[receiverUser.id] || [
    "Connecting secure handshake...",
    "Audio streaming established safely.",
    "Let me know how we can collaborate on the engineering sprint.",
  ];

  // Call timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Live captioning simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const index = Math.floor(elapsedSeconds / 6) % scripts.length;
      const speaker = index % 2 === 0 ? receiverUser.name : "Me (Kishu)";
      const phrase = scripts[index];
      
      setLiveCaptions((prev) => [...prev.slice(-3), `${speaker}: "${phrase}"`]);
    }, 5000);

    return () => clearInterval(interval);
  }, [elapsedSeconds, receiverUser.id]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div id="call-screen-overlay" className="fixed inset-0 bg-slate-950/98 z-50 flex flex-col items-center justify-between p-6 backdrop-blur-md">
      
      {/* Top Banner with Encryption Status */}
      <div className="w-full max-w-4xl flex items-center justify-between border-b border-slate-800 pb-4 text-slate-400 text-sm">
        <div className="flex items-center gap-2 text-emerald-400 font-bold">
          <ShieldCheck className="w-4 h-4" /> End-to-End Encrypted Handshake
        </div>
        <div className="bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-300">
          HD {callType === "video" ? "VIDEO" : "AUDIO"} STREAM
        </div>
      </div>

      {/* Main Call View Area */}
      <div className="flex-1 w-full max-w-4xl flex flex-col md:flex-row gap-6 my-6 items-stretch justify-center">
        
        {/* Call recipient video or card */}
        <div className="flex-1 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center p-6 min-h-[300px]">
          {isVideoOn && callType === "video" ? (
            <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
              {/* Simulated camera grid */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
              <div className="text-center text-white/90 z-10 flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full ${receiverUser.avatarColor} flex items-center justify-center text-2xl font-bold text-white mb-2 shadow-lg ring-4 ring-emerald-500`}>
                  {receiverUser.name.slice(0, 2).toUpperCase()}
                </div>
                <p className="font-bold text-lg">{receiverUser.name}</p>
                <p className="text-emerald-400 text-xs flex items-center gap-1.5 mt-1 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" /> Live camera feed active
                </p>
              </div>
              <div className="absolute inset-0 opacity-10 flex flex-wrap gap-1 p-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="flex-1 min-w-[30%] bg-white/20 rounded border border-white/5 animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className={`w-28 h-28 rounded-full ${receiverUser.avatarColor} mx-auto mb-4 flex items-center justify-center text-4xl font-bold text-white shadow-2xl relative`}>
                {receiverUser.name.slice(0, 2).toUpperCase()}
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-2 rounded-full ring-4 ring-slate-900">
                  <Volume2 className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="text-white text-xl font-bold">{receiverUser.name}</h3>
              <p className="text-slate-400 text-sm font-semibold mt-1">{receiverUser.phone}</p>
              
              {/* Dynamic Equalizer wave lines */}
              <div className="flex items-center justify-center gap-1 mt-6 h-8">
                {Array.from({ length: 10 }).map((_, i) => {
                  const heights = ["h-3", "h-6", "h-8", "h-4", "h-7", "h-2", "h-5", "h-8", "h-4", "h-6"];
                  return (
                    <div
                      key={i}
                      className={`w-1 bg-emerald-400 rounded-full animate-bounce ${heights[i]}`}
                      style={{ animationDelay: `${i * 120}ms` }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Self video thumbnail (pip) */}
          <div className="absolute bottom-4 right-4 w-32 h-44 rounded-xl bg-slate-950 border-2 border-slate-800 overflow-hidden shadow-2xl z-20 hidden sm:block">
            {isVideoOn ? (
              <div className="w-full h-full bg-slate-900 flex flex-col justify-between p-2 relative">
                <span className="text-white/80 text-[10px] bg-black/60 px-2 py-0.5 rounded-full self-start z-10 font-bold">Me (Kishu)</span>
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold text-white mx-auto my-auto shadow">KI</div>
              </div>
            ) : (
              <div className="w-full h-full bg-slate-950 flex flex-col justify-center items-center p-2 text-center text-slate-500 text-xs font-bold">
                <VideoOff className="w-5 h-5 mb-1 text-slate-600" /> Camera Off
              </div>
            )}
          </div>
        </div>

        {/* Captions and suppress metrics area */}
        <div className="w-full md:w-80 flex flex-col gap-4">
          {/* Simulated Noise suppression telemetry */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-slate-350">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Sound Telemetry</span>
              <button
                id="noise-suppress-toggle"
                onClick={() => setNoiseSuppressed(!noiseSuppressed)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition ${
                  noiseSuppressed ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {noiseSuppressed ? "ClearNoise: ON" : "ClearNoise: OFF"}
              </button>
            </div>
            
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1 font-semibold">
                  <span>Background Noise DB</span>
                  <span>{noiseSuppressed ? "12 dB (Suppressed)" : "54 dB"}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${noiseSuppressed ? "bg-emerald-400 w-1/5" : "bg-orange-500 w-3/5"}`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1 font-semibold">
                  <span>Audio Bitrate (Opus)</span>
                  <span>128 kbps (HD Voice)</span>
                </div>
                <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 w-4/5" />
                </div>
              </div>
            </div>
          </div>

          {/* Live Captions Feed */}
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between min-h-[160px]">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Live Speech Captions</h4>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {liveCaptions.length === 0 ? (
                  <p className="text-xs text-slate-500 italic font-semibold">Starting automated captions engine...</p>
                ) : (
                  liveCaptions.map((caption, idx) => (
                    <p key={idx} className="text-xs text-slate-200 leading-relaxed font-bold bg-slate-950 px-3 py-2 rounded-lg border border-slate-800/40 animate-fade-in">
                      {caption}
                    </p>
                  ))
                )}
              </div>
            </div>
            
            <div className="text-[10px] text-slate-500 mt-2 text-right font-semibold">
              Powered by Aether Captions AI
            </div>
          </div>
        </div>
      </div>

      {/* Control Actions Panel */}
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 px-6 py-4 rounded-3xl flex items-center justify-around shadow-2xl">
        <div className="flex flex-col items-center">
          <p className="text-white font-mono text-xl mb-1 tracking-wider font-bold">{formatDuration(elapsedSeconds)}</p>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ELAPSED TIME</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            id="call-mute-btn"
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-full transition duration-200 ${
              isMuted ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700 shadow"
            }`}
            title="Mute Mic"
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            id="call-video-btn"
            onClick={() => setIsVideoOn(!isVideoOn)}
            className={`p-4 rounded-full transition duration-200 ${
              !isVideoOn ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700 shadow"
            }`}
            title="Toggle Video"
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            id="call-screenshare-btn"
            onClick={() => setIsScreenSharing(!isScreenSharing)}
            className={`p-4 rounded-full transition duration-200 ${
              isScreenSharing ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700 shadow"
            }`}
            title="Simulate Screen Share"
          >
            <ScreenShare className="w-5 h-5" />
          </button>

          <button
            id="call-end-btn"
            onClick={() => onEndCall(elapsedSeconds)}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition duration-200 shadow"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
