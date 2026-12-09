
"use client";

import { useState } from "react";
import {
  Star,
  Archive,
  Trash2,
  Mail,
  Clock,
} from "lucide-react";

interface EmailItemProps {
  sender: string;
  subject: string;
  preview: string;
  time: string;
  unread?: boolean;
  onClick?: () => void;
}

export default function EmailItem({
  sender,
  subject,
  preview,
  time,
  unread = false,
  onClick,
}: EmailItemProps) {
  const [starred, setStarred] = useState(false);
  const [checked, setChecked] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`group flex h-[40px] w-full cursor-pointer items-center gap-3 border-b border-[#e8eaed] px-4 text-[#202124] transition-colors hover:relative hover:z-10 hover:bg-[#f2f6fc] hover:shadow-[0_1px_2px_rgba(60,64,67,0.2)] ${
        unread ? "bg-white" : "bg-[#f2f6fc]"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setChecked(e.target.checked)}
        className="h-[14px] w-[14px] shrink-0 cursor-pointer accent-[#1a73e8]"
        aria-label={`Select email from ${sender}`}
      />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setStarred(!starred);
        }}
        className="shrink-0 text-[#80868b] hover:text-[#5f6368]"
        aria-label="Toggle star"
      >
        <Star
          size={18}
          strokeWidth={1.7}
          fill={starred ? "#fbbc04" : "none"}
          className={starred ? "text-[#fbbc04]" : ""}
        />
      </button>

      <p
        className={`w-[185px] shrink-0 truncate text-[14px] ${
          unread ? "font-bold" : "font-normal"
        }`}
      >
        {sender}
      </p>

      <p className="min-w-0 flex-1 truncate text-[14px]">
        <span className={unread ? "font-bold" : "font-medium"}>
          {subject}
        </span>
        <span className="font-normal text-[#5f6368]">
          {" - "}{preview}
        </span>
      </p>

      <div className="hidden shrink-0 items-center gap-3 group-hover:flex">
        <button
          aria-label="Archive"
          onClick={(e) => e.stopPropagation()}
          className="text-[#5f6368] hover:text-[#202124]"
        >
          <Archive size={17} />
        </button>

        <button
          aria-label="Delete"
          onClick={(e) => e.stopPropagation()}
          className="text-[#5f6368] hover:text-[#202124]"
        >
          <Trash2 size={17} />
        </button>

        <button
          aria-label="Mark as unread"
          onClick={(e) => e.stopPropagation()}
          className="text-[#5f6368] hover:text-[#202124]"
        >
          <Mail size={17} />
        </button>

        <button
          aria-label="Snooze"
          onClick={(e) => e.stopPropagation()}
          className="text-[#5f6368] hover:text-[#202124]"
        >
          <Clock size={17} />
        </button>
      </div>

      <span className="w-[65px] shrink-0 text-right text-[12px] font-medium group-hover:hidden">
        {time}
      </span>
    </div>
  );
}
