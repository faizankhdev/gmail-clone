"use client";

import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  X,
  Archive,
  Trash2,
  Mail,
  MailOpen,
  ShieldAlert,
  Check,
  Keyboard,
} from "lucide-react";

import { emails, type Email, type EmailAttachment } from "@/constant/EmailData";
import EmailItem from "./EmailItem";
import EmailThreadView from "./EmailThreadView";
import ComposeEmail from "./ComposeEmail";

interface InboxProps {
  activeItem: string;
  onNavigate: (label: string) => void;
  searchQuery: string;
  labels: string[];
  labelAction: {
    id: number;
    type: "rename" | "delete";
    oldName: string;
    newName?: string;
  } | null;
}

type ExtendedEmail = Email & {
  recipient?: string;
  recipientEmail?: string;
  cc?: string;
  bcc?: string;
  hasAttachment?: boolean;
  body?: string;
  attachments?: EmailAttachment[];
  threadId?: string;
  labels?: string[];
  snoozedUntil?: string;
  starType?: string;
};

type DateFilter =
  | "Any time"
  | "Today"
  | "This week"
  | "This month";

const languages = [
  "English (US)",
  "English (UK)",
  "Urdu",
  "Hindi",
];

export default function Inbox({
  activeItem,
  searchQuery,
  labelAction,
  onNavigate,
}: InboxProps) {
  const [emailList, setEmailList] = useState<ExtendedEmail[]>(
    emails as ExtendedEmail[]
  );

  const [selectedEmail, setSelectedEmail] =
    useState<ExtendedEmail | null>(null);

  const [selectedEmails, setSelectedEmails] = useState<number[]>([]);
  const [composeOpen, setComposeOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<number | null>(null);
  const [composeTo, setComposeTo] = useState("");
  const [composeCc, setComposeCc] = useState("");
  const [composeBcc, setComposeBcc] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeMessage, setComposeMessage] = useState("");
  const [composeAttachments, setComposeAttachments] = useState<EmailAttachment[]>([]);
  const [composeThreadId, setComposeThreadId] = useState<string | null>(null);
  const [selectedThreadEmails, setSelectedThreadEmails] = useState<ExtendedEmail[]>([]);
  const [composeReturnItem, setComposeReturnItem] = useState("Inbox");
  const [emailsLoaded, setEmailsLoaded] = useState(false);
  const [conversationView, setConversationView] = useState(true);
  const [inboxType, setInboxType] = useState<
    "Default" | "Important first" | "Unread first" | "Starred first" | "Priority Inbox"
  >("Default");
  const [snoozeTargetIds, setSnoozeTargetIds] = useState<number[]>([]);
  const [showSnoozePicker, setShowSnoozePicker] = useState(false);
  const [customSnoozeDate, setCustomSnoozeDate] = useState("");

  const [dateFilter, setDateFilter] =
    useState<DateFilter>("Any time");

  const [hasAttachment, setHasAttachment] = useState(false);
  const [recipientFilter, setRecipientFilter] = useState("");
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [advancedQuery, setAdvancedQuery] = useState("");

  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showRecipientMenu, setShowRecipientMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  const [inputLanguage, setInputLanguage] = useState("English (US)");

  const [page, setPage] = useState(1);
  const [showPageSize, setShowPageSize] = useState(50);

  const isSent = activeItem === "Sent";

  useEffect(() => {
    const loadInboxSettings = () => {
      try {
        const saved = window.localStorage.getItem("gmail-clone-settings");
        if (!saved) return;
        const settings = JSON.parse(saved);
        setConversationView(settings.conversationView ?? true);
        setInboxType(settings.inboxType ?? "Default");
      } catch (error) {
        console.error("Unable to load inbox settings:", error);
      }
    };

    loadInboxSettings();
    window.addEventListener("gmail-clone-settings-updated", loadInboxSettings);
    window.addEventListener("storage", loadInboxSettings);
    return () => {
      window.removeEventListener("gmail-clone-settings-updated", loadInboxSettings);
      window.removeEventListener("storage", loadInboxSettings);
    };
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("gmail-emails");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setEmailList(parsed as ExtendedEmail[]);
        }
      }
    } catch (error) {
      console.error("Unable to load saved emails:", error);
    } finally {
      setEmailsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!emailsLoaded) return;

    try {
      window.localStorage.setItem(
        "gmail-emails",
        JSON.stringify(emailList)
      );
    } catch (error) {
      console.error("Unable to save emails:", error);
    }
  }, [emailList, emailsLoaded]);

  useEffect(() => {
    if (activeItem === "Compose") {
      setComposeReturnItem("Inbox");
      setComposeOpen(true);
      onNavigate("Inbox");
    }
  }, [activeItem, onNavigate]);

  useEffect(() => {
    setSelectedEmails([]);
    setSelectedEmail(null);
    setPage(1);
    setShowLanguageMenu(false);
    setShowMoreMenu(false);
  }, [activeItem]);

  useEffect(() => {
    if (!labelAction) return;

    if (labelAction.type === "rename" && labelAction.newName) {
      setEmailList((prev) =>
        prev.map((email) => ({
          ...email,
          labels: email.labels?.map((label) =>
            label === labelAction.oldName
              ? labelAction.newName!
              : label
          ),
        }))
      );
    }

    if (labelAction.type === "delete") {
      setEmailList((prev) =>
        prev.map((email) => ({
          ...email,
          labels: email.labels?.filter(
            (label) => label !== labelAction.oldName
          ),
        }))
      );
    }
  }, [labelAction?.id]);

  const updateEmail = (
    id: number,
    updates: Partial<ExtendedEmail>
  ) => {
    setEmailList((prev) =>
      prev.map((email) =>
        email.id === id ? { ...email, ...updates } : email
      )
    );

    setSelectedEmail((prev) =>
      prev?.id === id ? { ...prev, ...updates } : prev
    );
  };

  const handleEmailClick = (email: ExtendedEmail) => {
    if (email.folder === "draft") {
      setEditingDraftId(email.id);
      setComposeTo(email.recipientEmail ?? "");
      setComposeCc(email.cc ?? "");
      setComposeBcc(email.bcc ?? "");
      setComposeSubject(email.subject ?? "");
      setComposeMessage(email.body ?? email.preview ?? "");
      setComposeAttachments(email.attachments ?? []);
      setComposeThreadId(email.threadId ?? null);
      setComposeReturnItem("Drafts");
      setComposeOpen(true);
      return;
    }

    const threadId = email.threadId ?? `thread-${email.id}`;
    const threadMessages = conversationView
      ? emailList.filter((item) =>
          (item.threadId ?? `message-${item.id}`) === (email.threadId ?? `message-${email.id}`)
        )
      : [email];
    const normalizedMessages = threadMessages.length > 1
      ? threadMessages
      : [{ ...email, threadId }];

    if (!email.threadId) updateEmail(email.id, { isRead: true, threadId });
    else {
      setEmailList((prev) => prev.map((item) =>
        item.threadId === threadId ? { ...item, isRead: true } : item
      ));
    }

    setSelectedThreadEmails(normalizedMessages.map((item) => ({ ...item, isRead: true, threadId })));
    setSelectedEmail({ ...email, isRead: true, threadId });
  };

  const handleChangeStar = (id: number, starType: string | null) => {
    updateEmail(id, {
      isStarred: starType !== null,
      starType: starType ?? undefined,
    });
  };

  const handleToggleImportant = (id: number) => {
    const email = emailList.find((item) => item.id === id);
    if (!email) return;

    updateEmail(id, {
      isImportant: !email.isImportant,
    });
  };

  const handleArchive = (id: number) => {
    updateEmail(id, { folder: "archive" });

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleDelete = (id: number) => {
    updateEmail(id, { folder: "trash" });

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleSpam = (id: number) => {
    updateEmail(id, { folder: "spam" });

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleToggleRead = (id: number) => {
    const email = emailList.find((item) => item.id === id);
    if (!email) return;

    updateEmail(id, { isRead: !email.isRead });
  };

  const openSnoozePicker = (ids: number[]) => {
    setSnoozeTargetIds([...new Set(ids)]);
    setCustomSnoozeDate("");
    setShowSnoozePicker(true);
  };

  const applySnooze = (until: Date) => {
    if (Number.isNaN(until.getTime()) || until.getTime() <= Date.now()) {
      window.alert("Please choose a future date and time.");
      return;
    }

    const snoozedUntil = until.toISOString();
    setEmailList((prev) => prev.map((email) =>
      snoozeTargetIds.includes(email.id)
        ? { ...email, folder: "snoozed", snoozedUntil }
        : email
    ));
    setSelectedEmail(null);
    setSelectedThreadEmails([]);
    setSelectedEmails((prev) => prev.filter((id) => !snoozeTargetIds.includes(id)));
    setSnoozeTargetIds([]);
    setShowSnoozePicker(false);
  };

  const getSnoozeTime = (choice: "later" | "tomorrow" | "weekend") => {
    const now = new Date();
    const target = new Date(now);
    if (choice === "later") {
      target.setHours(18, 0, 0, 0);
      if (target <= now) {
        target.setDate(target.getDate() + 1);
        target.setHours(9, 0, 0, 0);
      }
    } else if (choice === "tomorrow") {
      target.setDate(target.getDate() + 1);
      target.setHours(9, 0, 0, 0);
    } else {
      const daysUntilSaturday = (6 - now.getDay() + 7) % 7 || 7;
      target.setDate(target.getDate() + daysUntilSaturday);
      target.setHours(9, 0, 0, 0);
    }
    return target;
  };

  useEffect(() => {
    if (!emailsLoaded) return;
    const checkSnoozedEmails = () => {
      const now = Date.now();
      setEmailList((prev) => {
        let changed = false;
        const next: ExtendedEmail[] = prev.map((email) => {
          if (email.folder === "snoozed" && email.snoozedUntil) {
            const wakeTime = new Date(email.snoozedUntil).getTime();
            if (!Number.isNaN(wakeTime) && wakeTime <= now) {
              changed = true;
              const { snoozedUntil: _removed, ...rest } = email;
              return { ...rest, folder: "inbox" as const };
            }
          }
          return email;
        });
        return changed ? next : prev;
      });
    };
    checkSnoozedEmails();
    const interval = window.setInterval(checkSnoozedEmails, 15000);
    return () => window.clearInterval(interval);
  }, [emailsLoaded]);

  const resetCompose = (destination = composeReturnItem) => {
    setComposeOpen(false);
    setEditingDraftId(null);
    setComposeTo("");
    setComposeCc("");
    setComposeBcc("");
    setComposeSubject("");
    setComposeAttachments([]);
    setComposeThreadId(null);
    setSelectedThreadEmails([]);
    setSelectedEmail(null);
    onNavigate(destination);
  };

  const makeEmailId = () =>
    Math.max(Date.now(), ...emailList.map((email) => email.id + 1));

  const saveDraft = () => {
    const recipientEmail = composeTo.trim();

    const draft: ExtendedEmail = {
      id: editingDraftId ?? makeEmailId(),
      sender: "Me",
      email: "me@gmail.com",
      recipient: recipientEmail.split("@")[0] ?? "",
      recipientEmail,
      cc: composeCc.trim(),
      bcc: composeBcc.trim(),
      subject: composeSubject.trim(),
      preview: composeMessage,
      body: composeMessage,
      attachments: composeAttachments,
      hasAttachment: composeAttachments.length > 0,
      threadId: composeThreadId ?? undefined,
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      folder: "draft",
    };

    setEmailList((prev) =>
      editingDraftId
        ? prev.map((item) =>
            item.id === editingDraftId
              ? { ...item, ...draft }
              : item
          )
        : [...prev, draft]
    );

    resetCompose();
  };

  const sendEmail = () => {
    const recipientEmail = composeTo.trim();

    if (!recipientEmail) {
      window.alert("Please enter a recipient.");
      return;
    }

    const sentId = editingDraftId ?? makeEmailId();
    const existingDraftThreadId = editingDraftId
      ? emailList.find((item) => item.id === editingDraftId)?.threadId
      : undefined;

    const sent: ExtendedEmail = {
      id: sentId,
      sender: "Me",
      email: "me@gmail.com",
      recipient: recipientEmail.split("@")[0] ?? "",
      recipientEmail,
      cc: composeCc.trim(),
      bcc: composeBcc.trim(),
      subject: composeSubject.trim(),
      preview: composeMessage,
      body: composeMessage,
      attachments: composeAttachments,
      hasAttachment: composeAttachments.length > 0,
      threadId: composeThreadId ?? existingDraftThreadId ?? `thread-${sentId}`,
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      folder: "sent",
    };

    setEmailList((prev) =>
      editingDraftId
        ? prev.map((item) =>
            item.id === editingDraftId
              ? { ...item, ...sent }
              : item
          )
        : [...prev, sent]
    );

    resetCompose("Sent");
  };

  const scheduleEmail = () => {
    const recipientEmail = composeTo.trim();

    if (!recipientEmail) {
      window.alert("Please enter a recipient.");
      return;
    }

    const scheduled: ExtendedEmail = {
      id: editingDraftId ?? makeEmailId(),
      sender: "Me",
      email: "me@gmail.com",
      recipient: recipientEmail.split("@")[0] ?? "",
      recipientEmail,
      cc: composeCc.trim(),
      bcc: composeBcc.trim(),
      subject: composeSubject.trim(),
      preview: composeMessage,
      body: composeMessage,
      attachments: composeAttachments,
      hasAttachment: composeAttachments.length > 0,
      threadId: composeThreadId ?? undefined,
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      folder: "scheduled",
    };

    setEmailList((prev) =>
      editingDraftId
        ? prev.map((item) =>
            item.id === editingDraftId
              ? { ...item, ...scheduled }
              : item
          )
        : [...prev, scheduled]
    );

    resetCompose("Scheduled");
  };

  const handleReply = (email: ExtendedEmail) => {
    const threadId = email.threadId ?? `thread-${email.id}`;
    updateEmail(email.id, { threadId });
    setComposeThreadId(threadId);
    setComposeAttachments([]);
    setComposeCc("");
    setComposeBcc("");
    setComposeTo(
      email.sender === "Me"
        ? email.recipientEmail ?? ""
        : email.email
    );

    setComposeSubject(
      email.subject.toLowerCase().startsWith("re:")
        ? email.subject
        : `Re: ${email.subject}`
    );

    setComposeMessage(
      `\n\nOn ${email.date}, ${email.sender} wrote:\n${email.body ?? email.preview}`
    );

    setComposeReturnItem(activeItem);
    setSelectedEmail(null);
    setEditingDraftId(null);
    setComposeOpen(true);
  };

  const handleForward = (email: ExtendedEmail) => {
    setComposeThreadId(null);
    setComposeAttachments([]);
    setComposeCc("");
    setComposeBcc("");
    setComposeTo("");

    setComposeSubject(
      email.subject.toLowerCase().startsWith("fwd:")
        ? email.subject
        : `Fwd: ${email.subject}`
    );

    setComposeMessage(
      `\n\n---------- Forwarded message ----------\nFrom: ${email.sender} <${email.email}>\nSubject: ${email.subject}\n\n${email.body ?? email.preview}`
    );

    setComposeReturnItem(activeItem);
    setSelectedEmail(null);
    setEditingDraftId(null);
    setComposeOpen(true);
  };

  const getFolder = (email: ExtendedEmail) => {
    switch (activeItem) {
      case "Inbox":
        return email.folder === "inbox";

      case "Sent":
        return email.folder === "sent";

      case "Drafts":
        return email.folder === "draft";

      case "Scheduled":
        return email.folder === "scheduled";

      case "Spam":
        return email.folder === "spam";

      case "Archive":
        return email.folder === "archive";

      case "Trash":
        return email.folder === "trash";

      case "Snoozed":
        return email.folder === "snoozed";

      case "Purchases":
        return email.folder === "purchase";

      case "Starred":
        return email.isStarred;

      case "Important":
        return email.isImportant === true;

      case "All Mail":
        return (
          email.folder !== "trash" &&
          email.folder !== "spam"
        );

      case "Manage labels":
      case "Manage subscriptions":
        return false;

      default:
        return email.labels?.includes(activeItem) ?? false;
    }
  };

  const isWithinDateFilter = (date: string) => {
    if (dateFilter === "Any time") return true;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return true;

    const now = new Date();

    if (dateFilter === "Today") {
      return parsedDate.toDateString() === now.toDateString();
    }

    const days = dateFilter === "This week" ? 7 : 30;

    const start = new Date(now);
    start.setDate(now.getDate() - days);

    return parsedDate >= start && parsedDate <= now;
  };

  const filteredEmails = useMemo(() => {
    let result = emailList.filter(getFolder);

    const query = isSent
      ? `${searchQuery} ${advancedQuery}`.trim().toLowerCase()
      : searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((email) =>
        [
          email.sender,
          email.email,
          email.recipient,
          email.recipientEmail,
          email.subject,
          email.preview,
          email.body,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query)
      );
    }

    if (isSent) {
      if (hasAttachment) {
        result = result.filter(
          (email) => email.hasAttachment === true
        );
      }

      if (recipientFilter) {
        result = result.filter(
          (email) =>
            email.recipient
              ?.toLowerCase()
              .includes(recipientFilter.toLowerCase()) ||
            email.recipientEmail
              ?.toLowerCase()
              .includes(recipientFilter.toLowerCase())
        );
      }

      result = result.filter((email) =>
        isWithinDateFilter(email.date)
      );
    }

    return result;
  }, [
    emailList,
    activeItem,
    searchQuery,
    advancedQuery,
    hasAttachment,
    recipientFilter,
    dateFilter,
  ]);

  const groupedEmails = useMemo(() => {
    const groups = new Map<string, ExtendedEmail[]>();

    filteredEmails.forEach((email) => {
      // Sent folder shows every sent message as its own row.
      // Other folders continue grouping messages by conversation thread.
      const key = isSent || !conversationView
        ? `message-${email.id}`
        : email.threadId ?? `message-${email.id}`;

      const current = groups.get(key) ?? [];
      current.push(email);
      groups.set(key, current);
    });

    const grouped = Array.from(groups.values()).map((messages) => {
      const sortedMessages = [...messages].sort((a, b) => {
        const aTime = new Date(a.date).getTime();
        const bTime = new Date(b.date).getTime();
        if (Number.isNaN(aTime) || Number.isNaN(bTime)) return 0;
        return aTime - bTime;
      });

      return {
        messages: sortedMessages,
        latest: sortedMessages[sortedMessages.length - 1],
      };
    });

    const getTime = (email: ExtendedEmail) => {
      const parsed = new Date(email.date).getTime();
      return Number.isNaN(parsed) ? email.id : parsed;
    };

    if (inboxType === "Important first") {
      grouped.sort((a, b) => Number(Boolean(b.latest.isImportant)) - Number(Boolean(a.latest.isImportant)) || getTime(b.latest) - getTime(a.latest));
    } else if (inboxType === "Unread first") {
      grouped.sort((a, b) => Number(!b.latest.isRead) - Number(!a.latest.isRead) || getTime(b.latest) - getTime(a.latest));
    } else if (inboxType === "Starred first") {
      grouped.sort((a, b) => Number(Boolean(b.latest.isStarred)) - Number(Boolean(a.latest.isStarred)) || getTime(b.latest) - getTime(a.latest));
    } else if (inboxType === "Priority Inbox") {
      const priority = (email: ExtendedEmail) =>
        Number(Boolean(email.isImportant)) * 4 +
        Number(!email.isRead) * 2 +
        Number(Boolean(email.isStarred));
      grouped.sort((a, b) => priority(b.latest) - priority(a.latest) || getTime(b.latest) - getTime(a.latest));
    } else {
      grouped.sort((a, b) => getTime(b.latest) - getTime(a.latest));
    }

    return grouped;
  }, [filteredEmails, isSent, conversationView, inboxType]);

  const totalPages = Math.max(
    1,
    Math.ceil(groupedEmails.length / showPageSize)
  );

  const startIndex = (page - 1) * showPageSize;

  const visibleThreads = isSent
    ? groupedEmails.slice(startIndex, startIndex + showPageSize)
    : groupedEmails;

  const visibleEmails = visibleThreads.map((thread) => thread.latest);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const allVisibleSelected =
    visibleThreads.length > 0 &&
    visibleThreads.every((thread) =>
      thread.messages.every((email) => selectedEmails.includes(email.id))
    );

  const selectedCount = selectedEmails.length;

  const handleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedEmails((prev) =>
        prev.filter(
          (id) =>
            !visibleThreads.some((thread) => thread.messages.some((email) => email.id === id))
        )
      );
    } else {
      setSelectedEmails((prev) => [
        ...new Set([
          ...prev,
          ...visibleThreads.flatMap((thread) => thread.messages.map((email) => email.id)),
        ]),
      ]);
    }
  };

  const handleBulkAction = (
    action: "archive" | "trash" | "read" | "unread" | "spam"
  ) => {
    setEmailList((prev) =>
      prev.map((email) => {
        if (!selectedEmails.includes(email.id)) return email;

        switch (action) {
          case "archive":
            return { ...email, folder: "archive" };

          case "trash":
            return { ...email, folder: "trash" };

          case "read":
            return { ...email, isRead: true };

          case "unread":
            return { ...email, isRead: false };

          case "spam":
            return { ...email, folder: "spam" };

          default:
            return email;
        }
      })
    );

    setSelectedEmails([]);
  };

  const clearFilters = () => {
    setAdvancedQuery("");
    setRecipientFilter("");
    setDateFilter("Any time");
    setHasAttachment(false);
    setPage(1);
  };

  const snoozeDialog = showSnoozePicker ? (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/20 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSnoozePicker(false); }}>
      <div className="w-full max-w-[360px] rounded-xl border border-[#dadce0] bg-white p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-medium text-[#202124]">Snooze until</h2>
          <button type="button" onClick={() => setShowSnoozePicker(false)} className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"><X size={17} /></button>
        </div>
        <div className="space-y-1">
          <button type="button" onClick={() => applySnooze(getSnoozeTime("later"))} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]">
            <span className="text-[13px] font-medium text-[#202124]">Later today</span><span className="text-[12px] text-[#5f6368]">6:00 PM</span>
          </button>
          <button type="button" onClick={() => applySnooze(getSnoozeTime("tomorrow"))} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]">
            <span className="text-[13px] font-medium text-[#202124]">Tomorrow</span><span className="text-[12px] text-[#5f6368]">9:00 AM</span>
          </button>
          <button type="button" onClick={() => applySnooze(getSnoozeTime("weekend"))} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]">
            <span className="text-[13px] font-medium text-[#202124]">This weekend</span><span className="text-[12px] text-[#5f6368]">Saturday, 9:00 AM</span>
          </button>
        </div>
        <div className="mt-3 border-t border-[#e5e7eb] pt-3">
          <label className="mb-2 block text-[12px] font-medium text-[#5f6368]">Pick date & time</label>
          <div className="flex gap-2">
            <input type="datetime-local" value={customSnoozeDate} min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} onChange={(event) => setCustomSnoozeDate(event.target.value)} className="h-9 min-w-0 flex-1 rounded-md border border-[#dadce0] px-2 text-[12px] text-[#202124] outline-none focus:border-[#1a73e8]" />
            <button type="button" disabled={!customSnoozeDate} onClick={() => applySnooze(new Date(customSnoozeDate))} className="rounded-full bg-[#0b57d0] px-4 text-[13px] font-medium text-white hover:bg-[#0842a0] disabled:cursor-not-allowed disabled:opacity-40">Save</button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  if (composeOpen || activeItem === "Compose") {
    return (
      <ComposeEmail
        to={composeTo}
        cc={composeCc}
        bcc={composeBcc}
        onCcChange={setComposeCc}
        onBccChange={setComposeBcc}
        subject={composeSubject}
        message={composeMessage}
        attachments={composeAttachments}
        onAttachmentsChange={setComposeAttachments}
        onToChange={setComposeTo}
        onSubjectChange={setComposeSubject}
        onMessageChange={setComposeMessage}
        onSend={sendEmail}
        onSchedule={scheduleEmail}
        onSaveDraft={saveDraft}
        onClose={saveDraft}
        onDiscard={() => {
          if (editingDraftId) {
            setEmailList((prev) =>
              prev.filter((item) => item.id !== editingDraftId)
            );
          }

          resetCompose();
        }}
      />
    );
  }

  if (selectedEmail) {
    return (
      <>
      <EmailThreadView
        key={selectedEmail.id}
        email={selectedEmail}
        threadEmails={selectedThreadEmails.length ? selectedThreadEmails : [selectedEmail]}
        onBack={() => {
          setSelectedEmail(null);
          setSelectedThreadEmails([]);
        }}
        onReply={handleReply}
        onForward={handleForward}
        onArchive={(id) => {
          const ids = selectedThreadEmails.map((item) => item.id);
          ids.forEach(handleArchive);
          if (!ids.length) handleArchive(id);
          setSelectedEmail(null);
          setSelectedThreadEmails([]);
        }}
        onDelete={(id) => {
          const ids = selectedThreadEmails.map((item) => item.id);
          ids.forEach(handleDelete);
          if (!ids.length) handleDelete(id);
          setSelectedEmail(null);
          setSelectedThreadEmails([]);
        }}
        onSpam={(id) => {
          const ids = selectedThreadEmails.map((item) => item.id);
          ids.forEach(handleSpam);
          if (!ids.length) handleSpam(id);
          setSelectedEmail(null);
          setSelectedThreadEmails([]);
        }}
        onMarkUnread={(id) => {
          const ids = selectedThreadEmails.map((item) => item.id);
          ids.forEach((messageId) => updateEmail(messageId, { isRead: false }));
          if (!ids.length) updateEmail(id, { isRead: false });
          setSelectedEmail(null);
          setSelectedThreadEmails([]);
        }}
        onSnooze={(id) => {
          const ids = selectedThreadEmails.map((item) => item.id);
          openSnoozePicker(ids.length ? ids : [id]);
        }}
        onToggleStar={() => handleChangeStar(selectedEmail.id, selectedEmail.isStarred ? null : "yellow-star")}
      />
      {snoozeDialog}
      </>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-white">

      {isSent && showAdvancedSearch && (
        <div className="border-b border-[#e5e7eb] px-5 py-4">
          <div className="flex max-w-[700px] flex-col gap-3">

            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-medium text-[#202124]">
                Advanced search
              </h2>

              <button
                onClick={() => setShowAdvancedSearch(false)}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <X size={18} />
              </button>
            </div>

            <input
              value={advancedQuery}
              onChange={(e) => setAdvancedQuery(e.target.value)}
              placeholder="Search emails, subjects, senders or recipients"
              className="h-10 rounded-md border border-[#dadce0] px-3 text-[14px] outline-none focus:border-[#1a73e8]"
            />

            <div className="flex flex-wrap items-center gap-3">

              <select
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value as DateFilter)
                }
                className="h-9 rounded-md border border-[#dadce0] px-3 text-[13px] outline-none"
              >
                <option>Any time</option>
                <option>Today</option>
                <option>This week</option>
                <option>This month</option>
              </select>

              <input
                value={recipientFilter}
                onChange={(e) => setRecipientFilter(e.target.value)}
                placeholder="Recipient"
                className="h-9 rounded-md border border-[#dadce0] px-3 text-[13px] outline-none"
              />

              <label className="flex items-center gap-2 text-[13px] text-[#444746]">
                <input
                  type="checkbox"
                  checked={hasAttachment}
                  onChange={(e) =>
                    setHasAttachment(e.target.checked)
                  }
                  className="accent-[#0b57d0]"
                />
                Has attachment
              </label>

            </div>

            <div className="flex justify-end gap-2">

              <button
                onClick={clearFilters}
                className="rounded-full px-4 py-2 text-[13px] text-[#1a73e8] hover:bg-[#f1f3f4]"
              >
                Clear
              </button>

              <button
                onClick={() => {
                  setPage(1);
                  setShowAdvancedSearch(false);
                }}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#0842a0]"
              >
                Search
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Top Toolbar */}

      <div className="flex min-h-[48px] items-center justify-between border-b border-[#e5e7eb] px-4">

        <div className="flex items-center gap-2">

          <button
            type="button"
            title="Select all"
            onClick={handleSelectAll}
            className="flex h-8 items-center rounded-full px-2 hover:bg-[#f1f3f4]"
          >
            <span
              className={`flex h-[16px] w-[16px] items-center justify-center rounded-[2px] border ${
                allVisibleSelected
                  ? "border-[#0b57d0] bg-[#0b57d0] text-white"
                  : "border-[#5f6368]"
              }`}
            >
              {allVisibleSelected && <Check size={13} />}
            </span>

            <ChevronDown size={12} className="ml-1 text-[#5f6368]" />
          </button>

          {selectedCount > 0 ? (
            <>
              <button
                title="Archive"
                onClick={() => handleBulkAction("archive")}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <Archive size={18} />
              </button>

              <button
                title="Delete"
                onClick={() => handleBulkAction("trash")}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <Trash2 size={18} />
              </button>

              <button
                title="Mark as read"
                onClick={() => handleBulkAction("read")}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <MailOpen size={18} />
              </button>

              <button
                title="Mark as unread"
                onClick={() => handleBulkAction("unread")}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <Mail size={18} />
              </button>

              <button
                title="Report spam"
                onClick={() => handleBulkAction("spam")}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <ShieldAlert size={18} />
              </button>

              <span className="ml-2 text-[13px] text-[#5f6368]">
                {selectedCount} selected
              </span>
            </>
          ) : (
            <>
              <button
                title="Refresh"
                onClick={() => {
                  setPage(1);
                  setSelectedEmails([]);
                }}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <RefreshCw size={18} />
              </button>

              <div className="relative">
                <button
                  title="More"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
                >
                  <MoreVertical size={18} />
                </button>

                {showMoreMenu && (
                  <div className="absolute left-0 top-10 z-30 w-48 rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">

                    <button
                      onClick={() => {
                        setEmailList((prev) =>
                          prev.map((email) =>
                            filteredEmails.some(
                              (item) => item.id === email.id
                            )
                              ? { ...email, isRead: true }
                              : email
                          )
                        );

                        setShowMoreMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                    >
                      Mark all as read
                    </button>

                    <button
                      onClick={() => {
                        setSelectedEmails([]);
                        setShowMoreMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                    >
                      Clear selection
                    </button>

                  </div>
                )}
              </div>
            </>
          )}

        </div>

        {/* Right Toolbar */}

        {isSent ? (
          <div className="flex items-center gap-3">

            <span className="text-[12px] text-[#5f6368]">
              {filteredEmails.length === 0
                ? "0"
                : `${startIndex + 1}–${Math.min(
                    startIndex + showPageSize,
                    filteredEmails.length
                  )}`}{" "}
              of {filteredEmails.length}
            </span>

            <button
              title="Previous page"
              disabled={page <= 1}
              onClick={() =>
                setPage((prev) => Math.max(1, prev - 1))
              }
              className="rounded-full p-1 text-[#5f6368] hover:bg-[#f1f3f4] disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              title="Next page"
              disabled={page >= totalPages}
              onClick={() =>
                setPage((prev) => Math.min(totalPages, prev + 1))
              }
              className="rounded-full p-1 text-[#5f6368] hover:bg-[#f1f3f4] disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>

            <select
              value={showPageSize}
              onChange={(e) => {
                setShowPageSize(Number(e.target.value));
                setPage(1);
              }}
              title="Emails per page"
              className="max-w-[65px] cursor-pointer bg-transparent text-[12px] text-[#5f6368] outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

          </div>
        ) : (
          <div className="relative">

            <button
              type="button"
              title="Input tools"
              onClick={() =>
                setShowLanguageMenu((prev) => !prev)
              }
              className="flex h-8 items-center gap-[3px] rounded px-1 text-[#5f6368] hover:bg-[#f1f3f4]"
            >
              <Keyboard size={16} strokeWidth={2} />
              <ChevronDown size={11} strokeWidth={2} />
            </button>

            {showLanguageMenu && (
              <div className="absolute right-0 top-9 z-50 w-[220px] rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">

                <p className="px-4 py-2 text-[12px] font-medium text-[#5f6368]">
                  Input tools
                </p>

                {languages.map((language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() => {
                      setInputLanguage(language);
                      setShowLanguageMenu(false);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-[13px] text-[#202124] hover:bg-[#f1f3f4]"
                  >
                    {language}

                    {inputLanguage === language && (
                      <Check
                        size={15}
                        className="text-[#0b57d0]"
                      />
                    )}
                  </button>
                ))}

              </div>
            )}

          </div>
        )}

      </div>

      {/* Sent Filters Only */}

      {isSent && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] px-3 py-3">

          <div className="relative">
            <button
              onClick={() => setShowDateMenu((prev) => !prev)}
              className={`flex h-9 items-center gap-2 rounded-xl border px-4 text-[13px] ${
                dateFilter !== "Any time"
                  ? "border-[#1a73e8] text-[#1a73e8]"
                  : "border-[#dadce0] text-[#444746]"
              }`}
            >
              {dateFilter}
              <ChevronDown size={15} />
            </button>

            {showDateMenu && (
              <div className="absolute left-0 top-11 z-30 w-40 rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">
                {(
                  ["Any time", "Today", "This week", "This month"] as DateFilter[]
                ).map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setDateFilter(item);
                      setPage(1);
                      setShowDateMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setHasAttachment((prev) => !prev);
              setPage(1);
            }}
            className={`h-9 rounded-xl border px-4 text-[13px] ${
              hasAttachment
                ? "border-[#1a73e8] text-[#1a73e8]"
                : "border-[#dadce0] text-[#444746]"
            }`}
          >
            {hasAttachment ? "Has attachment ✓" : "Has attachment"}
          </button>

          <div className="relative">
            <button
              onClick={() =>
                setShowRecipientMenu((prev) => !prev)
              }
              className="flex h-9 items-center gap-2 rounded-xl border border-[#dadce0] px-4 text-[13px] text-[#444746]"
            >
              To
              <ChevronDown size={15} />
            </button>

            {showRecipientMenu && (
              <div className="absolute left-0 top-11 z-30 w-56 rounded-md border border-[#dadce0] bg-white p-3 shadow-lg">

                <input
                  value={recipientFilter}
                  onChange={(e) => {
                    setRecipientFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Enter recipient"
                  className="h-9 w-full rounded border border-[#dadce0] px-3 text-[13px] outline-none focus:border-[#1a73e8]"
                />

                <button
                  onClick={() => setShowRecipientMenu(false)}
                  className="mt-2 w-full rounded-full bg-[#0b57d0] py-2 text-[13px] text-white"
                >
                  Apply
                </button>

              </div>
            )}
          </div>

          <button
            onClick={() =>
              setShowAdvancedSearch((prev) => !prev)
            }
            className="flex h-9 items-center gap-1 px-2 text-[14px] font-medium text-[#1a73e8] hover:underline"
          >
            Advanced search
            <Search size={15} />
          </button>

        </div>
      )}

      {/* Active Recipient Filter */}

      {isSent && recipientFilter && (
        <div className="flex items-center gap-2 px-4 py-2">
          <span className="text-[12px] text-[#5f6368]">
            Recipient: {recipientFilter}
          </span>

          <button
            onClick={() => setRecipientFilter("")}
            className="rounded-full p-1 hover:bg-[#f1f3f4]"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Email List */}

      <div>
        {visibleEmails.length > 0 ? (
          visibleThreads.map((thread) => {
            const email = thread.latest;
            return (
            <EmailItem
              key={email.id}
              sender={thread.messages.length > 1
                ? [...new Set(thread.messages.map((item) => item.sender))].join(", ")
                : email.sender}
              preview={email.preview}
              time={email.date}
              unread={!email.isRead}
              isStarred={email.isStarred}
              starType={email.starType}
              isImportant={email.isImportant}
              checked={thread.messages.every((item) => selectedEmails.includes(item.id))}
              onCheckedChange={(checked) => {
                const ids = thread.messages.map((item) => item.id);
                setSelectedEmails((prev) => checked
                  ? [...new Set([...prev, ...ids])]
                  : prev.filter((id) => !ids.includes(id))
                );
              }}
              subject={thread.messages.length > 1 ? `${email.subject} (${thread.messages.length})` : email.subject}
              onClick={() => handleEmailClick(email)}
              onChangeStar={(starType) => handleChangeStar(email.id, starType)}
              onToggleImportant={() =>
                handleToggleImportant(email.id)
              }
              onArchive={() => thread.messages.forEach((item) => handleArchive(item.id))}
              onDelete={() => thread.messages.forEach((item) => handleDelete(item.id))}
              onToggleRead={() => thread.messages.forEach((item) => handleToggleRead(item.id))}
              onSnooze={() => openSnoozePicker(thread.messages.map((item) => item.id))}
              onSpam={() => thread.messages.forEach((item) => handleSpam(item.id))}
            />
            );
          })
        ) : (
          <div className="flex min-h-[calc(100vh-150px)] items-start justify-center border-b border-[#e5e7eb] pt-5">
            <p className="text-[14px] font-normal text-[#202124]">
              No messages in {activeItem}.
            </p>
          </div>
        )}
      </div>
      {snoozeDialog}
    </div>
  );
}