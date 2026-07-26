import React from "react";
import EmojiPicker, { EmojiClickData, Theme } from "emoji-picker-react";
import { X, Smile } from "lucide-react";

interface EmojiPickerPopoverProps {
  onEmojiSelect: (emoji: string) => void;
  onClose: () => void;
  title?: string;
}

export const EmojiPickerPopover: React.FC<EmojiPickerPopoverProps> = ({
  onEmojiSelect,
  onClose,
  title = "Emoji Picker",
}) => {
  const handleEmojiClick = (emojiData: EmojiClickData) => {
    onEmojiSelect(emojiData.emoji);
  };

  return (
    <div
      id="emoji-picker-popover-container"
      className="absolute bottom-12 left-0 z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 animate-slide-up flex flex-col gap-2 overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-2 pt-1 pb-1 border-b border-slate-100">
        <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
          <Smile className="w-4 h-4 text-indigo-600" />
          {title}
        </span>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition cursor-pointer"
          title="Close emoji picker"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="rounded-xl overflow-hidden shadow-inner">
        <EmojiPicker
          onEmojiClick={handleEmojiClick}
          theme={Theme.LIGHT}
          width={320}
          height={380}
          searchPlaceHolder="Search emojis..."
          previewConfig={{ showPreview: false }}
          skinTonesDisabled
          lazyLoadEmojis={true}
        />
      </div>
    </div>
  );
};

export default EmojiPickerPopover;
