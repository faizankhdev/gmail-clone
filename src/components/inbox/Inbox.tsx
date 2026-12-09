
"use client";

import { useState } from "react";
import {
  Inbox as InboxIcon,
  Tag,
  Users,
  Info,
} from "lucide-react";

import { emails, type Email } from "@/constant/EmailData";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import EmailItem from "./EmailItem";
import EmailView from "./EmailView";
import InboxToolbar from "./InboxToolbar";

const gmailFont = {
  fontFamily:
    '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif',
  fontSize: "14px",
};

const triggerStyle =
  "relative flex h-[56px] min-w-0 flex-1 items-center justify-start gap-4 rounded-none border-0 bg-transparent px-3 text-left text-[#5f6368] shadow-none hover:bg-[#f2f6fc] data-active:bg-transparent data-active:text-[#0b57d0] data-active:shadow-none after:absolute after:!bottom-0 after:left-0 after:right-0 after:z-10 after:h-[3px] after:rounded-t-full after:bg-[#0b57d0] after:opacity-0 data-active:after:opacity-100";

const titleStyle =
  "text-[14px] leading-5 font-medium";

const previewStyle =
  "block max-w-full truncate text-[12px] leading-[18px] font-normal text-[#5f6368]";

export default function Inbox() {
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  if (selectedEmail) {
    return (
      <EmailView
        email={selectedEmail}
        onBack={() => setSelectedEmail(null)}
      />
    );
  }

  return (
    <div className="w-full" style={gmailFont}>
      <Tabs defaultValue="primary" className="w-full gap-0">
        <InboxToolbar />

        <TabsList
          variant="line"
          className="!grid !h-[57px] !w-full !grid-cols-4 !gap-0 !rounded-none !border-b !border-[#e5e7eb] !bg-white !p-0"
        >
          <TabsTrigger
            value="primary"
            className={triggerStyle}
            style={gmailFont}
          >
            <InboxIcon size={16} strokeWidth={2} className="shrink-0" />
            <span className={titleStyle}>Primary</span>
          </TabsTrigger>

          <TabsTrigger
            value="promotions"
            className={triggerStyle}
            style={gmailFont}
          >
            <Tag size={16} strokeWidth={2} className="shrink-0" />

            <span className="flex min-w-0 flex-col items-start">
              <span className="text-[14px] leading-5 font-semibold">
                Promotions
              </span>

              <span className={previewStyle}>
                Meezan Bank — Your iPhone is...
              </span>
            </span>
          </TabsTrigger>

          <TabsTrigger
            value="social"
            className={triggerStyle}
            style={gmailFont}
          >
            <Users size={16} strokeWidth={2} className="shrink-0" />

            <span className="flex min-w-0 flex-col items-start">
              <span className="flex items-center gap-1.5">
                <span className={titleStyle}>Social</span>

                <span className="rounded-full bg-[#0b57d0] px-[6px] py-[1px] text-[11px] leading-[15px] font-medium text-white">
                  2 new
                </span>
              </span>

              <span className={previewStyle}>
                LinkedIn — Someone at The...
              </span>
            </span>
          </TabsTrigger>

          <TabsTrigger
            value="updates"
            className={triggerStyle}
            style={gmailFont}
          >
            <Info size={16} strokeWidth={2} className="shrink-0" />
            <span className={titleStyle}>Updates</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="primary" className="mt-0">
          {emails.map((email) => (
            <EmailItem
              key={email.id}
              sender={email.sender}
              subject={email.subject}
              preview={email.preview}
              time={email.date}
              unread={!email.isRead}
              onClick={() => setSelectedEmail(email)}
            />
          ))}
        </TabsContent>

        <TabsContent value="promotions" className="mt-0">
          <EmailItem
            sender="Meezan Bank"
            subject="Special offers for you"
            preview="Discover our latest promotions."
            time="10:15 AM"
            unread
          />
        </TabsContent>

        <TabsContent value="social" className="mt-0">
          <EmailItem
            sender="LinkedIn"
            subject="Someone viewed your profile"
            preview="See who is viewing your profile."
            time="9:20 AM"
            unread
          />
        </TabsContent>

        <TabsContent value="updates" className="mt-0">
          <EmailItem
            sender="Google"
            subject="Security alert"
            preview="Your account security information."
            time="Yesterday"
            unread
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
