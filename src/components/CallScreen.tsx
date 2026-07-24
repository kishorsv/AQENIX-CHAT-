import React, { useState, useEffect, useRef } from "react";
import { PhoneOff, Mic, MicOff, Video, VideoOff, ScreenShare, Sparkles, Volume2, ShieldCheck, Wifi, Activity, Info, ChevronDown, Disc, Square, Download, FileAudio, Check, Play, Calendar, CalendarPlus, Clock, Bell, CheckCircle2, CalendarDays, X, TrendingUp, BarChart2, Radio, Users, UserPlus, Pin, Hand, Search, Copy, UserCheck } from "lucide-react";
import { User } from "../types";

interface GroupParticipant {
  id: string;
  name: string;
  role: "Host" | "Co-Host" | "Participant";
  avatarColor: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isSpeaking: boolean;
  handRaised: boolean;
  isPinned: boolean;
  isMe?: boolean;
}

interface NetworkHistoryPoint {
  timeOffset: number;
  timeLabel: string;
  latency: number;
  packetLoss: number;
  jitter: number;
  status: "excellent" | "fair" | "poor";
}

interface CallScreenProps {
  callId: string;
  callerUserId: string; // usually 'user-me'
  receiverUser: User;
  callType: "voice" | "video";
  onEndCall: (durationSeconds: number) => void;
}

