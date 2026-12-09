
"use client";

import { useState, type ElementType } from "react";
import Image from "next/image";
import {
  Pencil,
  Star,
  Clock,
  File,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Plus,
  Tag,
  AlertCircle,
  Archive,
  Trash2,
  Settings,
  Mail,
  ShieldAlert,
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onExpand: () => void;
  activeItem: string;
  onSelect: (label: string) => void;
}

const menuItems: {
  label: string;
  icon?: ElementType;
}[] = [
  { label: "Inbox" },
  { label: "Starred", icon: Star },
  { label: "Snoozed", icon: Clock },
  { label: "Sent" },
  { label: "Drafts", icon: File },
  { label: "Purchases", icon: ShoppingBag },
];

const moreItems: {
  label: string;
  icon: ElementType;
}[] = [
  { label: "Important", icon: AlertCircle },
  { label: "Scheduled", icon: Archive },
  { label: "All Mail", icon: Mail },
  { label: "Spam", icon: ShieldAlert },
  { label: "Trash", icon: Trash2 },
  { label: "Manage subscriptions", icon: Mail },
  { label: "Manage labels", icon: Settings },
  { label: "Create new label", icon: Plus },
];

const gmailFont =
  '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif';

export default function Sidebar({
  open,
  onExpand,
  activeItem,
  onSelect,
}: SidebarProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const handleSelect = (label: string) => {
    if (!open) onExpand();
    onSelect(label);
  };

  const renderMenuItem = (
    item: { label: string; icon?: ElementType },
    isActive: boolean
  ) => {
    const Icon = item.icon;

    const iconElement =
      item.label === "Inbox" || item.label === "Sent" ? (
        <Image
          src={
            item.label === "Inbox"
              ? "/images/sidebar-images/image1.png"
              : "/images/sidebar-images/image2.png"
          }
          alt={item.label}
          width={19}
          height={19}
          className="h-[19px] w-[19px] shrink-0 object-contain"
        />
      ) : (
        Icon && (
          <Icon
            size={19}
            strokeWidth={1.8}
            className="shrink-0"
          />
        )
      );

    return (
      <button
        key={item.label}
        type="button"
        title={!open ? item.label : undefined}
        onClick={(e) => {
          e.stopPropagation();
          handleSelect(item.label);
        }}
        style={{
          fontFamily: gmailFont,
          fontSize: "14px",
        }}
        className={`flex h-[32px] cursor-pointer items-center text-[#202124] transition-colors ${
          open
            ? `mr-3 w-[calc(100%-12px)] gap-5 rounded-l-none rounded-r-full px-5 ${
                isActive
                  ? "bg-[#d3e3fd] font-semibold hover:bg-[#c2dbff]"
                  : "hover:bg-[#e8eaed]"
              }`
            : "w-full justify-center"
        }`}
      >
        {open ? (
          iconElement
        ) : (
          <span
            className={`flex h-[32px] w-[36px] items-center justify-center rounded-full transition-colors ${
              isActive
                ? "bg-[#d3e3fd] hover:bg-[#c2dbff]"
                : "hover:bg-[#e8eaed]"
            }`}
          >
            {iconElement}
          </span>
        )}

        {open && (
          <span className="flex-1 whitespace-nowrap text-left text-[14px]">
            {item.label}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      onMouseEnter={() => {
        if (!open) onExpand();
      }}
      style={{
        fontFamily: gmailFont,
        fontSize: "14px",
      }}
      className={`min-h-[calc(100vh-64px)] shrink-0 overflow-hidden bg-[#f8fafd] transition-[width] duration-300 ease-in-out ${
        open ? "w-[256px]" : "w-[72px]"
      }`}
    >
      <div className="pt-3">
        <button
          type="button"
          title="Compose"
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          style={{
            fontFamily: gmailFont,
            fontSize: "14px",
          }}
          className={`mb-4 ml-2 flex h-[56px] cursor-pointer items-center rounded-[18px] bg-[#c2e7ff] text-[#001d35] hover:shadow-sm ${
            open
              ? "w-[140px] gap-4 px-5"
              : "w-[56px] justify-center"
          }`}
        >
          <Pencil size={21} strokeWidth={2.4} />

          {open && (
            <span className="whitespace-nowrap text-[14px] font-medium">
              Compose
            </span>
          )}
        </button>

        <nav className="flex flex-col gap-[2px]">
          {menuItems.map((item) =>
            renderMenuItem(item, activeItem === item.label)
          )}

          <button
            type="button"
            title={!open ? (moreOpen ? "Less" : "More") : undefined}
            onClick={(e) => {
              e.stopPropagation();

              if (!open) onExpand();

              setMoreOpen((prev) => !prev);
            }}
            style={{
              fontFamily: gmailFont,
              fontSize: "14px",
            }}
            className={`flex h-[32px] cursor-pointer items-center text-[#202124] transition-colors ${
              open
                ? "mr-3 w-[calc(100%-12px)] gap-5 rounded-l-none rounded-r-full px-5 hover:bg-[#e8eaed]"
                : "w-full justify-center"
            }`}
          >
            {open ? (
              moreOpen ? (
                <ChevronUp size={19} strokeWidth={1.8} />
              ) : (
                <ChevronDown size={19} strokeWidth={1.8} />
              )
            ) : (
              <span className="flex h-[32px] w-[36px] items-center justify-center rounded-full hover:bg-[#e8eaed]">
                {moreOpen ? (
                  <ChevronUp size={19} strokeWidth={1.8} />
                ) : (
                  <ChevronDown size={19} strokeWidth={1.8} />
                )}
              </span>
            )}

            {open && (
              <span className="text-left text-[14px]">
                {moreOpen ? "Less" : "More"}
              </span>
            )}
          </button>

          {moreOpen &&
            moreItems.map((item) =>
              renderMenuItem(item, activeItem === item.label)
            )}
        </nav>

        <div className="mt-7">
          <div
            className={`flex h-10 items-center ${
              open ? "justify-between px-4" : "justify-center"
            }`}
          >
            {open && (
              <span className="text-[16px] font-medium text-[#202124]">
                Labels
              </span>
            )}

            <button
              type="button"
              title="Create new label"
              onClick={(e) => e.stopPropagation()}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#444746] hover:bg-[#e5e7eb]"
            >
              {open ? <Plus size={20} /> : <Tag size={19} />}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
