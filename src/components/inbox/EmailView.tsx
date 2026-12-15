
"use client";

import { useState } from "react";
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
  Forward,
  ChevronDown,
  ChevronUp,
  Filter,
  X,
} from "lucide-react";

type ExtendedEmail = Email & {
  body?: string;
  message?: string;
  recipient?: string;
  recipientEmail?: string;
};

interface EmailViewProps {
  email: Email;
  onBack: () => void;
  onReply?: (email: Email) => void;
  onForward?: (email: Email) => void;
  onArchive?: (emailId: number) => void;
  onDelete?: (emailId: number) => void;
  onSpam?: (emailId: number) => void;
  onMarkUnread?: (emailId: number) => void;
  onSnooze?: (emailId: number) => void;
  onToggleStar?: (emailId: number) => void;
}

export default function EmailView({
  email,
  onBack,
  onReply,
  onForward,
  onArchive,
  onDelete,
  onSpam,
  onMarkUnread,
  onSnooze,
  onToggleStar,
}: EmailViewProps) {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const currentEmail = email as ExtendedEmail;

  const isMe = email.sender === "Me";

  const messageBody =
    currentEmail.body ||
    currentEmail.message ||
    email.preview ||
    "";

  const senderName = email.sender || "Unknown sender";
  const senderEmail = email.email || "";

  const recipientName = isMe
    ? currentEmail.recipient || "Recipient"
    : "me";

  const recipientEmail = isMe
    ? currentEmail.recipientEmail || ""
    : "me@gmail.com";

  const gmailFont = {
    fontFamily:
      '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif',
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAction = (action?: (id: number) => void) => {
    action?.(email.id);
    setShowMoreMenu(false);
  };

  return (
    <div
      className="min-h-screen w-full bg-white text-[#202124]"
      style={gmailFont}
    >
      <div className="sticky top-0 z-20 flex h-[56px] items-center justify-between border-b border-[#e8eaed] bg-white px-4">
        <div className="flex items-center gap-5">
          <button
            onClick={onBack}
            className="rounded-full p-2 text-[#5f6368] transition hover:bg-[#f1f3f4]"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex items-center gap-5 text-[#5f6368]">
            <button
              onClick={() => handleAction(onArchive)}
              aria-label="Archive"
              title="Archive"
              className="hover:text-[#202124]"
            >
              <Archive size={19} />
            </button>

            <button
              onClick={() => handleAction(onSpam)}
              aria-label="Report spam"
              title="Report spam"
              className="hover:text-[#202124]"
            >
              <AlertOctagon size={19} />
            </button>

            <button
              onClick={() => handleAction(onDelete)}
              aria-label="Delete"
              title="Delete"
              className="hover:text-[#202124]"
            >
              <Trash2 size={19} />
            </button>

            <div className="h-6 w-px bg-[#dadce0]" />

            <button
              onClick={() => handleAction(onMarkUnread)}
              aria-label="Mark unread"
              title="Mark as unread"
              className="hover:text-[#202124]"
            >
              <Mail size={19} />
            </button>

            <button
              onClick={() => handleAction(onSnooze)}
              aria-label="Snooze"
              title="Snooze"
              className="hover:text-[#202124]"
            >
              <Clock size={19} />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More"
                className="rounded-full p-1 hover:bg-[#f1f3f4]"
              >
                <MoreVertical size={19} />
              </button>

              {showMoreMenu && (
                <div className="absolute left-0 top-9 z-50 w-64 overflow-hidden rounded-md border border-[#dadce0] bg-white py-2 shadow-lg">
                  <button
                    onClick={() => handleAction(onMarkUnread)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
                  >
                    <Mail size={16} />
                    Mark as unread
                  </button>

                  <button
                    onClick={handlePrint}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
                  >
                    <Printer size={16} />
                    Print
                  </button>

                  <button
                    onClick={() => {
                      setShowDetails(true);
                      setShowMoreMenu(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
                  >
                    <Filter size={16} />
                    Show details
                  </button>

                  <div className="my-2 border-t border-[#e8eaed]" />

                  <button
                    onClick={() => handleAction(onSpam)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
                  >
                    <AlertOctagon size={16} />
                    Report spam
                  </button>

                  <button
                    onClick={() => handleAction(onDelete)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]"
                  >
                    <Trash2 size={16} />
                    Delete this message
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[#5f6368]">
          <button
            aria-label="Print"
            title="Print"
            onClick={handlePrint}
            className="rounded-full p-2 hover:bg-[#f1f3f4]"
          >
            <Printer size={19} />
          </button>
        </div>
      </div>

      <div className="px-6 pb-10 pt-8 sm:px-10">
        <div className="mb-7 flex items-start justify-between gap-4">
          <h1 className="min-w-0 text-[22px] leading-8 font-normal text-[#202124]">
            {email.subject || "(no subject)"}
          </h1>

          <button
            onClick={() => onToggleStar?.(email.id)}
            aria-label="Toggle star"
            title={email.isStarred ? "Remove star" : "Add star"}
            className={`mt-1 shrink-0 ${
              email.isStarred
                ? "text-[#fbbc04]"
                : "text-[#5f6368] hover:text-[#fbbc04]"
            }`}
          >
            <Star
              size={20}
              fill={email.isStarred ? "currentColor" : "none"}
            />
          </button>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a73e8] text-lg font-medium text-white">
              {senderName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14px] font-semibold text-[#202124]">
                  {senderName}
                </p>

                <p className="truncate text-[12px] text-[#5f6368]">
                  &lt;{senderEmail}&gt;
                </p>
              </div>

              <button
                onClick={() => setShowDetails((prev) => !prev)}
                className="mt-1 flex items-center gap-1 text-[12px] text-[#5f6368] hover:text-[#202124]"
              >
                to {recipientName}
                {showDetails ? (
                  <ChevronUp size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-[#5f6368]">
            <span className="text-[12px]">{email.date}</span>

            <button
              onClick={() => onToggleStar?.(email.id)}
              aria-label="Toggle star"
              className={
                email.isStarred
                  ? "text-[#fbbc04]"
                  : "hover:text-[#fbbc04]"
              }
            >
              <Star
                size={18}
                fill={email.isStarred ? "currentColor" : "none"}
              />
            </button>

            {onReply && (
              <button
                aria-label="Reply"
                title="Reply"
                onClick={() => onReply(email)}
                className="hover:text-[#1a73e8]"
              >
                <Reply size={19} />
              </button>
            )}

            <button
              onClick={() => setShowMoreMenu((prev) => !prev)}
              aria-label="More"
              className="hover:text-[#202124]"
            >
              <MoreVertical size={19} />
            </button>
          </div>
        </div>

        {showDetails && (
          <div className="ml-[52px] mt-4 max-w-[520px] rounded-lg border border-[#dadce0] bg-white p-4 text-[12px] text-[#5f6368] shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold text-[#202124]">
                Message details
              </p>

              <button
                onClick={() => setShowDetails(false)}
                aria-label="Close details"
                className="rounded-full p-1 hover:bg-[#f1f3f4]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-[65px_1fr] gap-x-3 gap-y-2">
              <span>from:</span>
              <span className="break-all text-[#202124]">
                {senderName} &lt;{senderEmail}&gt;
              </span>

              <span>to:</span>
              <span className="break-all text-[#202124]">
                {recipientName} {recipientEmail && `<${recipientEmail}>`}
              </span>

              <span>subject:</span>
              <span className="break-words text-[#202124]">
                {email.subject || "(no subject)"}
              </span>

              <span>date:</span>
              <span className="text-[#202124]">{email.date}</span>
            </div>
          </div>
        )}

        <div className="ml-[52px] mt-8 max-w-[850px] text-[14px] leading-6 text-[#202124]">
          <p className="whitespace-pre-wrap break-words">
            {messageBody}
          </p>
        </div>

        <div className="ml-[52px] mt-10 flex flex-wrap items-center gap-3">
          {onReply && (
            <button
              onClick={() => onReply(email)}
              className="flex items-center gap-2 rounded-full border border-[#dadce0] px-5 py-2 text-[14px] font-medium text-[#5f6368] transition hover:bg-[#f8fafd]"
            >
              <Reply size={17} />
              Reply
            </button>
          )}

          {onForward && (
            <button
              onClick={() => onForward(email)}
              className="flex items-center gap-2 rounded-full border border-[#dadce0] px-5 py-2 text-[14px] font-medium text-[#5f6368] transition hover:bg-[#f8fafd]"
            >
              <Forward size={17} />
              Forward
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
