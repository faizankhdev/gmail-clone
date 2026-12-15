
"use client";

import { useRef, useState } from "react";
import {
  Minimize2,
  Maximize2,
  X,
  ChevronDown,
  Type,
  Sparkles,
  Paperclip,
  Link2,
  Smile,
  HardDrive,
  Image,
  LockKeyhole,
  PenLine,
  MoreVertical,
  Trash2,
  FileText,
} from "lucide-react";

import type { EmailAttachment } from "@/constant/EmailData";

interface ComposeEmailProps {
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  message: string;
  attachments: EmailAttachment[];
  onToChange: (value: string) => void;
  onCcChange: (value: string) => void;
  onBccChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onAttachmentsChange: (value: EmailAttachment[]) => void;
  onSend: () => void;
  onSchedule: () => void;
  onSaveDraft: () => void;
  onClose: () => void;
  onDiscard: () => void;
}

export default function ComposeEmail({
  to,
  cc,
  bcc,
  subject,
  message,
  attachments,
  onToChange,
  onCcChange,
  onBccChange,
  onSubjectChange,
  onMessageChange,
  onAttachmentsChange,
  onSend,
  onSchedule,
  onSaveDraft,
  onClose,
  onDiscard,
}: ComposeEmailProps) {
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [showCc, setShowCc] = useState(Boolean(cc));
  const [showBcc, setShowBcc] = useState(Boolean(bcc));
  const [sendMenu, setSendMenu] = useState(false);
  const [showFormatting, setShowFormatting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    return `${(size / 1024).toFixed(1)} KB`;
  };

  const handleFiles = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setUploading(true);

    try {
      const newAttachments = await Promise.all(
        files.map(
          (file) =>
            new Promise<EmailAttachment | null>((resolve) => {
              if (file.size > 1024 * 1024) {
                window.alert(
                  `${file.name} is larger than 1 MB. Please choose a smaller file.`
                );
                resolve(null);
                return;
              }

              const reader = new FileReader();

              reader.onload = () => {
                resolve({
                  id: `${Date.now()}-${Math.random()
                    .toString(36)
                    .slice(2)}`,
                  name: file.name,
                  type: file.type || "application/octet-stream",
                  size: file.size,
                  dataUrl: String(reader.result),
                });
              };

              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            })
        )
      );

      const validAttachments = newAttachments.filter(
        (item): item is EmailAttachment => item !== null
      );

      onAttachmentsChange([
        ...attachments,
        ...validAttachments,
      ]);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    onAttachmentsChange(
      attachments.filter((item) => item.id !== id)
    );
  };

  if (minimized) {
    return (
      <div className="fixed bottom-0 right-5 z-[100] flex h-10 w-[300px] items-center justify-between rounded-t-lg bg-[#eaf1fb] px-4 shadow-[0_0_8px_rgba(0,0,0,0.2)]">
        <button
          onClick={() => setMinimized(false)}
          className="flex-1 text-left text-sm font-medium text-[#202124]"
        >
          New Message
        </button>

        <button
          onClick={() => setMinimized(false)}
          className="p-1 text-[#5f6368] hover:bg-[#dce5f2]"
        >
          <Maximize2 size={16} />
        </button>

        <button
          onClick={onClose}
          className="p-1 text-[#5f6368] hover:bg-[#dce5f2]"
        >
          <X size={17} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fixed bottom-2 right-2 z-[100] flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.25)] ${
        maximized
          ? "h-[calc(100vh-80px)] w-[min(900px,calc(100vw-24px))]"
          : "h-[480px] w-[510px] max-h-[calc(100vh-16px)] max-w-[calc(100vw-16px)]"
      }`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between bg-[#f2f6fc] px-4">
        <span className="text-sm font-semibold text-[#202124]">
          New Message
        </span>

        <div className="flex items-center gap-3 text-[#5f6368]">
          <button
            onClick={() => setMinimized(true)}
            title="Minimize"
            className="hover:text-black"
          >
            <Minimize2 size={15} />
          </button>

          <button
            onClick={() => setMaximized(!maximized)}
            title="Full screen"
            className="hover:text-black"
          >
            <Maximize2 size={16} />
          </button>

          <button
            onClick={onClose}
            title="Close"
            className="hover:text-black"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="shrink-0 px-4">
        <div className="flex min-h-10 items-center border-b border-[#e5e7eb] text-sm">
          <input
            value={to}
            onChange={(e) => onToChange(e.target.value)}
            placeholder="To"
            className="min-w-0 flex-1 bg-transparent py-2 text-[#202124] outline-none placeholder:text-[#777]"
          />

          <div className="flex gap-2 text-[#5f6368]">
            <button
              type="button"
              onClick={() => setShowCc((prev) => !prev)}
              className="hover:text-black"
            >
              Cc
            </button>

            <button
              type="button"
              onClick={() => setShowBcc((prev) => !prev)}
              className="hover:text-black"
            >
              Bcc
            </button>
          </div>
        </div>

        {showCc && (
          <input
            value={cc}
            onChange={(e) => onCcChange(e.target.value)}
            placeholder="Cc"
            className="h-9 w-full border-b border-[#e5e7eb] bg-transparent text-sm outline-none"
          />
        )}

        {showBcc && (
          <input
            value={bcc}
            onChange={(e) => onBccChange(e.target.value)}
            placeholder="Bcc"
            className="h-9 w-full border-b border-[#e5e7eb] bg-transparent text-sm outline-none"
          />
        )}

        <input
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Subject"
          className="h-10 w-full border-b border-[#e5e7eb] bg-transparent text-sm text-[#202124] outline-none placeholder:text-[#777]"
        />
      </div>

      <textarea
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        placeholder=""
        className="min-h-0 flex-1 resize-none bg-white px-4 py-3 text-sm text-[#202124] outline-none"
      />

      {attachments.length > 0 && (
        <div className="max-h-28 shrink-0 overflow-y-auto border-t border-[#e5e7eb] px-4 py-2">
          <div className="flex flex-wrap gap-2">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="flex max-w-full items-center gap-2 rounded-lg border border-[#dadce0] bg-[#f8fafd] px-2 py-2"
              >
                {file.type.startsWith("image/") ? (
                  <img
                    src={file.dataUrl}
                    alt={file.name}
                    className="h-9 w-9 rounded object-cover"
                  />
                ) : (
                  <FileText
                    size={22}
                    className="shrink-0 text-[#5f6368]"
                  />
                )}

                <div className="min-w-0">
                  <p className="max-w-[145px] truncate text-xs text-[#202124]">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-[#5f6368]">
                    {formatSize(file.size)}
                  </p>
                </div>

                <button
                  onClick={() => removeAttachment(file.id)}
                  title="Remove attachment"
                  className="rounded-full p-1 text-[#5f6368] hover:bg-[#e8eaed]"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showFormatting && (
        <div className="flex shrink-0 items-center gap-4 border-t border-[#e5e7eb] bg-[#f8fafd] px-4 py-2 text-sm text-[#5f6368]">
          <button className="font-bold">B</button>
          <button className="italic">I</button>
          <button className="underline">U</button>
          <button>A</button>
          <button>≡</button>
          <button>• List</button>
        </div>
      )}

      <div className="flex h-[50px] shrink-0 items-center justify-between px-4">
        <div className="flex items-center">
          <div className="relative flex">
            <button
              onClick={onSend}
              className="flex h-9 items-center rounded-l-full bg-[#0b57d0] px-5 text-sm font-medium text-white hover:bg-[#0842a0]"
            >
              Send
            </button>

            <button
              onClick={() => setSendMenu(!sendMenu)}
              className="flex h-9 items-center rounded-r-full border-l border-[#ffffff55] bg-[#0b57d0] px-2 text-white hover:bg-[#0842a0]"
            >
              <ChevronDown size={17} />
            </button>

            {sendMenu && (
              <div className="absolute bottom-11 left-0 z-50 w-44 rounded-md bg-white py-1 shadow-lg">
                <button
                  onClick={() => {
                    setSendMenu(false);
                    onSchedule();
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#202124] hover:bg-[#f1f3f4]"
                >
                  Schedule send
                </button>
              </div>
            )}
          </div>

          <div className="ml-3 flex items-center gap-3 text-[#5f6368]">
            <button
              title="Formatting options"
              onClick={() => setShowFormatting(!showFormatting)}
              className="hover:text-black"
            >
              <Type size={21} />
            </button>

            <button title="Writing help" className="hover:text-black">
              <Sparkles size={19} />
            </button>

            <button
              title="Attach files"
              onClick={() => fileRef.current?.click()}
              className="hover:text-black"
            >
              <Paperclip size={19} />
            </button>

            <input
              ref={fileRef}
              type="file"
              multiple
              onChange={handleFiles}
              className="hidden"
            />

            <button title="Insert link" className="hover:text-black">
              <Link2 size={19} />
            </button>

            <button title="Emoji" className="hover:text-black">
              <Smile size={19} />
            </button>

            <button title="Google Drive" className="hover:text-black">
              <HardDrive size={19} />
            </button>

            <button
              title="Insert image"
              onClick={() => fileRef.current?.click()}
              className="hover:text-black"
            >
              <Image size={19} />
            </button>

            <button title="Confidential mode" className="hover:text-black">
              <LockKeyhole size={18} />
            </button>

            <button title="Signature" className="hover:text-black">
              <PenLine size={18} />
            </button>

            <button title="More options" className="hover:text-black">
              <MoreVertical size={19} />
            </button>
          </div>
        </div>

        <button
          onClick={onDiscard}
          title="Discard draft"
          className="ml-2 text-[#5f6368] hover:text-black"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {uploading && (
        <div className="absolute bottom-[52px] left-4 text-xs text-[#5f6368]">
          Uploading attachments...
        </div>
      )}
    </div>
  );
}
