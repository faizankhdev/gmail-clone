import emailData from "../data/emails.json";

export type EmailFolder =
  | "inbox"
  | "sent"
  | "draft"
  | "scheduled"
  | "spam"
  | "archive"
  | "trash"
  | "snoozed"
  | "purchase";

export interface EmailAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface Email {
  id: number;
  sender: string;
  email: string;
  recipient?: string;
  recipientEmail?: string;
  cc?: string;
  bcc?: string;
  subject: string;
  preview: string;
  body?: string;
  attachments?: EmailAttachment[];
  hasAttachment?: boolean;
  threadId?: string;
  labels?: string[];
  snoozedUntil?: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  isImportant?: boolean;
  folder: EmailFolder;
}

const emailFolders = [
  "inbox",
  "sent",
  "draft",
  "scheduled",
  "spam",
  "archive",
  "trash",
  "snoozed",
  "purchase",
] as const satisfies readonly EmailFolder[];

function isEmailFolder(value: unknown): value is EmailFolder {
  return (
    typeof value === "string" &&
    emailFolders.some((folder) => folder === value)
  );
}

export const emails: Email[] = emailData.map((email): Email => {
  const { folder, ...emailDetails } = email;

  if (!isEmailFolder(folder)) {
    throw new Error(`Invalid email folder in seed data: ${folder}`);
  }

  return { ...emailDetails, folder };
});
