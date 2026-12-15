
"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Archive,
  Trash2,
  ShieldAlert,
  Clock,
  Star,
  MoreVertical,
  Reply,
  Forward,
  ChevronDown,
  ChevronUp,
  Paperclip,
  Download,
  Printer,
  MailOpen,
} from "lucide-react";
import type { Email, EmailAttachment } from "@/constant/EmailData";

type ThreadEmail = Email & {
  recipient?: string;
  recipientEmail?: string;
  body?: string;
  attachments?: EmailAttachment[];
  threadId?: string;
};

interface EmailThreadViewProps {
  email: ThreadEmail;
  threadEmails: ThreadEmail[];
  onBack: () => void;
  onReply: (email: ThreadEmail) => void;
  onForward: (email: ThreadEmail) => void;
  onArchive: (id: number) => void;
  onDelete: (id: number) => void;
  onSpam: (id: number) => void;
  onMarkUnread: (id: number) => void;
  onSnooze: (id: number) => void;
  onToggleStar: (id: number) => void;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AttachmentCard({
  attachment,
}: {
  attachment: EmailAttachment;
}) {
  const isImage = attachment.type.startsWith("image/");

  return (
    <a
      href={attachment.dataUrl}
      download={attachment.name}
      className="group flex w-[230px] max-w-full items-center gap-3 rounded-lg border border-[#dadce0] p-3 text-left transition hover:bg-[#f8fafd]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-[#f1f3f4]">
        {isImage ? (
          <img
            src={attachment.dataUrl}
            alt={attachment.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <Paperclip size={18} className="text-[#5f6368]" />
        )}
      </div>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-[#202124]">
          {attachment.name}
        </span>

        <span className="block text-[11px] text-[#5f6368]">
          {formatSize(attachment.size)}
        </span>
      </span>

      <Download
        size={16}
        className="shrink-0 text-[#5f6368] group-hover:text-[#1a73e8]"
      />
    </a>
  );
}

export default function EmailThreadView({
  email,
  threadEmails,
  onBack,
  onReply,
  onForward,
  onArchive,
  onDelete,
  onSpam,
  onMarkUnread,
  onSnooze,
  onToggleStar,
}: EmailThreadViewProps) {
  const sortedMessages = useMemo(
    () =>
      [...threadEmails].sort((a, b) => {
        const aTime = new Date(a.date).getTime();
        const bTime = new Date(b.date).getTime();

        if (Number.isNaN(aTime) || Number.isNaN(bTime)) {
          return 0;
        }

        return aTime - bTime;
      }),
    [threadEmails]
  );

  const latestMessage =
    sortedMessages[sortedMessages.length - 1] ?? email;

  const [expandedIds, setExpandedIds] = useState<number[]>([
    latestMessage.id,
  ]);

  const [showMore, setShowMore] = useState(false);

  const toggleExpanded = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-white">
      <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#e5e7eb] bg-white px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            title="Back to inbox"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <ArrowLeft size={19} />
          </button>

          <span className="text-[14px] text-[#5f6368]">
            {sortedMessages.length}{" "}
            {sortedMessages.length === 1 ? "message" : "messages"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onArchive(email.id)}
            title="Archive"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <Archive size={18} />
          </button>

          <button
            onClick={() => onMarkUnread(email.id)}
            title="Mark unread"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <MailOpen size={18} />
          </button>

          <button
            onClick={() => onSnooze(email.id)}
            title="Snooze"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <Clock size={18} />
          </button>

          <button
            onClick={() => onSpam(email.id)}
            title="Report spam"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <ShieldAlert size={18} />
          </button>

          <button
            onClick={() => onDelete(email.id)}
            title="Delete"
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <Trash2 size={18} />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowMore((prev) => !prev)}
              title="More"
              className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
            >
              <MoreVertical size={18} />
            </button>

            {showMore && (
              <div className="absolute right-0 top-10 z-30 w-44 rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">
                <button
                  onClick={() => window.print()}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                >
                  <Printer size={15} />
                  Print
                </button>

                <button
                  onClick={() => onToggleStar(email.id)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                >
                  <Star size={15} />
                  Toggle star
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[900px] px-5 pb-12 pt-7">
        <h1 className="mb-6 break-words text-[22px] font-normal text-[#202124]">
          {email.subject || "(no subject)"}

          {sortedMessages.length > 1 && (
            <span className="ml-2 align-middle text-[13px] text-[#5f6368]">
              {sortedMessages.length}
            </span>
          )}
        </h1>

        <div className="overflow-hidden rounded-xl border border-[#dadce0]">
          {sortedMessages.map((message, index) => {
            const expanded = expandedIds.includes(message.id);
            const body = message.body ?? message.preview ?? "";
            const attachments = message.attachments ?? [];

            return (
              <article
                key={message.id}
                className={
                  index > 0 ? "border-t border-[#e5e7eb]" : ""
                }
              >
                <button
                  type="button"
                  onClick={() => toggleExpanded(message.id)}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-[#f8fafd]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d3e3fd] text-[14px] font-medium text-[#174ea6]">
                    {(message.sender || "?")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="text-[14px] font-semibold text-[#202124]">
                        {message.sender}
                      </span>

                      <span className="truncate text-[12px] text-[#5f6368]">
                        {message.email}
                      </span>
                    </div>

                    {!expanded && (
                      <p className="mt-1 truncate text-[12px] text-[#5f6368]">
                        {body}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0 text-[12px] text-[#5f6368]">
                    {formatDate(message.date)}
                  </span>

                  {expanded ? (
                    <ChevronUp
                      size={16}
                      className="shrink-0 text-[#5f6368]"
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      className="shrink-0 text-[#5f6368]"
                    />
                  )}
                </button>

                {expanded && (
                  <div className="pb-5 pl-[68px] pr-6">
                    <div className="mb-3 text-[12px] text-[#5f6368]">
                      to{" "}
                      {message.sender === "Me"
                        ? message.recipientEmail ?? "recipient"
                        : "me"}
                    </div>

                    <div className="whitespace-pre-wrap break-words text-[14px] leading-6 text-[#202124]">
                      {body}
                    </div>

                    {attachments.length > 0 && (
                      <div className="mt-5">
                        <p className="mb-3 text-[12px] font-medium text-[#5f6368]">
                          {attachments.length}{" "}
                          {attachments.length === 1
                            ? "attachment"
                            : "attachments"}
                        </p>

                        <div className="flex flex-wrap gap-3">
                          {attachments.map((attachment) => (
                            <AttachmentCard
                              key={attachment.id}
                              attachment={attachment}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        onClick={() => onReply(message)}
                        className="flex h-9 items-center gap-2 rounded-full border border-[#dadce0] px-4 text-[13px] font-medium text-[#444746] hover:bg-[#f8fafd]"
                      >
                        <Reply size={16} />
                        Reply
                      </button>

                      <button
                        onClick={() => onForward(message)}
                        className="flex h-9 items-center gap-2 rounded-full border border-[#dadce0] px-4 text-[13px] font-medium text-[#444746] hover:bg-[#f8fafd]"
                      >
                        <Forward size={16} />
                        Forward
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={() => onReply(latestMessage)}
            className="flex h-10 items-center gap-2 rounded-full border border-[#dadce0] px-5 text-[13px] font-medium text-[#444746] hover:bg-[#f8fafd]"
          >
            <Reply size={17} />
            Reply
          </button>

          <button
            onClick={() => onForward(latestMessage)}
            className="flex h-10 items-center gap-2 rounded-full border border-[#dadce0] px-5 text-[13px] font-medium text-[#444746] hover:bg-[#f8fafd]"
          >
            <Forward size={17} />
            Forward
          </button>
        </div>
      </main>
    </div>
  );
}
