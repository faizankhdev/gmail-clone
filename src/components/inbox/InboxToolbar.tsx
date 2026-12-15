"use client";

import {
  Check,
  ChevronDown,
  RefreshCw,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Archive,
  Trash2,
  Mail,
  MailOpen,
  Clock,
} from "lucide-react";

interface InboxToolbarProps {
  allSelected: boolean;
  selectedCount: number;
  totalCount: number;
  allRead: boolean;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onToggleRead: () => void;
  onSnooze: () => void;
}

export default function InboxToolbar({
  allSelected,
  selectedCount,
  totalCount,
  allRead,
  onSelectAll,
  onClearSelection,
  onArchive,
  onDelete,
  onToggleRead,
  onSnooze,
}: InboxToolbarProps) {
  const actionStyle =
    "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4] hover:text-[#202124]";

  return (
    <div className="flex h-[48px] w-full shrink-0 items-center justify-between border-b border-[#e5e7eb] bg-white px-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={allSelected ? onClearSelection : onSelectAll}
            className={actionStyle}
            aria-label="Select all emails"
            title="Select"
          >
            <span
              className={`flex h-[14px] w-[14px] items-center justify-center rounded-[2px] border ${
                allSelected
                  ? "border-[#1a73e8] bg-[#1a73e8] text-white"
                  : "border-[#5f6368]"
              }`}
            >
              {allSelected && <Check size={12} strokeWidth={3} />}
            </span>
          </button>

          <button
            type="button"
            onClick={allSelected ? onClearSelection : onSelectAll}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
            aria-label="Selection options"
            title="Selection options"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        {selectedCount > 0 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onArchive}
              className={actionStyle}
              aria-label="Archive selected"
              title="Archive"
            >
              <Archive size={18} />
            </button>

            <button
              type="button"
              onClick={onDelete}
              className={actionStyle}
              aria-label="Delete selected"
              title="Delete"
            >
              <Trash2 size={18} />
            </button>

            <button
              type="button"
              onClick={onToggleRead}
              className={actionStyle}
              aria-label={allRead ? "Mark as unread" : "Mark as read"}
              title={allRead ? "Mark as unread" : "Mark as read"}
            >
              {allRead ? (
                <Mail size={18} />
              ) : (
                <MailOpen size={18} />
              )}
            </button>

            <button
              type="button"
              onClick={onSnooze}
              className={actionStyle}
              aria-label="Snooze selected"
              title="Snooze"
            >
              <Clock size={18} />
            </button>

            <span className="ml-2 text-[12px] text-[#5f6368]">
              {selectedCount} selected
            </span>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={actionStyle}
              aria-label="Refresh"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>

            <button
              type="button"
              className={actionStyle}
              aria-label="More options"
              title="More"
            >
              <MoreVertical size={18} />
            </button>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3 text-[12px] text-[#5f6368]">
        <span>
          {totalCount > 0 ? `1-${totalCount} of ${totalCount}` : "0 of 0"}
        </span>

        <button
          type="button"
          disabled
          className="flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full text-[#c4c7c5]"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          disabled
          className="flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full text-[#c4c7c5]"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
