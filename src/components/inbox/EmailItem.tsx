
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
  const [availableStars, setAvailableStars] =
    useState<string[]>(defaultStars);
  const [showSnippets, setShowSnippets] = useState(true);
  const [showIndicators, setShowIndicators] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gmail-general-settings");

      if (saved) {
        const settings = JSON.parse(saved);

        if (
          Array.isArray(settings.stars) &&
          settings.stars.length
        ) {
          const validStars = settings.stars.filter(
            (star: string) => starColors[star]
          );

          if (validStars.length) {
            setAvailableStars(validStars);
          }
        }

        if (typeof settings.snippets === "boolean") {
          setShowSnippets(settings.snippets);
        }

        if (typeof settings.personalIndicators === "boolean") {
          setShowIndicators(settings.personalIndicators);
        }
      }
    } catch {
      setAvailableStars(defaultStars);
    }
  }, []);

  const currentStar =
    starType && starColors[starType]
      ? starType
      : "yellow-star";

  const StarIcon =
    currentStar === "yellow-check"
      ? Check
      : [
          "red-bang",
          "orange-bang",
          "purple-question",
        ].includes(currentStar)
        ? CircleAlert
        : Star;

  const handleStarClick = (
    event: MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    if (!isStarred) {
      onChangeStar(availableStars[0] ?? "yellow-star");
      return;
    }

    const currentIndex = availableStars.indexOf(currentStar);
    const nextStar = availableStars[currentIndex + 1];

    onChangeStar(nextStar ?? null);
  };

  const handleAction = (
    event: MouseEvent<HTMLButtonElement>,
    action: () => void
  ) => {
    event.stopPropagation();
    setMenuOpen(false);
    action();
  };

  const actionButtonClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#e8eaed] active:bg-[#dadce0]";

  return (
    <div
      onClick={onClick}
      className={`group relative flex min-h-[68px] w-full min-w-0 cursor-pointer items-center gap-1.5 overflow-visible border-b border-[#e8eaed] px-1.5 py-2 transition-colors hover:z-10 hover:shadow-[0_1px_2px_rgba(60,64,67,0.2)] sm:min-h-[48px] sm:gap-2 sm:px-3 sm:py-0 lg:gap-3 lg:px-5 ${
        unread ? "bg-white" : "bg-[#f2f6fc]"
      } ${checked ? "bg-[#c2dbff]" : ""}`}
      style={{
        fontFamily:
          '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif',
      }}
    >
      {/* LEFT CONTROLS */}

      <div className="flex shrink-0 items-center gap-0 sm:gap-1.5">
        <button
          type="button"
          aria-label="Select email"
          onClick={(event) => {
            event.stopPropagation();
            onCheckedChange(!checked);
          }}
          className={actionButtonClass}
        >
          <span
            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[2px] border transition-colors ${
              checked
                ? "border-[#0b57d0] bg-[#0b57d0]"
                : "border-[#80868b] group-hover:border-[#5f6368]"
            }`}
          >
            {checked && <Check size={15} color="white" />}
          </span>
        </button>

        <button
          type="button"
          aria-label={isStarred ? "Change star" : "Star email"}
          onClick={handleStarClick}
          className={actionButtonClass}
        >
          <StarIcon
            size={19}
            strokeWidth={1.8}
            fill={isStarred ? starColors[currentStar] : "none"}
            color={isStarred ? starColors[currentStar] : "#9aa0a6"}
          />
        </button>

        {showIndicators && (
          <button
            type="button"
            aria-label="Toggle importance"
            onClick={(event) =>
              handleAction(event, onToggleImportant)
            }
            className="hidden h-9 w-7 shrink-0 items-center justify-center sm:flex"
          >
            <Tag
              size={17}
              strokeWidth={1.8}
              fill={isImportant ? "#fbbc04" : "none"}
              color={isImportant ? "#b06000" : "#9aa0a6"}
            />
          </button>
        )}
      </div>

      {/* EMAIL CONTENT */}

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        {/* SENDER AND MOBILE TIME */}

        <div className="flex min-w-0 items-center justify-between gap-2 sm:block sm:w-[125px] sm:shrink-0 md:w-[145px]">
          <div
            className={`min-w-0 truncate text-[13px] sm:text-[14px] ${
              unread
                ? "font-bold text-[#202124]"
                : "font-normal text-[#5f6368]"
            }`}
          >
            {sender}
          </div>

          <span
            className={`shrink-0 text-[10px] sm:hidden ${
              unread
                ? "font-bold text-[#202124]"
                : "font-normal text-[#5f6368]"
            }`}
          >
            {time}
          </span>
        </div>

        {/* SUBJECT */}

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
          <span
            className={`min-w-0 truncate text-[13px] sm:text-[14px] ${
              unread
                ? "font-bold text-[#202124]"
                : "font-normal text-[#5f6368]"
            }`}
          >
            {subject || "(no subject)"}
          </span>

          {showSnippets && (
            <span className="hidden min-w-0 truncate text-[14px] font-normal text-[#5f6368] sm:inline">
              - {preview}
            </span>
          )}
        </div>

        {/* MOBILE PREVIEW */}

        {showSnippets && (
          <span className="block min-w-0 truncate text-[11px] text-[#5f6368] sm:hidden">
            {preview}
          </span>
        )}
      </div>

      {/* RIGHT ACTIONS */}

      <div className="relative flex shrink-0 items-center">
        {/* DESKTOP TIME */}

        <span
          className={`hidden text-[12px] sm:block sm:group-hover:hidden ${
            unread
              ? "font-bold text-[#202124]"
              : "font-normal text-[#5f6368]"
          }`}
        >
          {time}
        </span>

        {/* DESKTOP QUICK ACTIONS */}

        <div className="hidden items-center gap-0.5 sm:group-hover:flex sm:focus-within:flex">
          <button
            type="button"
            title="Archive"
            aria-label="Archive email"
            onClick={(event) =>
              handleAction(event, onArchive)
            }
            className={actionButtonClass}
          >
            <Archive size={17} />
          </button>

          <button
            type="button"
            title={unread ? "Mark as read" : "Mark as unread"}
            aria-label={unread ? "Mark as read" : "Mark as unread"}
            onClick={(event) =>
              handleAction(event, onToggleRead)
            }
            className={actionButtonClass}
          >
            <Mail size={17} />
          </button>

          <button
            type="button"
            title="Snooze"
            aria-label="Snooze email"
            onClick={(event) =>
              handleAction(event, onSnooze)
            }
            className={actionButtonClass}
          >
            <BellOff size={17} />
          </button>
        </div>

        {/* MORE MENU */}

        <div className="relative">
          <button
            type="button"
            title="More"
            aria-label="More email actions"
            onClick={(event) => {
              event.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#e8eaed] sm:hidden ${
              menuOpen ? "bg-[#e8eaed]" : ""
            }`}
          >
            <MoreVertical size={18} />
          </button>

          <button
            type="button"
            title="More"
            aria-label="More email actions"
            onClick={(event) => {
              event.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            className="hidden rounded-full p-2 text-[#5f6368] hover:bg-[#e8eaed] sm:group-hover:flex sm:items-center"
          >
            <MoreVertical size={17} />
          </button>

          {menuOpen && (
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute right-0 top-9 z-[100] max-h-[min(420px,70vh)] w-48 overflow-y-auto rounded-md border border-[#dadce0] bg-white py-1 shadow-xl"
            >
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onArchive)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <Archive size={16} />
                Archive
              </button>

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onToggleRead)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <Mail size={16} />
                {unread ? "Mark as read" : "Mark as unread"}
              </button>

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onSnooze)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <BellOff size={16} />
                Snooze
              </button>

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onToggleImportant)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <Tag size={16} />
                {isImportant
                  ? "Mark as not important"
                  : "Mark as important"}
              </button>

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onSpam)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <ShieldAlert size={16} />
                Report spam
              </button>

              <div className="my-1 border-t border-[#e8eaed]" />

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, onDelete)
                }
                className="flex min-h-10 w-full items-center gap-3 px-4 py-2 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
