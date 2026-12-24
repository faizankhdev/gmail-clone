
"use client";

import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import Header from "@/components/layout/header/Header";
import Sidebar from "@/components/layout/sidebar/Sidebar";
import Inbox from "@/components/inbox/Inbox";
import GeneralSettings from "@/components/settings/GeneralSettings";

import { useAuth } from "@/context/AuthContext";

type LabelAction =
  | {
      id: number;
      type: "rename";
      oldName: string;
      newName: string;
    }
  | {
      id: number;
      type: "delete";
      oldName: string;
    }
  | null;

interface AppLayoutProps {
  children?: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const router = useRouter();

  const { user, loading, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [activeItem, setActiveItem] = useState("Inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [labels, setLabels] = useState<string[]>([]);
  const [labelsLoaded, setLabelsLoaded] = useState(false);
  const [labelAction, setLabelAction] = useState<LabelAction>(null);

  const sidebarRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const handleScreenChange = () => {
      const mobile = mediaQuery.matches;

      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };

    handleScreenChange();

    mediaQuery.addEventListener("change", handleScreenChange);

    return () => {
      mediaQuery.removeEventListener("change", handleScreenChange);
    };
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) {
      setLabels([]);
      setLabelsLoaded(false);
      return;
    }

    setLabelsLoaded(false);

    try {
      const savedLabels = localStorage.getItem(
        `gmail-custom-labels-${user.uid}`
      );

      setLabels(savedLabels ? JSON.parse(savedLabels) : []);
    } catch {
      setLabels([]);
    } finally {
      setLabelsLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (!user || !labelsLoaded) return;

    localStorage.setItem(
      `gmail-custom-labels-${user.uid}`,
      JSON.stringify(labels)
    );
  }, [labels, user, labelsLoaded]);

  useEffect(() => {
    if (!isMobile || !sidebarOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      const clickedInsideSidebar =
        sidebarRef.current?.contains(target);

      const clickedInsideHeader =
        headerRef.current?.contains(target);

      if (!clickedInsideSidebar && !clickedInsideHeader) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isMobile, sidebarOpen]);

  useEffect(() => {
    if (!isMobile || !sidebarOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMobile, sidebarOpen]);

  const handleCreateLabel = (label: string) => {
    const trimmedLabel = label.trim();

    if (!trimmedLabel) return;

    const alreadyExists = labels.some(
      (item) =>
        item.toLowerCase() === trimmedLabel.toLowerCase()
    );

    if (alreadyExists) return;

    setLabels((previous) => [...previous, trimmedLabel]);
    setActiveItem(trimmedLabel);

    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleRenameLabel = (
    oldName: string,
    newName: string
  ) => {
    const trimmedName = newName.trim();

    if (!trimmedName) return;

    const alreadyExists = labels.some(
      (item) =>
        item.toLowerCase() === trimmedName.toLowerCase() &&
        item !== oldName
    );

    if (alreadyExists) return;

    setLabels((previous) =>
      previous.map((item) =>
        item === oldName ? trimmedName : item
      )
    );

    setLabelAction({
      id: Date.now(),
      type: "rename",
      oldName,
      newName: trimmedName,
    });

    if (activeItem === oldName) {
      setActiveItem(trimmedName);
    }
  };

  const handleDeleteLabel = (label: string) => {
    setLabels((previous) =>
      previous.filter((item) => item !== label)
    );

    setLabelAction({
      id: Date.now(),
      type: "delete",
      oldName: label,
    });

    if (activeItem === label) {
      setActiveItem("Inbox");
    }
  };

  const handleNavigate = (label: string) => {
    setActiveItem(label);
    setSearchQuery("");

    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center overflow-hidden bg-[#f8fafd]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#d3e3fd] border-t-[#0b57d0]" />
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
      {/* HEADER */}

      <div
        ref={headerRef}
        className="relative z-50 w-full shrink-0"
      >
        <Header
          onMenuToggle={() =>
            setSidebarOpen((previous) => !previous)
          }
          onSearchChange={setSearchQuery}
          user={user}
          onLogout={handleLogout}
        />
      </div>

      {/* MAIN CONTENT */}

      <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        {/* MOBILE OVERLAY */}

        {isMobile && sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 cursor-default bg-black/30 md:hidden"
          />
        )}

        {/* SIDEBAR */}

        <div
          ref={sidebarRef}
          className={`z-40 h-full min-h-0 shrink-0 overflow-hidden bg-white transition-transform duration-200 ease-in-out ${
            isMobile
              ? `fixed bottom-0 left-0 top-[64px] w-[min(280px,85vw)] ${
                  sidebarOpen
                    ? "translate-x-0 shadow-xl"
                    : "-translate-x-full"
                }`
              : "relative"
          }`}
        >
          <Sidebar
            open={sidebarOpen}
            onExpand={() => setSidebarOpen(true)}
            activeItem={activeItem}
            onSelect={handleNavigate}
            labels={labels}
            onCreateLabel={handleCreateLabel}
            onRenameLabel={handleRenameLabel}
            onDeleteLabel={handleDeleteLabel}
          />
        </div>

        {/* INBOX */}

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-white">
          <Inbox
            key={user.uid}
            activeItem={activeItem}
            onNavigate={handleNavigate}
            searchQuery={searchQuery}
            labels={labels}
            labelAction={labelAction}
          />

          {children}
        </main>
      </div>

      {/* SETTINGS */}

      <GeneralSettings />
    </div>
  );
}
