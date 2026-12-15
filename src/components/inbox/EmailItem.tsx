"use client";

import type { MouseEvent } from "react";
import { useEffect, useState } from "react";
import {
  Archive,
  BellOff,
  Check,
  CircleAlert,
  Mail,
  MoreVertical,
  Star,
  Tag,
  Trash2,
  ShieldAlert,
} from "lucide-react";

interface EmailItemProps {
  sender: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  isStarred: boolean;
  starType?: string;
  isImportant?: boolean;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onClick: () => void;
  onChangeStar: (starType: string | null) => void;
  onToggleImportant: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onToggleRead: () => void;
  onSnooze: () => void;
  onSpam: () => void;
}

const starColors: Record<string, string> = {
  "yellow-star": "#f4b400",
  "orange-star": "#ff9800",
  "red-star": "#ea4335",
  "purple-star": "#a142f4",
  "blue-star": "#4285f4",
  "green-star": "#34a853",
  "yellow-check": "#f4b400",
  "red-bang": "#ea4335",
  "orange-bang": "#ff9800",
  "purple-question": "#a142f4",
};

const defaultStars = [
  "yellow-star",
  "orange-star",
  "red-star",
  "purple-star",
  "blue-star",
  "green-star",
  "yellow-check",
  "red-bang",
  "orange-bang",
  "purple-question",
];

export default function EmailItem({
  sender,
  subject,
  preview,
  time,
  unread,
  isStarred,
  starType,
  isImportant,
  checked,
  onCheckedChange,
  onClick,
  onChangeStar,
  onToggleImportant,
  onArchive,
  onDelete,
  onToggleRead,
  onSnooze,
  onSpam,
}: EmailItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [availableStars, setAvailableStars] = useState<string[]>(defaultStars);
  const [showSnippets, setShowSnippets] = useState(true);
  const [showIndicators, setShowIndicators] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gmail-general-settings");
      if (saved) {
        const settings = JSON.parse(saved);
        if (Array.isArray(settings.stars) && settings.stars.length) {
          const validStars = settings.stars.filter((star: string) => starColors[star]);
          if (validStars.length) setAvailableStars(validStars);
        }
        if (typeof settings.snippets === "boolean") setShowSnippets(settings.snippets);
        if (typeof settings.personalIndicators === "boolean") setShowIndicators(settings.personalIndicators);
      }
    } catch {
      setAvailableStars(defaultStars);
    }
  }, []);

  const currentStar = starType && starColors[starType] ? starType : "yellow-star";
  const StarIcon = currentStar === "yellow-check"
    ? Check
    : ["red-bang", "orange-bang", "purple-question"].includes(currentStar)
      ? CircleAlert
      : Star;

  const handleStarClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (!isStarred) {
      onChangeStar(availableStars[0] ?? "yellow-star");
      return;
    }

    const currentIndex = availableStars.indexOf(currentStar);
    const nextStar = availableStars[currentIndex + 1];
    onChangeStar(nextStar ?? null);
  };

  const handleAction = (event: MouseEvent<HTMLButtonElement>, action: () => void) => {
    event.stopPropagation();
    setMenuOpen(false);
    action();
  };

  return (
    <div
      onClick={onClick}
      className={`group relative flex h-[48px] cursor-pointer items-center gap-3 border-b border-[#e8eaed] px-4 transition-colors hover:z-10 hover:relative hover:shadow-[0_1px_2px_rgba(60,64,67,0.2)] sm:px-5 ${unread ? "bg-white" : "bg-[#f2f6fc]"} ${checked ? "bg-[#c2dbff]" : ""}`}
      style={{ fontFamily: '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif' }}
    >
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label="Select email"
          onClick={(event) => { event.stopPropagation(); onCheckedChange(!checked); }}
          className="flex h-5 w-5 items-center justify-center"
        >
          <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-[2px] border transition-colors ${checked ? "border-[#0b57d0] bg-[#0b57d0]" : "border-[#80868b] group-hover:border-[#5f6368]"}`}>
            {checked && <Check size={15} color="white" />}
          </span>
        </button>

        <button
          type="button"
          aria-label={isStarred ? "Change star" : "Star email"}
          onClick={handleStarClick}
          className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#e8eaed]"
        >
          <StarIcon size={19} strokeWidth={1.8} fill={isStarred ? starColors[currentStar] : "none"} color={isStarred ? starColors[currentStar] : "#9aa0a6"} />
        </button>

        {showIndicators && (
          <button
            type="button"
            aria-label="Toggle importance"
            onClick={(event) => handleAction(event, onToggleImportant)}
            className="flex h-8 w-5 items-center justify-center"
          >
            <Tag size={17} strokeWidth={1.8} fill={isImportant ? "#fbbc04" : "none"} color={isImportant ? "#b06000" : "#9aa0a6"} />
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className={`w-[145px] shrink-0 truncate text-[14px] ${unread ? "font-bold text-[#202124]" : "font-normal text-[#5f6368]"}`}>
          {sender}
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
          <span className={`shrink-0 truncate text-[14px] ${unread ? "font-bold text-[#202124]" : "font-normal text-[#5f6368]"}`}>
            {subject}
          </span>
          {showSnippets && (
            <span className="hidden min-w-0 truncate text-[14px] font-normal text-[#5f6368] sm:inline">- {preview}</span>
          )}
        </div>
      </div>

      <div className="relative flex shrink-0 items-center">
        <span className={`text-[12px] group-hover:hidden ${unread ? "font-bold text-[#202124]" : "font-normal text-[#5f6368]"}`}>{time}</span>
        <div className="hidden items-center gap-1 group-hover:flex">
          <button type="button" title="Archive" onClick={(event) => handleAction(event, onArchive)} className="rounded-full p-2 text-[#5f6368] hover:bg-[#e8eaed]"><Archive size={17} /></button>
          <button type="button" title={unread ? "Mark as read" : "Mark as unread"} onClick={(event) => handleAction(event, onToggleRead)} className="rounded-full p-2 text-[#5f6368] hover:bg-[#e8eaed]"><Mail size={17} /></button>
          <button type="button" title="Snooze" onClick={(event) => handleAction(event, onSnooze)} className="rounded-full p-2 text-[#5f6368] hover:bg-[#e8eaed]"><BellOff size={17} /></button>
          <div className="relative">
            <button type="button" title="More" onClick={(event) => { event.stopPropagation(); setMenuOpen((prev) => !prev); }} className="rounded-full p-2 text-[#5f6368] hover:bg-[#e8eaed]"><MoreVertical size={17} /></button>
            {menuOpen && (
              <div onClick={(event) => event.stopPropagation()} className="absolute right-0 top-9 z-50 w-48 rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">
                <button type="button" onClick={(event) => handleAction(event, onToggleRead)} className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"><Mail size={16} />{unread ? "Mark as read" : "Mark as unread"}</button>
                <button type="button" onClick={(event) => handleAction(event, onToggleImportant)} className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"><Tag size={16} />{isImportant ? "Mark as not important" : "Mark as important"}</button>
                <button type="button" onClick={(event) => handleAction(event, onSpam)} className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"><ShieldAlert size={16} />Report spam</button>
                <div className="my-1 border-t border-[#e8eaed]" />
                <button type="button" onClick={(event) => handleAction(event, onDelete)} className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"><Trash2 size={16} />Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
