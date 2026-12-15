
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
  const [activeItem, setActiveItem] = useState("Inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [labels, setLabels] = useState<string[]>([]);
  const [labelsLoaded, setLabelsLoaded] = useState(false);
  const [labelAction, setLabelAction] = useState<LabelAction>(null);

  const sidebarRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;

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
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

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
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafd]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#d3e3fd] border-t-[#0b57d0]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-white">
      <div ref={headerRef}>
        <Header
          onMenuToggle={() =>
            setSidebarOpen((previous) => !previous)
          }
          onSearchChange={setSearchQuery}
          user={user}
          onLogout={handleLogout}
        />
      </div>

      <div className="flex min-h-[calc(100vh-64px)]">
        <div ref={sidebarRef}>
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

        <main className="min-w-0 flex-1 overflow-x-hidden">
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

      <GeneralSettings />
    </div>
  );
}
