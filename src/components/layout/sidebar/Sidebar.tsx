
"use client";

import { useState } from "react";
import {
  Pencil,
  Inbox,
  Star,
  Clock,
  Send,
  File,
  ShoppingBag,
  ChevronDown,
  Plus,
  Tag,
  AlertCircle,
  CalendarClock,
  Mail,
  ShieldAlert,
  Trash2,
  Settings,
  Archive,
  ChevronUp,
  X,
  PencilLine,
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onExpand: () => void;
  activeItem: string;
  onSelect: (label: string) => void;
  labels: string[];
  onCreateLabel: (label: string) => void;
  onRenameLabel: (oldName: string, newName: string) => void;
  onDeleteLabel: (label: string) => void;
}

const menuItems = [
  { label: "Inbox", icon: Inbox, count: "275" },
  { label: "Starred", icon: Star },
  { label: "Snoozed", icon: Clock },
  { label: "Sent", icon: Send },
  { label: "Drafts", icon: File },
  { label: "Purchases", icon: ShoppingBag },
];

const moreItems = [
  { label: "Important", icon: AlertCircle },
  { label: "Scheduled", icon: CalendarClock },
  { label: "Archive", icon: Archive },
  { label: "All Mail", icon: Mail },
  { label: "Spam", icon: ShieldAlert },
  { label: "Trash", icon: Trash2 },
  { label: "Manage subscriptions", icon: Mail },
  { label: "Manage labels", icon: Settings },
  { label: "Create new label", icon: Plus },
];

