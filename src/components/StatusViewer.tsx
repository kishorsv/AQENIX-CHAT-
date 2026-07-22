import React, { useState, useEffect } from "react";
import { X, Send, Eye, Heart, Plus } from "lucide-react";
import { Story, User } from "../types";

interface StatusViewerProps {
  stories: Story[];
  users: User[];
  currentUserId: string;
  onClose: () => void;
  onStoryCreated: (newStory: any) => void;
}

export default function StatusViewer({
  stories,
  users,
  currentUserId,
  onClose,
  onStoryCreated,
}: StatusViewerProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [newText, setNewText] = useState("");
  const [newGradient, setNewGradient] = useState("from-emerald-400 to-teal-600");

  const activeStory = stories[activeStoryIndex];

  // Progress effect
  useEffect(() => {
    if (isCreating || !activeStory) return;
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + 2; // ~5 seconds total
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryIndex, isCreating]);

  const handleNext = () => {
    if (activeStoryIndex < stories.length - 1) {
      setActiveStoryIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex((prev) => prev - 1);
      setProgress(0);
    }
  };

  const gradients = [
    "from-emerald-400 to-teal-600",
    "from-indigo-500 to-purple-600",
    "from-pink-500 to-rose-500",
    "from-amber-400 to-orange-500",
    "from-blue-600 to-indigo-700",
    "from-slate-700 to-slate-900",
  ];

  const handleCreateStory = () => {
    if (!newText.trim()) return;
    onStoryCreated({
      textContent: newText,
      backgroundGradient: newGradient,
      mediaType: "text",
    });
    setNewText("");
    setIsCreating(false);
  };

  const getUserName = (userId: string) => {
    return users.find((u) => u.id === userId)?.name || "Participant";
  };

  return (
    <div id="status-viewer-overlay" className="fixed inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-slate-900 h-[80vh] md:h-[600px] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between border border-slate-800">
        
        {/* Story creation view */}
        {isCreating ? (
          <div className="absolute inset-0 z-20 bg-slate-900 flex flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-extrabold text-lg">Share a Status</h3>
              <button
                id="close-creation-btn"
                onClick={() => setIsCreating(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Template Card preview */}
            <div className={`w-full h-64 rounded-xl bg-gradient-to-tr ${newGradient} flex items-center justify-center p-6 text-center shadow-lg transition-all duration-300`}>
              <textarea
                id="status-text-area"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="What is on your mind? Type standard markdown or rich status notes..."
                className="w-full bg-transparent text-white font-extrabold text-xl text-center placeholder-white/60 focus:outline-none border-none resize-none overflow-hidden"
                maxLength={140}
              />
            </div>

            {/* Color templates and dispatcher */}
            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-[10px] font-extrabold tracking-wider mb-2">SELECT GRADIENT TEMPLATE</p>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {gradients.map((grad) => (
                    <button
                      key={grad}
                      id={`gradient-selector-${grad.replace(/ /g, "-")}`}
                      onClick={() => setNewGradient(grad)}
                      className={`w-8 h-8 rounded-full bg-gradient-to-tr ${grad} border-2 ${newGradient === grad ? "border-white scale-110" : "border-transparent"} flex-shrink-0 transition`}
                    />
                  ))}
                </div>
              </div>

              <button
                id="submit-story-btn"
                onClick={handleCreateStory}
                disabled={!newText.trim()}
                className="w-full py-3 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-white text-slate-950 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Send className="w-4 h-4" /> Disperse Status Updates
              </button>
            </div>
          </div>
        ) : null}

        {/* Regular Story Playback */}
        {activeStory ? (
          <div className="relative w-full h-full flex flex-col justify-between">
            {/* Header progress tracking bars */}
            <div className="absolute top-3 left-3 right-3 z-10 flex gap-1">
              {stories.map((s, idx) => (
                <div key={s.id} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-100 ease-linear"
                    style={{
                      width:
                        idx < activeStoryIndex
                          ? "100%"
                          : idx === activeStoryIndex
                          ? `${progress}%`
                          : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Content Body area */}
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              {/* Story Top Header Metadata */}
              <div className="flex items-center justify-between mt-4 z-10">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-inner ${activeStory.avatarColor}`}>
                    {activeStory.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-bold">{activeStory.name}</h4>
                    <span className="text-white/60 text-xs font-semibold">
                      {new Date(activeStory.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="add-custom-status-btn"
                    onClick={() => setIsCreating(true)}
                    className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition text-xs flex items-center gap-1 font-bold border border-white/5"
                  >
                    <Plus className="w-4 h-4" /> Share My Status
                  </button>
                  <button
                    id="close-status-viewer-btn"
                    onClick={onClose}
                    className="p-1.5 rounded-full bg-black/40 text-white/80 hover:bg-black/60 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Central Text/Image Screen */}
              <div className="flex-1 flex items-center justify-center mt-4">
                {activeStory.mediaType === "text" ? (
                  <div className={`w-full aspect-[4/5] md:h-[400px] rounded-2xl bg-gradient-to-tr ${activeStory.backgroundGradient} p-8 flex items-center justify-center text-center shadow-lg`}>
                    <p className="text-white font-extrabold text-xl md:text-2xl leading-relaxed whitespace-pre-line drop-shadow-md">
                      {activeStory.textContent}
                    </p>
                  </div>
                ) : (
                  <div className="w-full h-full relative rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-850">
                    <img
                      src={activeStory.mediaUrl}
                      alt="Story Media"
                      referrerPolicy="no-referrer"
                      className="max-h-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Navigation overlays to tap left/right */}
              <div className="absolute inset-y-16 inset-x-0 flex">
                <div
                  id="story-nav-prev"
                  onClick={handlePrev}
                  className="w-1/3 h-full cursor-pointer"
                />
                <div className="w-1/3 h-full" />
                <div
                  id="story-nav-next"
                  onClick={handleNext}
                  className="w-1/3 h-full cursor-pointer"
                />
              </div>

              {/* Status views counter and interactive heart toggle */}
              <div className="flex items-center justify-between bg-white/10 px-4 py-2.5 rounded-full z-10 text-white mt-2 backdrop-blur-md border border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                  <Eye className="w-4 h-4" />
                  <span>
                    {activeStory.views.length} views (
                    {activeStory.views.map((v) => getUserName(v)).join(", ") || "No views"})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    id="story-reaction-btn"
                    className="flex items-center gap-1 text-rose-400 hover:text-rose-500 text-xs transition font-bold"
                  >
                    <Heart className="w-4 h-4 fill-rose-400" />
                    <span>{activeStory.reactions.length}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-8 text-slate-400">
            <p className="font-semibold text-center">No active statuses present. Share something with your team!</p>
            <button
              id="create-first-story-btn"
              onClick={() => setIsCreating(true)}
              className="mt-4 px-4 py-2 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-lg transition shadow-md"
            >
              Add First Status
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
