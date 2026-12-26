"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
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
  LoaderCircle,
  AlertCircle,
  Download,
} from "lucide-react";

import {
  emails,
  type Email,
  type EmailAttachment,
} from "@/constant/EmailData";

import { useAuth } from "@/context/AuthContext";

import {
  getGmailMessages,
  getGmailMessageBody,
  getGmailHeader,
  sendGmailMessage,
} from "@/lib/gmail-api";

import EmailItem from "./EmailItem";
import EmailThreadView from "./EmailThreadView";
import ComposeEmail from "./ComposeEmail";

const EMAILS_STORAGE_VERSION = "2";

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
  gmailId?: string;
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

type GmailAction =
  | "archive"
  | "trash"
  | "spam"
  | "read"
  | "unread"
  | "star"
  | "unstar"
  | "important"
  | "unimportant";

const languages = [
  "English (US)",
  "English (UK)",
  "Urdu",
  "Hindi",
];

function getNumericId(id: string): number {
  let hash = 0;

  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }

  return hash || Date.now();
}

function getEmailAddress(value: string): string {
  const match = value.match(/<([^>]+)>/);
  return match?.[1]?.trim() ?? value.trim();
}

function getDisplayName(value: string): string {
  const match = value.match(/^"?([^"<]+)"?\s*</);
  return match?.[1]?.trim() ?? getEmailAddress(value);
}

function hasGmailAttachment(payload: any): boolean {
  if (!payload) return false;

  if (payload.filename && payload.body?.attachmentId) {
    return true;
  }

  return Array.isArray(payload.parts)
    ? payload.parts.some((part: any) =>
        hasGmailAttachment(part)
      )
    : false;
}

function mapGmailMessage(message: any): ExtendedEmail {
  const labels: string[] = message.labelIds ?? [];

  const from = getGmailHeader(message, "From") ?? "";
  const to = getGmailHeader(message, "To") ?? "";
  const cc = getGmailHeader(message, "Cc") ?? "";
  const bcc = getGmailHeader(message, "Bcc") ?? "";

  const subject =
    getGmailHeader(message, "Subject") ?? "(no subject)";

  const senderEmail = getEmailAddress(from);
  const senderName = getDisplayName(from);

  const recipientEmail = getEmailAddress(to);
  const recipientName = getDisplayName(to);

  const internalDate = message.internalDate
    ? new Date(Number(message.internalDate)).toISOString()
    : new Date().toISOString();

  const body = getGmailMessageBody(message) ?? "";

  const preview =
    message.snippet || body.replace(/\s+/g, " ").trim();

  let folder: Email["folder"] = "archive";

  if (labels.includes("SENT")) folder = "sent";
  else if (labels.includes("DRAFT")) folder = "draft";
  else if (labels.includes("SPAM")) folder = "spam";
  else if (labels.includes("TRASH")) folder = "trash";
  else if (labels.includes("INBOX")) folder = "inbox";

  return {
    id: getNumericId(message.id),
    gmailId: message.id,
    sender: senderName,
    email: senderEmail,
    recipient: recipientName,
    recipientEmail,
    cc,
    bcc,
    subject,
    preview: preview.slice(0, 500),
    body,
    threadId: message.threadId,
    labels,
    hasAttachment: hasGmailAttachment(message.payload),
    attachments: [],
    date: internalDate,
    isRead: !labels.includes("UNREAD"),
    isStarred: labels.includes("STARRED"),
    isImportant: labels.includes("IMPORTANT"),
    folder,
  };
}

function getGmailFolderOptions(
  activeItem: string
): {
  labelIds?: string[];
  query?: string;
} {
  switch (activeItem) {
    case "Inbox":
      return { labelIds: ["INBOX"] };

    case "Sent":
      return { labelIds: ["SENT"] };

    case "Drafts":
      return { labelIds: ["DRAFT"] };

    case "Spam":
      return { labelIds: ["SPAM"] };

    case "Trash":
      return { labelIds: ["TRASH"] };

    case "Starred":
      return { labelIds: ["STARRED"] };

    case "Important":
      return { labelIds: ["IMPORTANT"] };

    case "Archive":
      return {
        query:
          "-in:inbox -in:sent -in:drafts -in:spam -in:trash",
      };

    case "All Mail":
      return { query: "-in:spam -in:trash" };

    default:
      return {};
  }
}

/* GMAIL API REQUEST */

