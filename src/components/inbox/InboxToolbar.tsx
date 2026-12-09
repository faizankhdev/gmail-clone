
"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  RefreshCw,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function InboxToolbar() {
  const [selected, setSelected] = useState(false);

  return (
    <div className="flex h-[48px] w-full shrink-0 items-center justify-between border-b border-[#e5e7eb] bg-white px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSelected(!selected)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
            aria-label="Select emails"
          >
            <span
              className={`flex h-[14px] w-[14px] items-center justify-center rounded-[2px] border ${
                selected
                  ? "border-[#1a73e8] bg-[#1a73e8] text-white"
                  : "border-[#5f6368]"
              }`}
            >
              {selected && <Check size={12} strokeWidth={3} />}
            </span>
          </button>

          <button
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
            aria-label="Selection options"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
          aria-label="Refresh"
        >
          <RefreshCw size={17} />
        </button>

        <button
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
          aria-label="More options"
        >
          <MoreVertical size={18} />
        </button>
      </div>

      <div className="flex items-center gap-3 text-[12px] text-[#5f6368]">
        <span>1-3 of 3</span>

        <button
          className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#f1f3f4]"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#f1f3f4]"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
