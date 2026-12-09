export interface Email {
  id: number;
  sender: string;
  email: string;
  subject: string;
  preview: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
}


export const emails: Email[] = [
  {
    id: 1,
    sender: "Google",
    email: "no-reply@google.com",
    subject: "Security alert",
    preview: "A new sign-in was detected on your Google Account.",
    date: "10:30 AM",
    isRead: false,
    isStarred: true,
  },
  {
    id: 2,
    sender: "YouTube",
    email: "no-reply@youtube.com",
    subject: "Your weekly summary",
    preview: "Here is what's happening on YouTube this week.",
    date: "Yesterday",
    isRead: true,
    isStarred: false,
  },
  {
    id: 3,
    sender: "GitHub",
    email: "noreply@github.com",
    subject: "New repository notification",
    preview: "There is a new update in your repository.",
    date: "Dec 8",
    isRead: false,
    isStarred: false,
  },
];