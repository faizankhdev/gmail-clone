
"use client";

import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react";

import Header from "@/components/layout/header/Header";
import Sidebar from "@/components/layout/sidebar/Sidebar";
import Inbox from "@/components/inbox/Inbox";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("Inbox");

  const sidebarRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;

      const clickedInsideSidebar =
        sidebarRef.current?.contains(target);

      const clickedInsideHeader =
        headerRef.current?.contains(target);

      if (
        sidebarOpen &&
        !clickedInsideSidebar &&
        !clickedInsideHeader
      ) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-white">
      <div ref={headerRef} className="relative z-50">
        <Header
          onMenuToggle={() =>
            setSidebarOpen((prev) => !prev)
          }
        />
      </div>

      <div className="relative flex">
        <div ref={sidebarRef} className="relative z-30">
          <Sidebar
            open={sidebarOpen}
            onExpand={() => setSidebarOpen(true)}
            activeItem={activeItem}
            onSelect={setActiveItem}
          />
        </div>

        <main className="relative min-w-0 flex-1 bg-white p-0">
          {activeItem === "Inbox" ? <Inbox /> : children}
        </main>
      </div>
    </div>
  );
}
