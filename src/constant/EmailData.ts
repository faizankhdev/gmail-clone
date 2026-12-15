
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

export const emails: Email[] = [
  {
    id: 1,
    sender: "Google",
    email: "no-reply@google.com",
    subject: "Security alert",
    preview: "A new sign-in was detected on your Google Account.",
    body: "A new sign-in was detected on your Google Account. If this was you, no action is needed. If you do not recognize this activity, please secure your account.",
    date: "10:30 AM",
    isRead: false,
    isStarred: true,
    isImportant: true,
    folder: "inbox",
  },
  {
    id: 2,
    sender: "YouTube",
    email: "no-reply@youtube.com",
    subject: "Your weekly summary",
    preview: "Here is what's happening on YouTube this week.",
    body: "Here is your weekly YouTube summary. Check out the latest videos, channels, and updates.",
    date: "Yesterday",
    isRead: true,
    isStarred: false,
    folder: "inbox",
  },
  {
    id: 3,
    sender: "GitHub",
    email: "noreply@github.com",
    subject: "New repository notification",
    preview: "There is a new update in your repository.",
    body: "There is a new update in your repository. Visit GitHub to review the latest activity.",
    date: "Dec 8",
    isRead: false,
    isStarred: false,
    folder: "inbox",
  },
  {
    id: 7,
    sender: "Me",
    email: "me@gmail.com",
    recipient: "Complaints",
    recipientEmail: "complaints@meezanbank.com",
    subject: "Confirmation of ATM Card Delivery",
    preview:
      "Dear Meezan Bank Support Team, I am writing to inform you that I have successfully received my ATM card.",
    body:
      "Dear Meezan Bank Support Team,\n\nI am writing to inform you that I have successfully received my ATM card.\n\nThank you for your assistance.",
    date: "Dec 8",
    isRead: true,
    isStarred: false,
    folder: "sent",
  },
  {
    id: 8,
    sender: "Me",
    email: "me@gmail.com",
    recipient: "Complaints",
    recipientEmail: "complaints@meezanbank.com",
    subject: "Urgent Follow-up: ATM Card Returned",
    preview:
      "Request for Re-dispatch and Tracking ID. Dear Meezan Bank Support Team, My ATM card has not been delivered.",
    body:
      "Dear Meezan Bank Support Team,\n\nMy ATM card has not been delivered. I request you to please arrange re-dispatch and provide me with the tracking ID.\n\nThank you.",
    date: "Dec 1",
    isRead: true,
    isStarred: false,
    folder: "sent",
  },
  {
    id: 9,
    sender: "Me",
    email: "me@gmail.com",
    recipient: "Complaints",
    recipientEmail: "complaints@meezanbank.com",
    subject: "",
    preview: "Send me my ATM card tracking id",
    body: "Send me my ATM card tracking id",
    date: "Nov 27",
    isRead: true,
    isStarred: false,
    folder: "sent",
  },
];