async function gmailRequest(
  accessToken: string,
  endpoint: string,
  body?: Record<string, unknown>
) {
  const response = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/${endpoint}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  if (!response.ok) {
    let message = "Gmail request failed.";

    try {
      const data = await response.json();
      message =
        data.error?.message ?? message;
    } catch {
      // Keep default error message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/* MODIFY GMAIL MESSAGE LABELS */

async function modifyGmailLabels(
  accessToken: string,
  gmailId: string,
  addLabelIds: string[] = [],
  removeLabelIds: string[] = []
) {
  return gmailRequest(
    accessToken,
    `messages/${encodeURIComponent(gmailId)}/modify`,
    {
      addLabelIds,
      removeLabelIds,
    }
  );
}

function downloadDummyEmailData(emailList: ExtendedEmail[]) {
  const dummyEmails = emailList.map((email, index) => ({
    id: index + 1,
    sender: `Example Sender ${index + 1}`,
    email: `sender${index + 1}@example.com`,
    recipient: "Example Recipient",
    recipientEmail: "recipient@example.com",
    cc: "",
    bcc: "",
    subject: `Example email subject ${index + 1}`,
    preview: "This is a dummy email preview.",
    body: "This is sample email content. No personal or account information is included.",
    attachments: [],
    hasAttachment: false,
    date: "2026-01-01T10:00:00.000Z",
    isRead: email.isRead,
    isStarred: email.isStarred,
    isImportant: email.isImportant ?? false,
    folder: email.folder,
  }));

  const blob = new Blob([JSON.stringify(dummyEmails, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "gmail-clone-dummy-data.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function Inbox({
  activeItem,
  searchQuery,
  labelAction,
  onNavigate,
}: InboxProps) {
  const { gmailAccessToken } = useAuth();

  const [emailList, setEmailList] = useState<ExtendedEmail[]>(
    emails as ExtendedEmail[]
  );

  const isSent = activeItem === "Sent";

  const [selectedEmail, setSelectedEmail] =
    useState<ExtendedEmail | null>(null);

  const [selectedEmails, setSelectedEmails] =
    useState<number[]>([]);

  const [composeOpen, setComposeOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] =
    useState<number | null>(null);

  const [composeTo, setComposeTo] = useState("");
  const [composeCc, setComposeCc] = useState("");
  const [composeBcc, setComposeBcc] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeMessage, setComposeMessage] = useState("");

  const [composeAttachments, setComposeAttachments] =
    useState<EmailAttachment[]>([]);

  const [composeThreadId, setComposeThreadId] =
    useState<string | null>(null);

  const [selectedThreadEmails, setSelectedThreadEmails] =
    useState<ExtendedEmail[]>([]);

  const [composeReturnItem, setComposeReturnItem] =
    useState("Inbox");

  const [emailsLoaded, setEmailsLoaded] = useState(false);
  const [conversationView, setConversationView] =
    useState(true);

  const [inboxType, setInboxType] = useState<
    | "Default"
    | "Important first"
    | "Unread first"
    | "Starred first"
    | "Priority Inbox"
  >("Default");

  const [snoozeTargetIds, setSnoozeTargetIds] =
    useState<number[]>([]);

  const [showSnoozePicker, setShowSnoozePicker] =
    useState(false);

  const [customSnoozeDate, setCustomSnoozeDate] =
    useState("");

  const [dateFilter, setDateFilter] =
    useState<DateFilter>("Any time");

  const [hasAttachment, setHasAttachment] =
    useState(false);

  const [recipientFilter, setRecipientFilter] =
    useState("");

  const [showAdvancedSearch, setShowAdvancedSearch] =
    useState(false);

  const [advancedQuery, setAdvancedQuery] =
    useState("");

  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showRecipientMenu, setShowRecipientMenu] =
    useState(false);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] =
    useState(false);

  const [inputLanguage, setInputLanguage] =
    useState("English (US)");

  const [page, setPage] = useState(1);
  const [showPageSize, setShowPageSize] = useState(50);

  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState("");
  const [gmailMode, setGmailMode] = useState(false);
  const [gmailRefreshKey, setGmailRefreshKey] = useState(0);

  const [sendingEmail, setSendingEmail] = useState(false);

  /* LOAD INBOX SETTINGS */

  useEffect(() => {
    const loadInboxSettings = () => {
      try {
        const saved = window.localStorage.getItem(
          "gmail-clone-settings"
        );

        if (!saved) return;

        const settings = JSON.parse(saved);

        setConversationView(
          settings.conversationView ?? true
        );

        setInboxType(settings.inboxType ?? "Default");
      } catch (error) {
        console.error(
          "Unable to load inbox settings:",
          error
        );
      }
    };

    loadInboxSettings();

    window.addEventListener(
      "gmail-clone-settings-updated",
      loadInboxSettings
    );

    window.addEventListener("storage", loadInboxSettings);

    return () => {
      window.removeEventListener(
        "gmail-clone-settings-updated",
        loadInboxSettings
      );

      window.removeEventListener("storage", loadInboxSettings);
    };
  }, []);

  /* LOAD LOCAL EMAILS */

  useEffect(() => {
    try {
      const savedVersion = window.localStorage.getItem(
        "gmail-emails-seed-version"
      );

      if (savedVersion === EMAILS_STORAGE_VERSION) {
        const saved = window.localStorage.getItem("gmail-emails");

        if (saved) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            setEmailList(parsed as ExtendedEmail[]);
          }
        }
      } else {
        window.localStorage.setItem(
          "gmail-emails-seed-version",
          EMAILS_STORAGE_VERSION
        );
      }
    } catch (error) {
      console.error("Unable to load saved emails:", error);
    } finally {
      setEmailsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!emailsLoaded || gmailMode) return;

    try {
      window.localStorage.setItem(
        "gmail-emails",
        JSON.stringify(emailList)
      );
    } catch (error) {
      console.error("Unable to save emails:", error);
    }
  }, [emailList, emailsLoaded, gmailMode]);

  /* FETCH GMAIL EMAILS */

  const fetchGmailEmails = useCallback(async () => {
    if (!gmailAccessToken) {
      setGmailMode(false);
      setGmailError("");
      return;
    }

    setGmailLoading(true);
    setGmailError("");

    try {
      const folderOptions =
        getGmailFolderOptions(activeItem);

      const queryParts: string[] = [];

      if (searchQuery.trim()) {
        queryParts.push(searchQuery.trim());
      }

      if (isSent && advancedQuery.trim()) {
        queryParts.push(advancedQuery.trim());
      }

      if (isSent && recipientFilter.trim()) {
        queryParts.push(`to:${recipientFilter.trim()}`);
      }

      if (isSent && hasAttachment) {
        queryParts.push("has:attachment");
      }

      if (isSent && dateFilter === "Today") {
        const today = new Date();

        const after = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );

        queryParts.push(
          `after:${Math.floor(after.getTime() / 1000)}`
        );
      }

      if (isSent && dateFilter === "This week") {
        const after = new Date();
        after.setDate(after.getDate() - 7);

        queryParts.push(
          `after:${Math.floor(after.getTime() / 1000)}`
        );
      }

      if (isSent && dateFilter === "This month") {
        const after = new Date();
        after.setDate(after.getDate() - 30);

        queryParts.push(
          `after:${Math.floor(after.getTime() / 1000)}`
        );
      }

      const response = await getGmailMessages(
        gmailAccessToken,
        {
          labelIds: folderOptions.labelIds,
          query: [
            folderOptions.query,
            ...queryParts,
          ]
            .filter(Boolean)
            .join(" "),
          maxResults: 100,
        }
      );

      const messages = (
        response.messages ?? []
      ).map(mapGmailMessage);

      setEmailList(messages);
      setGmailMode(true);
      setSelectedEmails([]);
      setPage(1);
    } catch (error) {
      console.error("Gmail loading error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to load Gmail messages.";

      setGmailError(message);
      setGmailMode(false);
    } finally {
      setGmailLoading(false);
    }
  }, [
    gmailAccessToken,
    activeItem,
    searchQuery,
    advancedQuery,
    recipientFilter,
    hasAttachment,
    dateFilter,
    isSent,
  ]);

  useEffect(() => {
    if (!emailsLoaded) return;

    if (!gmailAccessToken) {
      setGmailMode(false);
      return;
    }

    void fetchGmailEmails();
  }, [
    emailsLoaded,
    gmailAccessToken,
    fetchGmailEmails,
    gmailRefreshKey,
  ]);

  /* GMAIL ACTION HANDLER */

  const performGmailAction = async (
    id: number,
    action: GmailAction
  ) => {
    const email = emailList.find(
      (item) => item.id === id
    );

    if (!email) return;

    if (
      gmailMode &&
      gmailAccessToken &&
      email.gmailId
    ) {
      try {
        switch (action) {
          case "archive":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              [],
              ["INBOX"]
            );
            break;

          case "trash":
            await gmailRequest(
              gmailAccessToken,
              `messages/${encodeURIComponent(email.gmailId)}/trash`
            );
            break;

          case "spam":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              ["SPAM"],
              ["INBOX"]
            );
            break;

          case "read":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              [],
              ["UNREAD"]
            );
            break;

          case "unread":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              ["UNREAD"],
              []
            );
            break;

          case "star":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              ["STARRED"],
              []
            );
            break;

          case "unstar":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              [],
              ["STARRED"]
            );
            break;

          case "important":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              ["IMPORTANT"],
              []
            );
            break;

          case "unimportant":
            await modifyGmailLabels(
              gmailAccessToken,
              email.gmailId,
              [],
              ["IMPORTANT"]
            );
            break;
        }

        await fetchGmailEmails();
        return;
      } catch (error) {
        console.error("Gmail action failed:", error);

        setGmailError(
          error instanceof Error
            ? error.message
            : "Unable to update Gmail message."
        );

        return;
      }
    }

    /* LOCAL MODE FALLBACK */

    switch (action) {
      case "archive":
        updateEmail(id, { folder: "archive" });
        break;

      case "trash":
        updateEmail(id, { folder: "trash" });
        break;

      case "spam":
        updateEmail(id, { folder: "spam" });
        break;

      case "read":
        updateEmail(id, { isRead: true });
        break;

      case "unread":
        updateEmail(id, { isRead: false });
        break;

      case "star":
        updateEmail(id, {
          isStarred: true,
          starType: "yellow-star",
        });
        break;

      case "unstar":
        updateEmail(id, {
          isStarred: false,
          starType: undefined,
        });
        break;

      case "important":
        updateEmail(id, { isImportant: true });
        break;

      case "unimportant":
        updateEmail(id, { isImportant: false });
        break;
    }
  };

  /* COMPOSE NAVIGATION */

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

  /* LABEL ACTIONS */

  useEffect(() => {
    if (!labelAction) return;

    if (
      labelAction.type === "rename" &&
      labelAction.newName
    ) {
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

  /* UPDATE EMAIL */

  const updateEmail = (
    id: number,
    updates: Partial<ExtendedEmail>
  ) => {
    setEmailList((prev) =>
      prev.map((email) =>
        email.id === id
          ? { ...email, ...updates }
          : email
      )
    );

    setSelectedEmail((prev) =>
      prev?.id === id
        ? { ...prev, ...updates }
        : prev
    );
  };

  /* OPEN EMAIL */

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

    const threadId =
      email.threadId ?? `thread-${email.id}`;

    const threadMessages = conversationView
      ? emailList.filter(
          (item) =>
            (item.threadId ?? `message-${item.id}`) ===
            (email.threadId ?? `message-${email.id}`)
        )
      : [email];

    const normalizedMessages =
      threadMessages.length > 1
        ? threadMessages
        : [{ ...email, threadId }];

    if (!email.isRead) {
      void performGmailAction(email.id, "read");
    }

    if (!email.threadId) {
      updateEmail(email.id, {
        isRead: true,
        threadId,
      });
    } else {
      setEmailList((prev) =>
        prev.map((item) =>
          item.threadId === threadId
            ? { ...item, isRead: true }
            : item
        )
      );
    }

    setSelectedThreadEmails(
      normalizedMessages.map((item) => ({
        ...item,
        isRead: true,
        threadId,
      }))
    );

    setSelectedEmail({
      ...email,
      isRead: true,
      threadId,
    });
  };

  /* STAR / IMPORTANT */

  const handleChangeStar = (
    id: number,
    starType: string | null
  ) => {
    void performGmailAction(
      id,
      starType ? "star" : "unstar"
    );

    updateEmail(id, {
      isStarred: starType !== null,
      starType: starType ?? undefined,
    });
  };

  const handleToggleImportant = (id: number) => {
    const email = emailList.find(
      (item) => item.id === id
    );

    if (!email) return;

    void performGmailAction(
      id,
      email.isImportant ? "unimportant" : "important"
    );

    updateEmail(id, {
      isImportant: !email.isImportant,
    });
  };

  /* ARCHIVE / DELETE / SPAM */

  const handleArchive = (id: number) => {
    void performGmailAction(id, "archive");

    if (!gmailMode) {
      updateEmail(id, { folder: "archive" });
    }

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleDelete = (id: number) => {
    void performGmailAction(id, "trash");

    if (!gmailMode) {
      updateEmail(id, { folder: "trash" });
    }

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleSpam = (id: number) => {
    void performGmailAction(id, "spam");

    if (!gmailMode) {
      updateEmail(id, { folder: "spam" });
    }

    setSelectedEmails((prev) =>
      prev.filter((item) => item !== id)
    );
  };

  const handleToggleRead = (id: number) => {
    const email = emailList.find(
      (item) => item.id === id
    );

    if (!email) return;

    const nextRead = !email.isRead;

    void performGmailAction(
      id,
      nextRead ? "read" : "unread"
    );

    updateEmail(id, {
      isRead: nextRead,
    });
  };

  /* SNOOZE */

  const openSnoozePicker = (ids: number[]) => {
    setSnoozeTargetIds([...new Set(ids)]);
    setCustomSnoozeDate("");
    setShowSnoozePicker(true);
  };

  const applySnooze = (until: Date) => {
    if (
      Number.isNaN(until.getTime()) ||
      until.getTime() <= Date.now()
    ) {
      window.alert(
        "Please choose a future date and time."
      );
      return;
    }

    const snoozedUntil = until.toISOString();

    setEmailList((prev) =>
      prev.map((email) =>
        snoozeTargetIds.includes(email.id)
          ? {
              ...email,
              folder: "snoozed",
              snoozedUntil,
            }
          : email
      )
    );

    setSelectedEmail(null);
    setSelectedThreadEmails([]);

    setSelectedEmails((prev) =>
      prev.filter(
        (id) => !snoozeTargetIds.includes(id)
      )
    );

    setSnoozeTargetIds([]);
    setShowSnoozePicker(false);
  };

  const getSnoozeTime = (
    choice: "later" | "tomorrow" | "weekend"
  ) => {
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
      const daysUntilSaturday =
        (6 - now.getDay() + 7) % 7 || 7;

      target.setDate(
        target.getDate() + daysUntilSaturday
      );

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

        const next: ExtendedEmail[] = prev.map(
          (email) => {
            if (
              email.folder === "snoozed" &&
              email.snoozedUntil
            ) {
              const wakeTime = new Date(
                email.snoozedUntil
              ).getTime();

              if (
                !Number.isNaN(wakeTime) &&
                wakeTime <= now
              ) {
                changed = true;

                const {
                  snoozedUntil: _removed,
                  ...rest
                } = email;

                return {
                  ...rest,
                  folder: "inbox" as const,
                };
              }
            }

            return email;
          }
        );

        return changed ? next : prev;
      });
    };

    checkSnoozedEmails();

    const interval = window.setInterval(
      checkSnoozedEmails,
      15000
    );

    return () => window.clearInterval(interval);
  }, [emailsLoaded]);

  /* COMPOSE RESET */

  const resetCompose = (
    destination = composeReturnItem
  ) => {
    setComposeOpen(false);
    setEditingDraftId(null);
    setComposeTo("");
    setComposeCc("");
    setComposeBcc("");
    setComposeSubject("");
    setComposeMessage("");
    setComposeAttachments([]);
    setComposeThreadId(null);
    setSelectedThreadEmails([]);
    setSelectedEmail(null);

    onNavigate(destination);
  };

  const makeEmailId = () =>
    Math.max(
      Date.now(),
      ...emailList.map((email) => email.id + 1)
    );

  /* SAVE DRAFT */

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

  /* SEND EMAIL THROUGH GMAIL */

  const sendEmail = async () => {
    if (sendingEmail) return;

    const recipientEmail = composeTo.trim();

    if (!recipientEmail) {
      window.alert("Please enter a recipient.");
      return;
    }

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail);

    if (!validEmail) {
      window.alert("Please enter a valid email address.");
      return;
    }

    if (gmailMode && !gmailAccessToken) {
      window.alert(
        "Please reconnect your Gmail account before sending."
      );
      return;
    }

    setSendingEmail(true);

    try {
      if (gmailAccessToken && gmailMode) {
        await sendGmailMessage(gmailAccessToken, {
          to: recipientEmail,
          cc: composeCc.trim(),
          bcc: composeBcc.trim(),
          subject: composeSubject.trim() || "(no subject)",
          message: composeMessage,
          attachments: composeAttachments as any,
          threadId: composeThreadId ?? undefined,
        });

        resetCompose("Sent");
        setGmailRefreshKey((value) => value + 1);
        return;
      }

      /* LOCAL FALLBACK */

      const sent: ExtendedEmail = {
        id: editingDraftId ?? makeEmailId(),
        sender: "Me",
        email: "me@gmail.com",
        recipient: recipientEmail.split("@")[0] ?? "",
        recipientEmail,
        cc: composeCc.trim(),
        bcc: composeBcc.trim(),
        subject: composeSubject.trim() || "(no subject)",
        preview: composeMessage,
        body: composeMessage,
        attachments: composeAttachments,
        hasAttachment: composeAttachments.length > 0,
        threadId: composeThreadId ?? undefined,
        date: new Date().toISOString(),
        isRead: true,
        isStarred: false,
        folder: "sent",
      };

      setEmailList((prev) => [
        sent,
        ...prev.filter(
          (item) => item.id !== editingDraftId
        ),
      ]);

      resetCompose("Sent");
    } catch (error) {
      console.error("Email sending error:", error);

      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to send email."
      );
    } finally {
      setSendingEmail(false);
    }
  };

  /* SCHEDULE EMAIL */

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

  /* REPLY */

  const handleReply = (email: ExtendedEmail) => {
    const threadId =
      email.threadId ?? `thread-${email.id}`;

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
      `\n\nOn ${email.date}, ${email.sender} wrote:\n${
        email.body ?? email.preview
      }`
    );

    setComposeReturnItem(activeItem);
    setSelectedEmail(null);
    setEditingDraftId(null);
    setComposeOpen(true);
  };

  /* FORWARD */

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
      `\n\n---------- Forwarded message ----------\nFrom: ${email.sender} <${email.email}>\nSubject: ${email.subject}\n\n${
        email.body ?? email.preview
      }`
    );

    setComposeReturnItem(activeItem);
    setSelectedEmail(null);
    setEditingDraftId(null);
    setComposeOpen(true);
  };

  /* FOLDER FILTER */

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

  /* DATE FILTER */

  const isWithinDateFilter = (date: string) => {
    if (dateFilter === "Any time") return true;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return true;
    }

    const now = new Date();

    if (dateFilter === "Today") {
      return (
        parsedDate.toDateString() === now.toDateString()
      );
    }

    const days =
      dateFilter === "This week" ? 7 : 30;

    const start = new Date(now);
    start.setDate(now.getDate() - days);

    return parsedDate >= start && parsedDate <= now;
  };

  /* FILTER EMAILS */

  const filteredEmails = useMemo(() => {
    let result = emailList.filter(getFolder);

    const query = isSent
      ? `${searchQuery} ${advancedQuery}`
          .trim()
          .toLowerCase()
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
    isSent,
  ]);

  /* GROUP EMAILS */

  const groupedEmails = useMemo(() => {
    const groups = new Map<string, ExtendedEmail[]>();

    filteredEmails.forEach((email) => {
      const key =
        isSent || !conversationView
          ? `message-${email.id}`
          : email.threadId ?? `message-${email.id}`;

      const current = groups.get(key) ?? [];

      current.push(email);
      groups.set(key, current);
    });

    const grouped = Array.from(groups.values()).map(
      (messages) => {
        const sortedMessages = [...messages].sort(
          (a, b) => {
            const aTime = new Date(a.date).getTime();
            const bTime = new Date(b.date).getTime();

            if (
              Number.isNaN(aTime) ||
              Number.isNaN(bTime)
            ) {
              return 0;
            }

            return aTime - bTime;
          }
        );

        return {
          messages: sortedMessages,
          latest:
            sortedMessages[sortedMessages.length - 1],
        };
      }
    );

    const getTime = (email: ExtendedEmail) => {
      const parsed = new Date(email.date).getTime();

      return Number.isNaN(parsed)
        ? email.id
        : parsed;
    };

    if (inboxType === "Important first") {
      grouped.sort(
        (a, b) =>
          Number(Boolean(b.latest.isImportant)) -
            Number(Boolean(a.latest.isImportant)) ||
          getTime(b.latest) - getTime(a.latest)
      );
    } else if (inboxType === "Unread first") {
      grouped.sort(
        (a, b) =>
          Number(!b.latest.isRead) -
            Number(!a.latest.isRead) ||
          getTime(b.latest) - getTime(a.latest)
      );
    } else if (inboxType === "Starred first") {
      grouped.sort(
        (a, b) =>
          Number(Boolean(b.latest.isStarred)) -
            Number(Boolean(a.latest.isStarred)) ||
          getTime(b.latest) - getTime(a.latest)
      );
    } else if (inboxType === "Priority Inbox") {
      const priority = (email: ExtendedEmail) =>
        Number(Boolean(email.isImportant)) * 4 +
        Number(!email.isRead) * 2 +
        Number(Boolean(email.isStarred));

      grouped.sort(
        (a, b) =>
          priority(b.latest) - priority(a.latest) ||
          getTime(b.latest) - getTime(a.latest)
      );
    } else {
      grouped.sort(
        (a, b) =>
          getTime(b.latest) - getTime(a.latest)
      );
    }

    return grouped;
  }, [
    filteredEmails,
    isSent,
    conversationView,
    inboxType,
  ]);

  /* PAGINATION */

  const totalPages = Math.max(
    1,
    Math.ceil(groupedEmails.length / showPageSize)
  );

  const startIndex = (page - 1) * showPageSize;

  const visibleThreads = isSent
    ? groupedEmails.slice(
        startIndex,
        startIndex + showPageSize
      )
    : groupedEmails;

  const visibleEmails = visibleThreads.map(
    (thread) => thread.latest
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  /* SELECTION */

  const allVisibleSelected =
    visibleThreads.length > 0 &&
    visibleThreads.every((thread) =>
      thread.messages.every((email) =>
        selectedEmails.includes(email.id)
      )
    );

  const selectedCount = selectedEmails.length;

  const handleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedEmails((prev) =>
        prev.filter(
          (id) =>
            !visibleThreads.some((thread) =>
              thread.messages.some(
                (email) => email.id === id
              )
            )
        )
      );
    } else {
      setSelectedEmails((prev) => [
        ...new Set([
          ...prev,
          ...visibleThreads.flatMap((thread) =>
            thread.messages.map((email) => email.id)
          ),
        ]),
      ]);
    }
  };

  /* BULK ACTIONS */

  const handleBulkAction = async (
    action:
      | "archive"
      | "trash"
      | "read"
      | "unread"
      | "spam"
  ) => {
    const ids = [...selectedEmails];

    if (!ids.length) return;

    if (gmailMode && gmailAccessToken) {
      const gmailEmails = ids
        .map((id) =>
          emailList.find((email) => email.id === id)
        )
        .filter(
          (email): email is ExtendedEmail =>
            Boolean(email?.gmailId)
        );

      try {
        await Promise.all(
          gmailEmails.map((email) =>
            performGmailAction(email.id, action)
          )
        );

        setSelectedEmails([]);
        await fetchGmailEmails();
        return;
      } catch (error) {
        console.error("Bulk Gmail action failed:", error);

        setGmailError(
          error instanceof Error
            ? error.message
            : "Unable to update selected messages."
        );

        return;
      }
    }

    setEmailList((prev) =>
      prev.map((email) => {
        if (!ids.includes(email.id)) {
          return email;
        }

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

  /* SNOOZE DIALOG */

  const snoozeDialog = showSnoozePicker ? (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/20 p-3 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setShowSnoozePicker(false);
        }
      }}
    >
      <div className="w-full max-w-[360px] rounded-xl border border-[#dadce0] bg-white p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-medium text-[#202124]">
            Snooze until
          </h2>

          <button
            type="button"
            onClick={() => setShowSnoozePicker(false)}
            className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() =>
              applySnooze(getSnoozeTime("later"))
            }
            className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]"
          >
            <span className="text-[13px] font-medium text-[#202124]">
              Later today
            </span>
            <span className="text-[12px] text-[#5f6368]">
              6:00 PM
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              applySnooze(getSnoozeTime("tomorrow"))
            }
            className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]"
          >
            <span className="text-[13px] font-medium text-[#202124]">
              Tomorrow
            </span>
            <span className="text-[12px] text-[#5f6368]">
              9:00 AM
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              applySnooze(getSnoozeTime("weekend"))
            }
            className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#f1f3f4]"
          >
            <span className="text-[13px] font-medium text-[#202124]">
              This weekend
            </span>
            <span className="text-[12px] text-[#5f6368]">
              Saturday, 9:00 AM
            </span>
          </button>
        </div>

        <div className="mt-3 border-t border-[#e5e7eb] pt-3">
          <label className="mb-2 block text-[12px] font-medium text-[#5f6368]">
            Pick date & time
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="datetime-local"
              value={customSnoozeDate}
              min={new Date(
                Date.now() -
                  new Date().getTimezoneOffset() * 60000
              )
                .toISOString()
                .slice(0, 16)}
              onChange={(event) =>
                setCustomSnoozeDate(event.target.value)
              }
              className="h-9 min-w-0 flex-1 rounded-md border border-[#dadce0] px-2 text-[12px] text-[#202124] outline-none focus:border-[#1a73e8]"
            />

            <button
              type="button"
              disabled={!customSnoozeDate}
              onClick={() =>
                applySnooze(new Date(customSnoozeDate))
              }
              className="h-9 rounded-full bg-[#0b57d0] px-4 text-[13px] font-medium text-white hover:bg-[#0842a0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  /* COMPOSE VIEW */

  if (composeOpen || activeItem === "Compose") {
    return (
      <>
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
                prev.filter(
                  (item) => item.id !== editingDraftId
                )
              );
            }

            resetCompose();
          }}
        />

        {sendingEmail && (
          <div className="fixed bottom-4 right-4 z-[150] flex items-center gap-2 rounded-lg bg-[#202124] px-4 py-3 text-[13px] text-white shadow-lg">
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
            Sending email...
          </div>
        )}

        {snoozeDialog}
      </>
    );
  }

  /* EMAIL THREAD VIEW */

  if (selectedEmail) {
    return (
      <>
        <EmailThreadView
          key={selectedEmail.id}
          email={selectedEmail}
          threadEmails={
            selectedThreadEmails.length
              ? selectedThreadEmails
              : [selectedEmail]
          }
          onBack={() => {
            setSelectedEmail(null);
            setSelectedThreadEmails([]);
          }}
          onReply={handleReply}
          onForward={handleForward}
          onArchive={(id) => {
            const ids = selectedThreadEmails.map(
              (item) => item.id
            );

            ids.forEach(handleArchive);

            if (!ids.length) handleArchive(id);

            setSelectedEmail(null);
            setSelectedThreadEmails([]);
          }}
          onDelete={(id) => {
            const ids = selectedThreadEmails.map(
              (item) => item.id
            );

            ids.forEach(handleDelete);

            if (!ids.length) handleDelete(id);

            setSelectedEmail(null);
            setSelectedThreadEmails([]);
          }}
          onSpam={(id) => {
            const ids = selectedThreadEmails.map(
              (item) => item.id
            );

            ids.forEach(handleSpam);

            if (!ids.length) handleSpam(id);

            setSelectedEmail(null);
            setSelectedThreadEmails([]);
          }}
          onMarkUnread={(id) => {
            const ids = selectedThreadEmails.map(
              (item) => item.id
            );

            ids.forEach((messageId) => {
              void performGmailAction(messageId, "unread");
              updateEmail(messageId, { isRead: false });
            });

            if (!ids.length) {
              void performGmailAction(id, "unread");
              updateEmail(id, { isRead: false });
            }

            setSelectedEmail(null);
            setSelectedThreadEmails([]);
          }}
          onSnooze={(id) => {
            const ids = selectedThreadEmails.map(
              (item) => item.id
            );

            openSnoozePicker(
              ids.length ? ids : [id]
            );
          }}
          onToggleStar={() =>
            handleChangeStar(
              selectedEmail.id,
              selectedEmail.isStarred
                ? null
                : "yellow-star"
            )
          }
        />

        {snoozeDialog}
      </>
    );
  }

  /* MAIN INBOX */

  return (
    <div className="flex min-h-[calc(90dvh-30px)] min-w-0 w-full flex-1 flex-col overflow-x-hidden rounded-2xl border border-[#e5e7eb] bg-white">
      {gmailError && (
        <div className="flex w-full min-w-0 flex-wrap items-start justify-between gap-3 border-b border-[#f1c7c7] bg-[#fce8e6] px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-start gap-2 text-[13px] text-[#b3261e]">
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0"
            />
            <span className="min-w-0 break-words">
              {gmailError}
            </span>
          </div>

          {gmailAccessToken && (
            <button
              type="button"
              onClick={() =>
                setGmailRefreshKey((value) => value + 1)
              }
              className="shrink-0 text-[13px] font-medium text-[#b3261e] hover:underline"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {gmailMode && (
        <div className="flex min-w-0 items-start gap-2 border-b border-[#e5e7eb] bg-[#f8fafd] px-3 py-2 text-[12px] text-[#5f6368] sm:px-4">
          <Check
            size={14}
            className="mt-0.5 shrink-0 text-[#188038]"
          />
          <span>
            Showing messages from your connected Gmail account
          </span>
        </div>
      )}

      {/* ADVANCED SEARCH */}

      {isSent && showAdvancedSearch && (
        <div className="w-full min-w-0 border-b border-[#e5e7eb] px-3 py-4 sm:px-5">
          <div className="flex w-full max-w-[700px] flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-medium text-[#202124]">
                Advanced search
              </h2>

              <button
                type="button"
                onClick={() =>
                  setShowAdvancedSearch(false)
                }
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <X size={18} />
              </button>
            </div>

            <input
              value={advancedQuery}
              onChange={(event) =>
                setAdvancedQuery(event.target.value)
              }
              placeholder="Search emails, subjects, senders or recipients"
              className="h-10 w-full min-w-0 rounded-md border border-[#dadce0] px-3 text-[14px] outline-none focus:border-[#1a73e8]"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <select
                value={dateFilter}
                onChange={(event) =>
                  setDateFilter(
                    event.target.value as DateFilter
                  )
                }
                className="h-9 w-full rounded-md border border-[#dadce0] px-3 text-[13px] outline-none sm:w-auto"
              >
                <option>Any time</option>
                <option>Today</option>
                <option>This week</option>
                <option>This month</option>
              </select>

              <input
                value={recipientFilter}
                onChange={(event) =>
                  setRecipientFilter(event.target.value)
                }
                placeholder="Recipient"
                className="h-9 w-full min-w-0 rounded-md border border-[#dadce0] px-3 text-[13px] outline-none sm:w-auto"
              />

              <label className="flex items-center gap-2 text-[13px] text-[#444746]">
                <input
                  type="checkbox"
                  checked={hasAttachment}
                  onChange={(event) =>
                    setHasAttachment(event.target.checked)
                  }
                  className="accent-[#0b57d0]"
                />
                Has attachment
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full px-4 py-2 text-[13px] text-[#1a73e8] hover:bg-[#f1f3f4]"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setShowAdvancedSearch(false);

                  if (gmailAccessToken) {
                    setGmailRefreshKey(
                      (value) => value + 1
                    );
                  }
                }}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#0842a0]"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOOLBAR */}

      <div className="sticky top-0 z-20 flex min-h-[48px] w-full min-w-0 items-center justify-between gap-2 border-b border-[#e5e7eb] bg-white px-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            title="Select all"
            onClick={handleSelectAll}
            className="flex h-8 shrink-0 items-center rounded-full px-2 hover:bg-[#f1f3f4]"
          >
            <span
              className={`flex h-[16px] w-[16px] items-center justify-center rounded-[2px] border ${
                allVisibleSelected
                  ? "border-[#0b57d0] bg-[#0b57d0] text-white"
                  : "border-[#5f6368]"
              }`}
            >
              {allVisibleSelected && (
                <Check size={13} />
              )}
            </span>

            <ChevronDown
              size={12}
              className="ml-1 text-[#5f6368]"
            />
          </button>

          {selectedCount > 0 ? (
            <>
              <button
                title="Archive"
                onClick={() =>
                  void handleBulkAction("archive")
                }
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <Archive size={18} />
              </button>

              <button
                title="Delete"
                onClick={() =>
                  void handleBulkAction("trash")
                }
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <Trash2 size={18} />
              </button>

              <button
                title="Mark as read"
                onClick={() =>
                  void handleBulkAction("read")
                }
                className="hidden rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] sm:block"
              >
                <MailOpen size={18} />
              </button>

              <button
                title="Mark as unread"
                onClick={() =>
                  void handleBulkAction("unread")
                }
                className="hidden rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] sm:block"
              >
                <Mail size={18} />
              </button>

              <button
                title="Report spam"
                onClick={() =>
                  void handleBulkAction("spam")
                }
                className="hidden rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] sm:block"
              >
                <ShieldAlert size={18} />
              </button>

              <span className="hidden whitespace-nowrap text-[13px] text-[#5f6368] sm:ml-2 sm:block">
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

                  if (gmailAccessToken) {
                    setGmailRefreshKey(
                      (value) => value + 1
                    );
                  }
                }}
                disabled={gmailLoading}
                className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4] disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={
                    gmailLoading ? "animate-spin" : ""
                  }
                />
              </button>

              <div className="relative">
                <button
                  title="More"
                  onClick={() =>
                    setShowMoreMenu((prev) => !prev)
                  }
                  className="rounded-full p-2 text-[#5f6368] hover:bg-[#f1f3f4]"
                >
                  <MoreVertical size={18} />
                </button>

                {showMoreMenu && (
                  <div className="absolute left-0 top-10 z-30 w-48 rounded-md border border-[#dadce0] bg-white py-1 shadow-lg">
                    <button
                      onClick={async () => {
                        const unreadEmails =
                          filteredEmails.filter(
                            (email) => !email.isRead
                          );

                        if (gmailMode) {
                          await Promise.all(
                            unreadEmails.map((email) =>
                              performGmailAction(
                                email.id,
                                "read"
                              )
                            )
                          );

                          await fetchGmailEmails();
                        } else {
                          setEmailList((prev) =>
                            prev.map((email) =>
                              filteredEmails.some(
                                (item) =>
                                  item.id === email.id
                              )
                                ? {
                                    ...email,
                                    isRead: true,
                                  }
                                : email
                            )
                          );
                        }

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

                    <button
                      onClick={() => {
                        downloadDummyEmailData(emailList);
                        setShowMoreMenu(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px] hover:bg-[#f1f3f4]"
                    >
                      <Download size={15} />
                      Download dummy JSON
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {isSent ? (
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <span className="whitespace-nowrap text-[10px] text-[#5f6368] sm:text-[12px]">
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
                setPage((prev) =>
                  Math.min(totalPages, prev + 1)
                )
              }
              className="rounded-full p-1 text-[#5f6368] hover:bg-[#f1f3f4] disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>

            <select
              value={showPageSize}
              onChange={(event) => {
                setShowPageSize(Number(event.target.value));
                setPage(1);
              }}
              title="Emails per page"
              className="hidden max-w-[65px] cursor-pointer bg-transparent text-[12px] text-[#5f6368] outline-none sm:block"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        ) : (
          <div className="relative shrink-0">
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

      {/* SENT FILTERS */}

      {isSent && (
        <div className="flex w-full min-w-0 items-center gap-2 overflow-x-auto border-b border-[#e5e7eb] px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap">
          <div className="relative shrink-0">
            <button
              onClick={() =>
                setShowDateMenu((prev) => !prev)
              }
              className={`flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-[12px] sm:px-4 sm:text-[13px] ${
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
                  [
                    "Any time",
                    "Today",
                    "This week",
                    "This month",
                  ] as DateFilter[]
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
            className={`h-9 shrink-0 whitespace-nowrap rounded-xl border px-3 text-[12px] sm:px-4 sm:text-[13px] ${
              hasAttachment
                ? "border-[#1a73e8] text-[#1a73e8]"
                : "border-[#dadce0] text-[#444746]"
            }`}
          >
            {hasAttachment
              ? "Has attachment ✓"
              : "Has attachment"}
          </button>

          <div className="relative shrink-0">
            <button
              onClick={() =>
                setShowRecipientMenu((prev) => !prev)
              }
              className="flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-[#dadce0] px-3 text-[12px] text-[#444746] sm:px-4 sm:text-[13px]"
            >
              To
              <ChevronDown size={15} />
            </button>

            {showRecipientMenu && (
              <div className="absolute left-0 top-11 z-30 w-56 rounded-md border border-[#dadce0] bg-white p-3 shadow-lg">
                <input
                  value={recipientFilter}
                  onChange={(event) => {
                    setRecipientFilter(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Enter recipient"
                  className="h-9 w-full rounded border border-[#dadce0] px-3 text-[13px] outline-none focus:border-[#1a73e8]"
                />

                <button
                  onClick={() => {
                    setShowRecipientMenu(false);

                    if (gmailAccessToken) {
                      setGmailRefreshKey(
                        (value) => value + 1
                      );
                    }
                  }}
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
            className="flex h-9 shrink-0 items-center gap-1 whitespace-nowrap px-2 text-[12px] font-medium text-[#1a73e8] hover:underline sm:text-[14px]"
          >
            Advanced search
            <Search size={15} />
          </button>
        </div>
      )}

      {isSent && recipientFilter && (
        <div className="flex min-w-0 items-center gap-2 px-3 py-2 sm:px-4">
          <span className="min-w-0 truncate text-[12px] text-[#5f6368]">
            Recipient: {recipientFilter}
          </span>

          <button
            onClick={() => {
              setRecipientFilter("");

              if (gmailAccessToken) {
                setGmailRefreshKey(
                  (value) => value + 1
                );
              }
            }}
            className="shrink-0 rounded-full p-1 hover:bg-[#f1f3f4]"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* EMAIL LIST */}

      {gmailLoading ? (
        <div className="flex min-h-[220px] w-full items-center justify-center gap-3 px-3 text-center text-[13px] text-[#5f6368]">
          <LoaderCircle
            size={20}
            className="shrink-0 animate-spin text-[#1a73e8]"
          />
          Loading your Gmail messages...
        </div>
      ) : visibleEmails.length > 0 ? (
        <div className="w-full min-w-0 overflow-x-hidden">
          {visibleThreads.map((thread) => {
            const email = thread.latest;

            return (
              <EmailItem
                key={email.id}
                sender={
                  thread.messages.length > 1
                    ? [
                        ...new Set(
                          thread.messages.map(
                            (item) => item.sender
                          )
                        ),
                      ].join(", ")
                    : email.sender
                }
                preview={email.preview}
                time={email.date}
                unread={!email.isRead}
                isStarred={email.isStarred}
                starType={email.starType}
                isImportant={email.isImportant}
                checked={thread.messages.every((item) =>
                  selectedEmails.includes(item.id)
                )}
                onCheckedChange={(checked) => {
                  const ids = thread.messages.map(
                    (item) => item.id
                  );

                  setSelectedEmails((prev) =>
                    checked
                      ? [...new Set([...prev, ...ids])]
                      : prev.filter(
                          (id) => !ids.includes(id)
                        )
                  );
                }}
                subject={
                  thread.messages.length > 1
                    ? `${email.subject} (${thread.messages.length})`
                    : email.subject
                }
                onClick={() => handleEmailClick(email)}
                onChangeStar={(starType) =>
                  handleChangeStar(email.id, starType)
                }
                onToggleImportant={() =>
                  handleToggleImportant(email.id)
                }
                onArchive={() =>
                  thread.messages.forEach((item) =>
                    handleArchive(item.id)
                  )
                }
                onDelete={() =>
                  thread.messages.forEach((item) =>
                    handleDelete(item.id)
                  )
                }
                onToggleRead={() =>
                  thread.messages.forEach((item) =>
                    handleToggleRead(item.id)
                  )
                }
                onSnooze={() =>
                  openSnoozePicker(
                    thread.messages.map(
                      (item) => item.id
                    )
                  )
                }
                onSpam={() =>
                  thread.messages.forEach((item) =>
                    handleSpam(item.id)
                  )
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-[calc(100vh-150px)] w-full items-start justify-center border-b border-[#e5e7eb] px-3 pt-8 text-center">
          <p className="text-[14px] font-normal text-[#202124]">
            {gmailError
              ? "Unable to load messages."
              : `No messages in ${activeItem}.`}
          </p>
        </div>
      )}

      {snoozeDialog}
    </div>
  );
}