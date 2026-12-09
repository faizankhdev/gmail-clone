
"use client";

import type { Email } from "@/constant/EmailData";
import {
  ArrowLeft,
  Archive,
  AlertOctagon,
  Trash2,
  Mail,
  Clock,
  Printer,
  MoreVertical,
  Star,
  Reply,
} from "lucide-react";

interface EmailViewProps {
  email: Email;
  onBack: () => void;
}

export default function EmailView({
  email,
  onBack,
}: EmailViewProps) {
  const gmailFont = {
    fontFamily:
      '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif',
  };

  return (
    <div
      className="min-h-screen w-full bg-white text-[#202124]"
      style={gmailFont}
    >
      <div className="flex h-[56px] items-center justify-between border-b border-[#e8eaed] px-4">
        <div className="flex items-center gap-5">
          <button
            onClick={onBack}
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex items-center gap-5 text-[#5f6368]">
            <button aria-label="Archive" className="hover:text-[#202124]">
              <Archive size={19} />
            </button>

            <button aria-label="Report spam" className="hover:text-[#202124]">
              <AlertOctagon size={19} />
            </button>

            <button aria-label="Delete" className="hover:text-[#202124]">
              <Trash2 size={19} />
            </button>

            <div className="h-6 w-px bg-[#dadce0]" />

            <button aria-label="Mark unread" className="hover:text-[#202124]">
              <Mail size={19} />
            </button>

            <button aria-label="Snooze" className="hover:text-[#202124]">
              <Clock size={19} />
            </button>

            <button aria-label="More options" className="hover:text-[#202124]">
              <MoreVertical size={19} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[#5f6368]">
          <button aria-label="Print">
            <Printer size={19} />
          </button>
          <span className="text-xs">1 of 3</span>
        </div>
      </div>

      <div className="px-6 pb-10 pt-8 sm:px-10">
        <div className="mb-7 flex items-start justify-between gap-4">
          <h1 className="min-w-0 text-[22px] leading-8 font-normal text-[#202124]">
            {email.subject}
          </h1>

          <button
            aria-label="Star email"
            className="mt-1 shrink-0 text-[#5f6368] hover:text-[#fbbc04]"
          >
            <Star size={20} />
          </button>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a73e8] text-lg font-medium text-white">
              {email.sender.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#202124]">
                {email.sender}
              </p>

              <p className="truncate text-[12px] text-[#5f6368]">
                {email.email}
              </p>

              <p className="mt-1 text-[12px] text-[#5f6368]">
                to me
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-[#5f6368]">
            <span className="text-[12px]">{email.date}</span>

            <button aria-label="Star">
              <Star size={18} />
            </button>

            <button aria-label="Reply">
              <Reply size={19} />
            </button>

            <button aria-label="More">
              <MoreVertical size={19} />
            </button>
          </div>
        </div>

        <div className="ml-[52px] mt-8 max-w-[850px] text-[14px] leading-6 text-[#202124]">
          <p>{email.preview}</p>
        </div>

        <div className="ml-[52px] mt-10 flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-full border border-[#dadce0] px-5 py-2 text-[14px] font-medium text-[#5f6368] hover:bg-[#f8fafd]">
            <Reply size={17} />
            Reply
          </button>

          <button className="flex items-center gap-2 rounded-full border border-[#dadce0] px-5 py-2 text-[14px] font-medium text-[#5f6368] hover:bg-[#f8fafd]">
            Forward
          </button>
        </div>
      </div>
    </div>
  );
}