export default function Sidebar({
  open,
  onExpand,
  activeItem,
  onSelect,
  labels,
  onCreateLabel,
  onRenameLabel,
  onDeleteLabel,
}: SidebarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [showLabelDialog, setShowLabelDialog] = useState(false);
  const [labelName, setLabelName] = useState("");
  const [labelError, setLabelError] = useState("");
  const [editingLabel, setEditingLabel] = useState<string | null>(null);

  const handleSelect = (label: string) => {
    if (!open) onExpand();
    onSelect(label);
  };

  const handleCreateClick = () => {
    if (!open) onExpand();

    setEditingLabel(null);
    setLabelName("");
    setLabelError("");
    setShowLabelDialog(true);
  };

  const handleRenameClick = (label: string) => {
    setEditingLabel(label);
    setLabelName(label);
    setLabelError("");
    setShowLabelDialog(true);
  };

  const closeDialog = () => {
    setShowLabelDialog(false);
    setLabelName("");
    setLabelError("");
    setEditingLabel(null);
  };

  const handleDialogSubmit = () => {
    const trimmedName = labelName.trim();

    if (!trimmedName) {
      setLabelError("Please enter a label name.");
      return;
    }

    const duplicate = labels.some(
      (label) =>
        label.toLowerCase() === trimmedName.toLowerCase() &&
        label !== editingLabel
    );

    if (duplicate) {
      setLabelError("This label already exists.");
      return;
    }

    if (editingLabel) {
      onRenameLabel(editingLabel, trimmedName);
    } else {
      onCreateLabel(trimmedName);
    }

    closeDialog();
  };

  const renderMenuItem = (
    item: {
      label: string;
      icon: typeof Inbox;
      count?: string;
    },
    index: number
  ) => {
    const Icon = item.icon;
    const isActive = activeItem === item.label;

    return (
      <button
        key={`${item.label}-${index}`}
        type="button"
        onClick={() => {
          if (item.label === "Create new label") {
            handleCreateClick();
            return;
          }

          handleSelect(item.label);
        }}
        title={!open ? item.label : undefined}
        className={`flex h-9 w-full cursor-pointer items-center rounded-r-full text-left transition-colors ${
          open ? "gap-4 pl-4 pr-6" : "justify-center px-0"
        } ${
          isActive
            ? "bg-[#d3e3fd] text-[#001d35]"
            : "text-[#444746] hover:bg-[#f2f6fc]"
        }`}
      >
        <Icon
          size={20}
          strokeWidth={isActive ? 2.2 : 1.8}
          className="shrink-0"
        />

        {open && (
          <>
            <span
              className={`min-w-0 flex-1 truncate text-[13px] ${
                isActive ? "font-bold" : "font-medium"
              }`}
            >
              {item.label}
            </span>

            {item.count && (
              <span className="text-[11px] font-semibold">
                {item.count}
              </span>
            )}
          </>
        )}
      </button>
    );
  };

  return (
    <>
      <aside
        onMouseEnter={() => {
          if (!open) onExpand();
        }}
        className={`min-h-[calc(100vh-64px)] shrink-0 bg-[#f8fafd] transition-all duration-200 ${
          open ? "w-[256px]" : "w-[72px]"
        }`}
      >
        <div className="px-2 pt-4">
          <button
            type="button"
            onClick={() => handleSelect("Compose")}
            className={`mb-4 flex h-[52px] cursor-pointer items-center rounded-2xl bg-[#c2e7ff] text-[#001d35] shadow-sm transition-colors hover:shadow-md ${
              open ? "w-[142px] gap-3 px-5" : "w-[52px] justify-center"
            }`}
            title={!open ? "Compose" : undefined}
          >
            <Pencil size={20} />

            {open && (
              <span className="text-[14px] font-medium">
                Compose
              </span>
            )}
          </button>

          <div className="flex flex-col gap-1">
            {menuItems.slice(0, 5).map((item, index) =>
              renderMenuItem(item, index)
            )}

            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`flex h-9 w-full cursor-pointer items-center rounded-r-full text-[#444746] transition-colors hover:bg-[#f2f6fc] ${
                open ? "gap-4 pl-4 pr-6" : "justify-center"
              }`}
              title={!open ? "More" : undefined}
            >
              {moreOpen ? (
                <ChevronUp size={20} />
              ) : (
                <ChevronDown size={20} />
              )}

              {open && (
                <span className="text-[13px] font-medium">
                  {moreOpen ? "Less" : "More"}
                </span>
              )}
            </button>

            {moreOpen &&
              menuItems.slice(5).map((item, index) =>
                renderMenuItem(item, index + 5)
              )}

            {moreOpen &&
              moreItems.map((item, index) =>
                renderMenuItem(item, index + 6)
              )}
          </div>

          {open && (
            <div className="mt-6 px-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#202124]">
                  Labels
                </span>

                <button
                  type="button"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
                  title="Create new label"
                  onClick={handleCreateClick}
                >
                  <Plus size={17} />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {labels.map((label) => (
                  <div
                    key={label}
                    className={`group flex h-8 w-full items-center rounded-r-full pr-1 ${
                      activeItem === label
                        ? "bg-[#d3e3fd] text-[#001d35]"
                        : "text-[#444746] hover:bg-[#f2f6fc]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(label)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-2 text-left"
                    >
                      <Tag size={18} className="shrink-0" />

                      <span className="min-w-0 flex-1 truncate text-[13px]">
                        {label}
                      </span>
                    </button>

                    <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        title="Rename label"
                        onClick={() => handleRenameClick(label)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-[#d3e3fd]"
                      >
                        <PencilLine size={14} />
                      </button>

                      <button
                        type="button"
                        title="Delete label"
                        onClick={() => {
                          if (window.confirm(`Delete "${label}" label?`)) {
                            onDeleteLabel(label);
                          }
                        }}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-[#d3e3fd]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleSelect("Manage labels")}
                  className="flex h-8 w-full cursor-pointer items-center gap-4 rounded-r-full px-2 text-[#444746] hover:bg-[#f2f6fc]"
                >
                  <Tag size={18} />
                  <span className="text-[13px]">
                    Manage labels
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {showLabelDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeDialog();
            }
          }}
        >
          <div className="w-full max-w-[400px] rounded-lg bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[18px] font-medium text-[#202124]">
                {editingLabel ? "Rename label" : "New label"}
              </h2>

              <button
                type="button"
                onClick={closeDialog}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
              >
                <X size={19} />
              </button>
            </div>

            <label
              htmlFor="new-label-name"
              className="mb-2 block text-[13px] text-[#5f6368]"
            >
              {editingLabel
                ? "Enter the new label name:"
                : "Please enter a new label name:"}
            </label>

            <input
              id="new-label-name"
              type="text"
              autoFocus
              value={labelName}
              onChange={(e) => {
                setLabelName(e.target.value);
                setLabelError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleDialogSubmit();
                }
              }}
              placeholder="Enter label name"
              className="h-10 w-full rounded border border-[#dadce0] px-3 text-[14px] text-[#202124] outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />

            {labelError && (
              <p className="mt-2 text-[12px] text-red-600">
                {labelError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-full px-4 py-2 text-[14px] font-medium text-[#1a73e8] hover:bg-[#f1f3f4]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDialogSubmit}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-[14px] font-medium text-white hover:bg-[#0842a0]"
              >
                {editingLabel ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