function TelemetryTrendGraph({ history }: { history: NetworkHistoryPoint[] }) {
  if (!history || history.length === 0) return null;

  const latencies = history.map((p) => p.latency);
  const losses = history.map((p) => p.packetLoss);

  const maxLat = Math.max(120, ...latencies);
  const maxLoss = Math.max(3.0, ...losses);

  const width = 380;
  const height = 130;
  const padL = 32;
  const padR = 32;
  const padT = 15;
  const padB = 25;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const points = history.map((p, idx) => {
    const x = padL + (history.length > 1 ? (idx / (history.length - 1)) * plotW : plotW / 2);
    const yLat = padT + plotH - (p.latency / maxLat) * plotH;
    const yLoss = padT + plotH - (p.packetLoss / maxLoss) * plotH;
    return { ...p, x, yLat, yLoss };
  });

  const latLinePath = points.reduce((acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yLat.toFixed(1)}`, "");
  const latAreaPath = `${latLinePath} L ${points[points.length - 1].x.toFixed(1)} ${padT + plotH} L ${points[0].x.toFixed(1)} ${padT + plotH} Z`;

  const lossLinePath = points.reduce((acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yLoss.toFixed(1)}`, "");

  return (
    <div className="w-full bg-slate-950 p-3.5 rounded-xl border border-slate-800/90 font-mono text-[10px] space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-bold text-slate-200 flex items-center gap-1.5 font-sans text-xs">
          <BarChart2 className="w-4 h-4 text-emerald-400" /> Historical Quality Trends
        </span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Latency (ms)
          </span>
          <span className="flex items-center gap-1 text-rose-400 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" /> Packet Loss (%)
          </span>
        </div>
      </div>

      <div className="relative w-full h-36 bg-slate-900/90 rounded-xl overflow-hidden p-1 border border-slate-800">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          {/* Horizontal Gridlines */}
          {[0, 0.33, 0.66, 1].map((ratio, i) => {
            const y = padT + plotH * (1 - ratio);
            const latVal = Math.round(maxLat * ratio);
            const lossVal = (maxLoss * ratio).toFixed(1);
            return (
              <g key={i}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#334155" strokeDasharray="3 3" strokeWidth="1" opacity="0.6" />
                <text x={padL - 4} y={y + 3} fill="#64748b" textAnchor="end" fontSize="8">
                  {latVal}m
                </text>
                <text x={width - padR + 4} y={y + 3} fill="#64748b" textAnchor="start" fontSize="8">
                  {lossVal}%
                </text>
              </g>
            );
          })}

          {/* Latency Area Fill */}
          <path d={latAreaPath} fill="url(#latencyGradient)" opacity="0.25" />

          {/* Latency Line Path */}
          <path d={latLinePath} fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Packet Loss Line Path */}
          <path d={lossLinePath} fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Points */}
          {points.map((p, i) => (
            <g key={i} className="group cursor-pointer">
              <circle cx={p.x} cy={p.yLat} r="3" fill="#34d399" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx={p.x} cy={p.yLoss} r="2.5" fill="#f43f5e" stroke="#0f172a" strokeWidth="1" />
              <title>{`Time: ${p.timeLabel} | Latency: ${p.latency}ms | Loss: ${p.packetLoss}% | Jitter: ${p.jitter}ms`}</title>
            </g>
          ))}

          {/* Gradient definitions */}
          <defs>
            <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.0" />
            </linearGradient>
          </defs>
        </svg>

        {/* X Axis Timestamps */}
        <div className="flex justify-between px-7 text-[9px] text-slate-500 font-mono mt-0.5">
          <span>{points[0]?.timeLabel || "00:00"}</span>
          {points.length > 3 && <span>{points[Math.floor(points.length / 2)]?.timeLabel}</span>}
          <span>{points[points.length - 1]?.timeLabel}</span>
        </div>
      </div>
    </div>
  );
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
  const [showStatsModal, setShowStatsModal] = useState(false);

  // Call Recording State (MediaRecorder API & Encrypted Storage Upload)
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [showEndingModal, setShowEndingModal] = useState(false);

  // Simulated Encrypted Storage Upload State upon Call Termination
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"encrypting" | "uploading" | "completed">("encrypting");
  const [encryptedFileHash, setEncryptedFileHash] = useState<string>("");

  // Call Scheduling State & Timed Reminder Notifications
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState(`Call with ${receiverUser.name}`);
  const [scheduleType, setScheduleType] = useState<"voice" | "video">(callType);
  const [scheduleDateTime, setScheduleDateTime] = useState<string>("");
  const [scheduleSuccessToast, setScheduleSuccessToast] = useState<string | null>(null);
  const [reminderAlert, setReminderAlert] = useState<{ id: string; title: string; timeStr: string; type: string } | null>(null);

  // Web Audio API DSP Noise Suppression State & Nodes
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const highpassFilterRef = useRef<BiquadFilterNode | null>(null);
  const lowpassFilterRef = useRef<BiquadFilterNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Active Group Call Participants Panel State & List
  const [showParticipantsPanel, setShowParticipantsPanel] = useState(false);
  const [participantSearchQuery, setParticipantSearchQuery] = useState("");
  const [copyInviteToast, setCopyInviteToast] = useState(false);

  const [participants, setParticipants] = useState<GroupParticipant[]>([
    {
      id: "user-me",
      name: "Kishu (You)",
      role: "Host",
      avatarColor: "bg-emerald-600",
      isMuted: isMuted,
      isVideoOn: isVideoOn,
      isSpeaking: false,
      handRaised: false,
      isPinned: false,
      isMe: true,
    },
    {
      id: receiverUser.id,
      name: receiverUser.name,
      role: "Co-Host",
      avatarColor: receiverUser.avatarColor || "bg-indigo-600",
      isMuted: false,
      isVideoOn: callType === "video",
      isSpeaking: true,
      handRaised: false,
      isPinned: true,
    },
    {
      id: "user-alex",
      name: "Dr. Alex Vance",
      role: "Participant",
      avatarColor: "bg-purple-600",
      isMuted: true,
      isVideoOn: true,
      isSpeaking: false,
      handRaised: true,
      isPinned: false,
    },
    {
      id: "user-elena",
      name: "Elena Rostova",
      role: "Participant",
      avatarColor: "bg-amber-600",
      isMuted: false,
      isVideoOn: false,
      isSpeaking: false,
      handRaised: false,
      isPinned: false,
    },
  ]);

  // Sync "Me" audio mute, camera video & audio level with participants list
  useEffect(() => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.isMe
          ? {
              ...p,
              isMuted: isMuted,
              isVideoOn: isVideoOn,
              isSpeaking: !isMuted && audioLevel > 15,
            }
          : p
      )
    );
  }, [isMuted, isVideoOn, audioLevel]);

  const toggleParticipantMute = (id: string) => {
    if (id === "user-me") {
      setIsMuted(!isMuted);
    } else {
      setParticipants((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isMuted: !p.isMuted, isSpeaking: p.isMuted ? p.isSpeaking : false } : p))
      );
    }
  };

  const toggleParticipantVideo = (id: string) => {
    if (id === "user-me") {
      setIsVideoOn(!isVideoOn);
    } else {
      setParticipants((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isVideoOn: !p.isVideoOn } : p))
      );
    }
  };

  const toggleParticipantPin = (id: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isPinned: !p.isPinned } : p))
    );
  };

  const toggleParticipantHand = (id: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, handRaised: !p.handRaised } : p))
    );
  };

  const handleMuteAll = () => {
    setParticipants((prev) =>
      prev.map((p) => (p.role === "Host" ? p : { ...p, isMuted: true, isSpeaking: false }))
    );
  };

  const handleCopyInviteLink = () => {
    const inviteUrl = `${window.location.origin}/call/${callId}?invite=true`;
    navigator.clipboard?.writeText(inviteUrl);
    setCopyInviteToast(true);
    setTimeout(() => setCopyInviteToast(false), 3000);
  };

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Simulated WebRTC Network Quality Metrics & Historical Telemetry Log
  const [netMetrics, setNetMetrics] = useState({
    latency: 32, // ms
    jitter: 4,   // ms
    packetLoss: 0.1, // %
    rtt: 34,     // ms round trip time
    status: "excellent" as "excellent" | "fair" | "poor",
  });

  const [netMetricsHistory, setNetMetricsHistory] = useState<NetworkHistoryPoint[]>([
    { timeOffset: 0, timeLabel: "00:00", latency: 28, packetLoss: 0.1, jitter: 3, status: "excellent" },
    { timeOffset: 2, timeLabel: "00:02", latency: 32, packetLoss: 0.1, jitter: 4, status: "excellent" },
    { timeOffset: 5, timeLabel: "00:05", latency: 45, packetLoss: 0.2, jitter: 5, status: "excellent" },
    { timeOffset: 8, timeLabel: "00:08", latency: 36, packetLoss: 0.1, jitter: 3, status: "excellent" },
  ]);

  // Real-time WebRTC quality monitor simulation and telemetry history logger
  useEffect(() => {
    const interval = setInterval(() => {
      setNetMetrics((prev) => {
        const rand = Math.random();
        let newLatency: number;
        let newJitter: number;
        let newPacketLoss: number;

        if (rand < 0.72) {
          // Excellent network conditions (Green)
          newLatency = Math.floor(22 + Math.random() * 38); // 22 - 60ms
          newJitter = Math.floor(2 + Math.random() * 8);    // 2 - 10ms
          newPacketLoss = parseFloat((Math.random() * 0.3).toFixed(1));
        } else if (rand < 0.90) {
          // Fair network conditions (Yellow)
          newLatency = Math.floor(75 + Math.random() * 65); // 75 - 140ms
          newJitter = Math.floor(14 + Math.random() * 14);  // 14 - 28ms
          newPacketLoss = parseFloat((0.4 + Math.random() * 1.2).toFixed(1));
        } else {
          // Poor network conditions (Red)
          newLatency = Math.floor(175 + Math.random() * 110); // 175 - 285ms
          newJitter = Math.floor(32 + Math.random() * 22);    // 32 - 54ms
          newPacketLoss = parseFloat((1.8 + Math.random() * 3.0).toFixed(1));
        }

        let status: "excellent" | "fair" | "poor" = "excellent";
        if (newLatency > 160 || newJitter > 30 || newPacketLoss > 2.0) {
          status = "poor";
        } else if (newLatency > 70 || newJitter > 12 || newPacketLoss > 0.5) {
          status = "fair";
        }

        const mins = Math.floor(elapsedSeconds / 60);
        const secs = elapsedSeconds % 60;
        const timeLabel = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

        setNetMetricsHistory((prevHist) => [
          ...prevHist,
          {
            timeOffset: elapsedSeconds,
            timeLabel,
            latency: newLatency,
            packetLoss: newPacketLoss,
            jitter: newJitter,
            status,
          },
        ].slice(-30)); // retain last 30 telemetry points

        return {
          latency: newLatency,
          jitter: newJitter,
          packetLoss: newPacketLoss,
          rtt: newLatency + Math.floor(Math.random() * 6),
          status,
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [elapsedSeconds]);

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

  // Timer for active call recording
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  // Simulated AES-256 Encrypted Cloud Storage Upload sequence upon call termination
  useEffect(() => {
    if (showEndingModal) {
      setUploadProgress(0);
      setUploadStatus("encrypting");
      const randomHash = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
      setEncryptedFileHash(`0x${randomHash}a9f`);

      const step1 = setTimeout(() => {
        setUploadProgress(40);
        setUploadStatus("uploading");
      }, 700);

      const step2 = setTimeout(() => {
        setUploadProgress(85);
      }, 1500);

      const step3 = setTimeout(() => {
        setUploadProgress(100);
        setUploadStatus("completed");
      }, 2200);

      return () => {
        clearTimeout(step1);
        clearTimeout(step2);
        clearTimeout(step3);
      };
    }
  }, [showEndingModal]);

  // Web Audio API Noise Suppression DSP initialization & real-time AnalyserNode monitoring
  useEffect(() => {
    let ctx: AudioContext | null = null;

    const setupAudioDSP = async () => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        // Create highpass filter (strips low frequency rumble/hum < 85Hz)
        const hpFilter = ctx.createBiquadFilter();
        hpFilter.type = "highpass";
        hpFilter.frequency.setValueAtTime(noiseSuppressed ? 85 : 20, ctx.currentTime);
        hpFilter.Q.setValueAtTime(0.7, ctx.currentTime);
        highpassFilterRef.current = hpFilter;

        // Create lowpass filter (strips high frequency hiss/static > 3400Hz)
        const lpFilter = ctx.createBiquadFilter();
        lpFilter.type = "lowpass";
        lpFilter.frequency.setValueAtTime(noiseSuppressed ? 3400 : 20000, ctx.currentTime);
        lpFilter.Q.setValueAtTime(0.7, ctx.currentTime);
        lowpassFilterRef.current = lpFilter;

        // Create AnalyserNode for audio level metering
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        let sourceStream: MediaStream;
        if (audioStreamRef.current) {
          sourceStream = audioStreamRef.current;
        } else {
          try {
            sourceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } catch {
            const dest = ctx.createMediaStreamDestination();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            gain.gain.setValueAtTime(0.02, ctx.currentTime);
            osc.connect(gain);
            gain.connect(dest);
            osc.start();
            sourceStream = dest.stream;
          }
        }

        const sourceNode = ctx.createMediaStreamSource(sourceStream);
        sourceNode.connect(hpFilter);
        hpFilter.connect(lpFilter);
        lpFilter.connect(analyser);

        // Real-time frequency data analyzer loop
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateMeter = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
              sum += dataArray[i];
            }
            const average = sum / bufferLength;
            setAudioLevel(Math.min(100, Math.round((average / 128) * 100)));
          }
          animFrameRef.current = requestAnimationFrame(updateMeter);
        };

        updateMeter();
      } catch (err) {
        console.warn("Web Audio DSP setup note:", err);
      }
    };

    setupAudioDSP();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (ctx && ctx.state !== "closed") {
        ctx.close().catch(() => {});
      }
    };
  }, []);

  // Dynamically update BiquadFilterNode cutoffs when noiseSuppressed toggle changes
  useEffect(() => {
    if (audioContextRef.current && highpassFilterRef.current && lowpassFilterRef.current) {
      const currentTime = audioContextRef.current.currentTime;
      if (noiseSuppressed) {
        // Highpass at 85Hz, Lowpass at 3400Hz (speech band isolation)
        highpassFilterRef.current.frequency.setTargetAtTime(85, currentTime, 0.1);
        lowpassFilterRef.current.frequency.setTargetAtTime(3400, currentTime, 0.1);
      } else {
        // Raw mic bypass (20Hz to 20000Hz full band)
        highpassFilterRef.current.frequency.setTargetAtTime(20, currentTime, 0.1);
        lowpassFilterRef.current.frequency.setTargetAtTime(20000, currentTime, 0.1);
      }
    }
  }, [noiseSuppressed]);

  // Scheduled call notification timer: monitors backend /api/calls and fires reminder alert when time arrives
  useEffect(() => {
    const checkScheduledCalls = async () => {
      try {
        const res = await fetch("/api/calls");
        const allCalls = await res.json();
        const dueCall = allCalls.find(
          (c: any) =>
            c.status === "scheduled" &&
            !c.reminderSent &&
            c.scheduledTime &&
            new Date(c.scheduledTime).getTime() <= Date.now()
        );

        if (dueCall) {
          const timeFormatted = new Date(dueCall.scheduledTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          setReminderAlert({
            id: dueCall.id,
            title: dueCall.title || `Scheduled Call with ${receiverUser.name}`,
            timeStr: timeFormatted,
            type: dueCall.type || "voice",
          });

          // Play subtle audio alert beep
          try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.setValueAtTime(587.33, ctx.currentTime);
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.4);
          } catch {
            // Audio context optional
          }

          // Acknowledge reminder on server to prevent re-trigger
          await fetch(`/api/calls/${dueCall.id}/reminder-triggered`, { method: "POST" });
        }
      } catch (err) {
        console.error("Scheduled call watcher error:", err);
      }
    };

    const interval = setInterval(checkScheduledCalls, 2000);
    return () => clearInterval(interval);
  }, [receiverUser.name]);

  const handleScheduleCallSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleDateTime) return;

    try {
      const isoTime = new Date(scheduleDateTime).toISOString();
      const res = await fetch("/api/calls/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: receiverUser.id,
          type: scheduleType,
          scheduledTime: isoTime,
          title: scheduleTitle,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const formatted = new Date(isoTime).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        setScheduleSuccessToast(`Scheduled "${scheduleTitle}" for ${formatted}`);
        setShowScheduleModal(false);
        setTimeout(() => setScheduleSuccessToast(null), 6000);
      }
    } catch (err) {
      console.error("Schedule creation error:", err);
    }
  };

  const setQuickTime = (minutesFromNow: number) => {
    const target = new Date(Date.now() + minutesFromNow * 60 * 1000);
    const tzOffset = target.getTimezoneOffset() * 60000;
    const localIso = new Date(target.getTime() - tzOffset).toISOString().slice(0, 16);
    setScheduleDateTime(localIso);
  };

  const startRecording = async () => {
    try {
      recordedChunksRef.current = [];
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.warn("Microphone access restricted or denied. Using synthetic audio stream fallback.", err);
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = audioCtx.createMediaStreamDestination();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(dest);
        osc.start();
        stream = dest.stream;
      }

      audioStreamRef.current = stream;
      const options = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? { mimeType: "audio/webm;codecs=opus" }
        : MediaRecorder.isTypeSupported("audio/webm")
        ? { mimeType: "audio/webm" }
        : undefined;

      const recorder = new MediaRecorder(stream, options);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrl(url);
        setRecordedBlob(blob);
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach((track) => track.stop());
          audioStreamRef.current = null;
        }
      };

      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingSeconds(0);
    } catch (error) {
      console.error("Failed to start MediaRecorder:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleEndCall = () => {
    if (isRecording) {
      stopRecording();
      setTimeout(() => {
        setShowEndingModal(true);
      }, 300);
    } else {
      setShowEndingModal(true);
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const avgLatency = netMetricsHistory.length
    ? Math.round(netMetricsHistory.reduce((acc, curr) => acc + curr.latency, 0) / netMetricsHistory.length)
    : netMetrics.latency;
  const maxLatency = netMetricsHistory.length
    ? Math.max(...netMetricsHistory.map((p) => p.latency))
    : netMetrics.latency;
  const avgPacketLoss = netMetricsHistory.length
    ? parseFloat((netMetricsHistory.reduce((acc, curr) => acc + curr.packetLoss, 0) / netMetricsHistory.length).toFixed(1))
    : netMetrics.packetLoss;

  return (
    <div id="call-screen-overlay" className="fixed inset-0 bg-slate-950/98 z-50 flex flex-col items-center justify-between p-6 backdrop-blur-md">
      
      {/* Top Banner with Encryption & Internet Call Status */}
      <div className="w-full max-w-4xl flex flex-wrap items-center justify-between border-b border-slate-800 pb-4 text-slate-400 text-sm gap-2">
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
          <ShieldCheck className="w-4 h-4 shrink-0" /> AYQENIX E2E Encrypted Internet Call
        </div>
        <div className="flex items-center gap-2">
          {/* Real-time Network Quality Badge */}
          <div className="relative">
            <button
              id="call-net-quality-badge"
              onClick={() => setShowStatsModal(!showStatsModal)}
              className={`flex items-center gap-1.5 text-[10px] px-3 py-1.5 rounded-full font-mono font-bold border transition cursor-pointer shadow-2xs ${
                netMetrics.status === "excellent"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                  : netMetrics.status === "fair"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                  : "bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30 animate-pulse"
              }`}
              title="Click to toggle WebRTC Network Telemetry"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  netMetrics.status === "excellent"
                    ? "bg-emerald-400 animate-ping"
                    : netMetrics.status === "fair"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-rose-400 animate-ping"
                }`}
              />
              <Wifi className="w-3.5 h-3.5 shrink-0" />
              <span>Network Quality: <strong className="uppercase">{netMetrics.status}</strong> ({netMetrics.latency}ms lat · {netMetrics.jitter}ms jitter)</span>
            </button>

            {/* Detailed WebRTC Telemetry Popup Modal */}
            {showStatsModal && (
              <div className="absolute top-full right-0 mt-2 w-72 bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 text-xs text-slate-200 z-50 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                  <span className="font-bold flex items-center gap-1.5 text-slate-300">
                    <Activity className="w-4 h-4 text-emerald-400" /> WebRTC Telemetry
                  </span>
                  <button
                    onClick={() => setShowStatsModal(false)}
                    className="text-slate-400 hover:text-white font-bold px-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2 text-[11px] font-mono">
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Connection Status</span>
                    <span className={`font-bold capitalize ${
                      netMetrics.status === "excellent" ? "text-emerald-400" : netMetrics.status === "fair" ? "text-amber-400" : "text-rose-400"
                    }`}>
                      {netMetrics.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Latency (Ping)</span>
                    <span className="font-bold text-white">{netMetrics.latency} ms</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Jitter (Variance)</span>
                    <span className="font-bold text-white">{netMetrics.jitter} ms</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Round Trip Time (RTT)</span>
                    <span className="font-bold text-white">{netMetrics.rtt} ms</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400">Packet Loss Rate</span>
                    <span className="font-bold text-white">{netMetrics.packetLoss}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-300">
            HD {callType === "video" ? "VIDEO" : "VOICE"} STREAM
          </div>

          {/* Audio DSP Noise Suppression Status Badge */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${noiseSuppressed ? "text-indigo-400 animate-pulse" : "text-slate-500"}`} />
            <span>
              Noise Filter:{" "}
              <strong className={noiseSuppressed ? "text-indigo-400 font-bold uppercase" : "text-slate-500 uppercase"}>
                {noiseSuppressed ? "ON (85Hz-3.4kHz)" : "OFF (RAW)"}
              </strong>
            </span>
            {noiseSuppressed && (
              <div className="flex items-end gap-0.5 h-3 w-4 ml-1">
                <span className="w-1 bg-indigo-400 rounded-full transition-all duration-75" style={{ height: `${Math.max(20, audioLevel)}%` }} />
                <span className="w-1 bg-indigo-400 rounded-full transition-all duration-75" style={{ height: `${Math.max(15, audioLevel * 0.8)}%` }} />
                <span className="w-1 bg-indigo-400 rounded-full transition-all duration-75" style={{ height: `${Math.max(30, audioLevel * 1.1)}%` }} />
              </div>
            )}
          </div>

          {/* Active Participants Toggle Badge in Header */}
          <button
            id="call-header-participants-btn"
            onClick={() => setShowParticipantsPanel(!showParticipantsPanel)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold shadow transition cursor-pointer border ${
              showParticipantsPanel
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
            }`}
            title="Toggle Active Group Call Participants"
          >
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            <span>Participants</span>
            <span className="bg-indigo-500/30 text-indigo-300 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-extrabold">
              {participants.length}
            </span>
          </button>

          {/* REC Status Badge */}
          {isRecording && (
            <div className="flex items-center gap-1.5 bg-rose-950/90 border border-rose-500/60 text-rose-300 px-3 py-1 rounded-full text-[11px] font-mono font-bold animate-pulse shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>REC {formatDuration(recordingSeconds)}</span>
            </div>
          )}

          {/* Quick Download Button when recording exists */}
          {recordedAudioUrl && !isRecording && (
            <a
              id="call-download-rec-btn"
              href={recordedAudioUrl}
              download={`call_recording_${callId}.webm`}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] px-3 py-1.5 rounded-full font-bold shadow transition cursor-pointer"
              title="Download Call Recording"
            >
              <Download className="w-3.5 h-3.5" /> Download Audio
            </a>
          )}
        </div>
      </div>

      {/* Main Call View Area */}
      <div className="flex-1 w-full max-w-6xl flex flex-col md:flex-row gap-6 my-6 items-stretch justify-center">
        
        {/* Call recipient video or card */}
        <div className="flex-1 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center p-6 min-h-[300px]">
          {/* Recording Overlay Indicator Visible To All Participants */}
          {isRecording && (
            <div
              id="call-recording-live-indicator"
              className="absolute top-4 left-4 z-30 bg-rose-950/90 border border-rose-500/80 text-rose-300 text-xs px-3 py-1.5 rounded-full flex items-center gap-2 font-bold font-mono shadow-2xl animate-pulse"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span>RECORDING IN PROGRESS ({formatDuration(recordingSeconds)})</span>
            </div>
          )}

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
              Powered by AYQENIX Live Captions AI
            </div>
          </div>
        </div>

        {/* Active Participants Side Panel Overlay / List */}
        {showParticipantsPanel && (
          <div id="call-participants-panel" className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-2xl animate-fade-in shrink-0">
            <div className="space-y-3">
              {/* Panel Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Group Participants</h3>
                    <span className="text-[10px] text-slate-400 font-mono">{participants.length} connected in call</span>
                  </div>
                </div>
                <button
                  id="close-participants-panel-btn"
                  onClick={() => setShowParticipantsPanel(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Copy Invite Link Toast Notification */}
              {copyInviteToast && (
                <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 animate-bounce">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Copied call invite link to clipboard!</span>
                </div>
              )}

              {/* Toolbar: Search + Mute All + Invite */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search active participants..."
                    value={participantSearchQuery}
                    onChange={(e) => setParticipantSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 text-xs border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition font-sans"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="mute-all-btn"
                    onClick={handleMuteAll}
                    className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-rose-300 text-[10px] font-bold rounded-xl border border-slate-700/60 flex items-center justify-center gap-1 transition cursor-pointer"
                    title="Mute all non-host participants"
                  >
                    <MicOff className="w-3 h-3 text-rose-400" /> Mute All
                  </button>
                  <button
                    id="invite-participant-btn"
                    onClick={handleCopyInviteLink}
                    className="flex-1 py-1.5 px-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-[10px] font-bold rounded-xl border border-indigo-500/40 flex items-center justify-center gap-1 transition cursor-pointer"
                    title="Copy group call invite link"
                  >
                    <UserPlus className="w-3 h-3 text-indigo-400" /> Invite
                  </button>
                </div>
              </div>

              {/* Participants Active List */}
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
                {participants
                  .filter((p) => p.name.toLowerCase().includes(participantSearchQuery.toLowerCase()))
                  .map((p) => (
                    <div
                      key={p.id}
                      className={`p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                        p.isSpeaking
                          ? "bg-slate-950/90 border-emerald-500/50 shadow-sm"
                          : p.isPinned
                          ? "bg-slate-950 border-amber-500/30"
                          : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-950"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative shrink-0">
                          <div className={`w-8 h-8 rounded-full ${p.avatarColor} flex items-center justify-center text-white font-bold text-xs shadow`}>
                            {p.name.slice(0, 2).toUpperCase()}
                          </div>
                          {p.isSpeaking && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-900 animate-ping" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-slate-100 truncate">{p.name}</h4>
                            {p.handRaised && (
                              <span className="p-0.5 bg-amber-500/20 rounded text-amber-400" title="Hand Raised">
                                <Hand className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                            <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                              p.role === "Host" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" :
                              p.role === "Co-Host" ? "bg-indigo-950 text-indigo-400 border border-indigo-800" :
                              "bg-slate-800 text-slate-400"
                            }`}>
                              {p.role}
                            </span>
                            {p.isSpeaking && (
                              <span className="text-emerald-400 font-bold animate-pulse">Speaking...</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Individual Mute/Camera/Pin Control Status Badges */}
                      <div className="flex items-center gap-1 shrink-0">
                        {/* Pin / Spotlight button */}
                        <button
                          onClick={() => toggleParticipantPin(p.id)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            p.isPinned ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "text-slate-500 hover:text-slate-300 hover:bg-slate-800"
                          }`}
                          title={p.isPinned ? "Unpin participant" : "Pin participant video"}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>

                        {/* Mic Audio Mute Toggle Button & Status */}
                        <button
                          onClick={() => toggleParticipantMute(p.id)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            p.isMuted
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                          title={p.isMuted ? "Unmute Mic" : "Mute Mic"}
                        >
                          {p.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        </button>

                        {/* Video Camera Toggle Button & Status */}
                        <button
                          onClick={() => toggleParticipantVideo(p.id)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            !p.isVideoOn
                              ? "bg-slate-800 text-slate-500 border border-slate-700"
                              : "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                          }`}
                          title={p.isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
                        >
                          {p.isVideoOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Footer Summary */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>{participants.filter((p) => !p.isMuted).length} Unmuted</span>
              <span>{participants.filter((p) => p.isVideoOn).length} Video Active</span>
            </div>
          </div>
        )}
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

          {/* Active Participants Panel Button */}
          <button
            id="call-participants-btn"
            onClick={() => setShowParticipantsPanel(!showParticipantsPanel)}
            className={`p-4 rounded-full transition duration-200 relative cursor-pointer ${
              showParticipantsPanel
                ? "bg-indigo-600 text-white ring-4 ring-indigo-500/30 shadow-lg"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700 shadow"
            }`}
            title="Toggle Group Call Active Participants Panel"
          >
            <Users className="w-5 h-5 text-indigo-300" />
            <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-slate-900 shadow font-mono">
              {participants.length}
            </span>
          </button>

          {/* Noise Suppression Toggle Button */}
          <button
            id="call-noise-suppression-btn"
            onClick={() => setNoiseSuppressed(!noiseSuppressed)}
            className={`p-4 rounded-full transition duration-200 relative cursor-pointer ${
              noiseSuppressed
                ? "bg-indigo-600 text-white ring-4 ring-indigo-500/30 shadow-lg"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700 shadow"
            }`}
            title={noiseSuppressed ? "Disable Noise Suppression (Web Audio API)" : "Enable Noise Suppression (Web Audio API)"}
          >
            <Sparkles className="w-5 h-5" />
            {noiseSuppressed && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
              </span>
            )}
          </button>

          {/* Schedule Call Button */}
          <button
            id="call-schedule-btn"
            onClick={() => {
              const defaultTime = new Date(Date.now() + 15 * 60 * 1000);
              const tzOffset = defaultTime.getTimezoneOffset() * 60000;
              const localIso = new Date(defaultTime.getTime() - tzOffset).toISOString().slice(0, 16);
              setScheduleDateTime(localIso);
              setShowScheduleModal(true);
            }}
            className="p-4 rounded-full bg-slate-800 text-amber-300 hover:bg-slate-700 shadow transition duration-200 cursor-pointer relative"
            title="Schedule Future Call & Set Reminder"
          >
            <CalendarPlus className="w-5 h-5 text-amber-400" />
          </button>

          {/* Record Call Toggle Button */}
          <button
            id="call-record-btn"
            onClick={toggleRecording}
            className={`p-4 rounded-full transition duration-200 relative cursor-pointer ${
              isRecording
                ? "bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/30 shadow-lg"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700 shadow"
            }`}
            title={isRecording ? "Stop Call Recording" : "Record Call (MediaRecorder)"}
          >
            {isRecording ? <Square className="w-5 h-5 fill-current text-white" /> : <Disc className="w-5 h-5 text-rose-400" />}
            {isRecording && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
            )}
          </button>

          <button
            id="call-end-btn"
            onClick={handleEndCall}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition duration-200 shadow cursor-pointer"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Success Schedule Toast Banner */}
      {scheduleSuccessToast && (
        <div id="schedule-toast-banner" className="fixed top-6 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 px-5 py-3 rounded-2xl shadow-2xl z-50 font-semibold text-xs flex items-center gap-3 border border-amber-300 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-slate-950 shrink-0" />
          <span>{scheduleSuccessToast}</span>
          <button onClick={() => setScheduleSuccessToast(null)} className="ml-2 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Triggered Reminder Notification Modal */}
      {reminderAlert && (
        <div id="call-reminder-modal" className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/80 rounded-2xl p-6 max-w-md w-full shadow-2xl text-slate-100 animate-scale-up">
            <div className="flex items-center gap-3 mb-4 text-amber-400 border-b border-slate-800 pb-3">
              <div className="p-3 rounded-full bg-amber-500/20 text-amber-400 animate-pulse">
                <Bell className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                  Call Reminder Due
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{reminderAlert.title}</h3>
              </div>
            </div>

            <p className="text-xs text-slate-300 mb-5 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              Your scheduled <strong className="text-amber-300 uppercase">{reminderAlert.type} call</strong> with{" "}
              <strong className="text-white">{receiverUser.name}</strong> was set for <span className="font-mono font-bold text-amber-400">{reminderAlert.timeStr}</span> and is starting right now!
            </p>

            <div className="flex items-center gap-3">
              <button
                id="reminder-start-now-btn"
                onClick={() => {
                  setReminderAlert(null);
                  // Refresh current call or reset state
                }}
                className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
              >
                <PhoneOff className="w-4 h-4 rotate-135 fill-current" /> Join Scheduled Call Now
              </button>
              <button
                id="reminder-dismiss-btn"
                onClick={() => setReminderAlert(null)}
                className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Call Input Modal */}
      {showScheduleModal && (
        <div id="schedule-call-modal" className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl text-slate-100 animate-scale-up">
            <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400">
                <CalendarPlus className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Schedule Future Call</h3>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleCallSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                  Call Subject / Title
                </label>
                <input
                  id="schedule-title-input"
                  type="text"
                  required
                  value={scheduleTitle}
                  onChange={(e) => setScheduleTitle(e.target.value)}
                  className="w-full bg-slate-950 text-xs border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500 transition"
                  placeholder="e.g. Sprint Sync with Zara"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                  Stream Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleType("voice")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition cursor-pointer ${
                      scheduleType === "voice"
                        ? "bg-amber-500/20 border-amber-500 text-amber-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Volume2 className="w-4 h-4" /> Voice Call
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleType("video")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition cursor-pointer ${
                      scheduleType === "video"
                        ? "bg-amber-500/20 border-amber-500 text-amber-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Video className="w-4 h-4" /> Video Stream
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Date & Time Timestamp
                  </label>
                  <span className="text-[10px] text-amber-400 font-mono">Quick Presets:</span>
                </div>

                <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setQuickTime(1)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-bold rounded-lg border border-slate-700 shrink-0 cursor-pointer"
                  >
                    ⚡ +1 Min (Test)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickTime(15)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg border border-slate-700 shrink-0 cursor-pointer"
                  >
                    +15 Mins
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickTime(60)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg border border-slate-700 shrink-0 cursor-pointer"
                  >
                    +1 Hour
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickTime(1440)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg border border-slate-700 shrink-0 cursor-pointer"
                  >
                    Tomorrow
                  </button>
                </div>

                <input
                  id="schedule-datetime-input"
                  type="datetime-local"
                  required
                  value={scheduleDateTime}
                  onChange={(e) => setScheduleDateTime(e.target.value)}
                  className="w-full bg-slate-950 text-xs border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500 transition font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="schedule-submit-btn"
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                >
                  <Bell className="w-4 h-4 fill-slate-950" /> Schedule & Set Alarm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post-Call Audio Recording & Telemetry Summary Modal */}
      {showEndingModal && (
        <div id="call-recording-modal" className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl text-slate-100 animate-scale-up max-h-[92vh] overflow-y-auto scrollbar-thin">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-3 text-emerald-400">
                <div className="p-2.5 rounded-full bg-emerald-500/20">
                  <Activity className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Call Ended & Telemetry Summary</h3>
                  <p className="text-xs text-slate-400">Real-time WebRTC Quality Trends & Performance Audit</p>
                </div>
              </div>
              <button
                onClick={() => onEndCall(elapsedSeconds)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 my-2">
              {/* Call Overview Card */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Call Partner:</span>
                  <span className="font-bold text-white">{receiverUser.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Duration:</span>
                  <span className="font-bold text-white">{formatDuration(elapsedSeconds)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Stream Type:</span>
                  <span className="font-bold text-indigo-300 uppercase">{callType} Stream</span>
                </div>
              </div>

              {/* Telemetry Key Metric Highlights */}
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase">Avg Latency</span>
                  <span className="text-sm font-bold text-emerald-400">{avgLatency} ms</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase">Peak Ping</span>
                  <span className="text-sm font-bold text-amber-400">{maxLatency} ms</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase">Avg Packet Loss</span>
                  <span className="text-sm font-bold text-rose-400">{avgPacketLoss}%</span>
                </div>
              </div>

              {/* Historical Telemetry Graph */}
              <TelemetryTrendGraph history={netMetricsHistory} />

              {/* Simulated Encrypted File Upload to Storage Progress Box */}
              <div id="call-encrypted-upload-box" className="bg-slate-950 p-4 rounded-xl border border-indigo-500/40 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-200">Encrypted Cloud Storage Upload</span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                    uploadStatus === "completed"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 animate-pulse"
                  }`}>
                    {uploadStatus === "completed" ? "VAULT SAVED" : uploadStatus === "encrypting" ? "ENCRYPTING..." : "UPLOADING..."}
                  </span>
                </div>

                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between text-slate-400">
                    <span>Algorithm: <strong className="text-indigo-300">AES-256-GCM</strong></span>
                    <span className="text-slate-200 font-bold">{uploadProgress}%</span>
                  </div>

                  {/* Progress bar */}
                  <div className="h-2 w-full bg-slate-850 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>

                  <div className="text-[10px] text-slate-400 pt-1 flex items-center justify-between">
                    <span>
                      {uploadStatus === "encrypting" && "🔒 Ciphering call payload chunks locally..."}
                      {uploadStatus === "uploading" && "☁️ Uploading encrypted WebM blob to cloud storage..."}
                      {uploadStatus === "completed" && "✅ Encrypted upload verified in AYQENIX Cloud Vault"}
                    </span>
                    {uploadStatus === "completed" && (
                      <span className="text-emerald-400 font-bold truncate max-w-[120px]" title={encryptedFileHash}>
                        {encryptedFileHash}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Recorded Audio Player if available */}
              {recordedAudioUrl && (
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <FileAudio className="w-4 h-4" /> Audio Recording Playback
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatDuration(recordingSeconds || elapsedSeconds)}
                    </span>
                  </div>
                  <audio src={recordedAudioUrl} controls className="w-full h-10 rounded-lg bg-slate-900 border border-slate-800" />
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 mt-6">
              {recordedAudioUrl && (
                <a
                  id="modal-download-rec-link"
                  href={recordedAudioUrl}
                  download={`call_recording_${callId}.webm`}
                  className="w-full sm:flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Download Audio (.webm)
                </a>
              )}
              <button
                id="modal-close-call-btn"
                onClick={() => onEndCall(elapsedSeconds)}
                className="w-full sm:w-auto py-3 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition cursor-pointer shadow-lg"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
