
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "firebase/auth";

import {
  Search,
  CircleHelp,
  X,
  LogOut,
  UserRound,
  Check,
  Settings2,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Video,
  Mail,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {
  DottedIcon,
  GeminiIcon,
  RangeIcon,
  SearchIcon,
  SettingIcon,
  ThreeLineIcon,
} from "@/constant/svg-icons/svg";

interface HeaderProps {
  onMenuToggle: () => void;
  onSearchChange: (value: string) => void;
  user: User;
  onLogout: () => void;
}

const gmailFont =
  '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif';

type Density = "Default" | "Comfortable" | "Compact";
type Theme = "Light" | "Dark" | "System";

type InboxType =
  | "Default"
  | "Important first"
  | "Unread first"
  | "Starred first"
  | "Priority Inbox";

type ReadingPane = "No split" | "Right of inbox" | "Below inbox";

interface GmailSettings {
  density?: Density;
  theme?: Theme;
  inboxType?: InboxType;
  readingPane?: ReadingPane;
  conversationView?: boolean;
}

const SETTINGS_KEY = "gmail-clone-settings";

const apps = [
  ["Gmail", "https://mail.google.com/", "M"],
  ["Drive", "https://drive.google.com/", "△"],
  ["Calendar", "https://calendar.google.com/", "31"],
  ["Meet", "https://meet.google.com/", "▣"],
  ["Docs", "https://docs.google.com/", "D"],
  ["Sheets", "https://sheets.google.com/", "▤"],
  ["Slides", "https://slides.google.com/", "▱"],
  ["Photos", "https://photos.google.com/", "✿"],
  ["YouTube", "https://youtube.com/", "▶"],
  ["Maps", "https://maps.google.com/", "⌖"],
  ["Gemini", "https://gemini.google.com/", "✦"],
  ["Account", "https://myaccount.google.com/", "●"],
];

export default function Header({
  onMenuToggle,
  onSearchChange,
  user,
  onLogout,
}: HeaderProps) {
  const { gmailAccessToken, connectGmail } = useAuth();

  const [search, setSearch] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [showGemini, setShowGemini] = useState(false);
  const [showApps, setShowApps] = useState(false);

  const [imageFailed, setImageFailed] = useState(false);

  const [connectingGmail, setConnectingGmail] = useState(false);
  const [gmailError, setGmailError] = useState("");

  const [advancedFrom, setAdvancedFrom] = useState("");
  const [advancedTo, setAdvancedTo] = useState("");
  const [advancedSubject, setAdvancedSubject] = useState("");
  const [advancedWords, setAdvancedWords] = useState("");
  const [advancedDate, setAdvancedDate] = useState("");
  const [advancedSize, setAdvancedSize] = useState("");

  const [density, setDensity] = useState<Density>("Default");
  const [theme, setTheme] = useState<Theme>("Light");
  const [inboxType, setInboxType] = useState<InboxType>("Default");
  const [readingPane, setReadingPane] =
    useState<ReadingPane>("No split");
  const [conversationView, setConversationView] = useState(true);

  // Prevent default settings from overwriting saved settings on first render.
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Load settings.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);

      if (saved) {
        const settings = JSON.parse(saved) as GmailSettings;

        setDensity(settings.density ?? "Default");
        setTheme(settings.theme ?? "Light");
        setInboxType(settings.inboxType ?? "Default");
        setReadingPane(settings.readingPane ?? "No split");
        setConversationView(settings.conversationView ?? true);
      }
    } catch (error) {
      console.error("Unable to load Gmail settings:", error);
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  // Save settings only after the saved settings have been loaded.
  useEffect(() => {
    if (!settingsLoaded) return;

    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          density,
          theme,
          inboxType,
          readingPane,
          conversationView,
        })
      );
    } catch (error) {
      console.error("Unable to save Gmail settings:", error);
    }
  }, [
    settingsLoaded,
    density,
    theme,
    inboxType,
    readingPane,
    conversationView,
  ]);

  // Reset avatar fallback when profile image changes.
  useEffect(() => {
    setImageFailed(false);
  }, [user.photoURL]);

  // Close all popups with Escape.
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setShowSettings(false);
      setShowAccountMenu(false);
      setShowHelp(false);
      setShowAdvancedSearch(false);
      setShowGemini(false);
      setShowApps(false);
      setShowMobileSearch(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const googleProvider = user.providerData.find(
    (provider) => provider.providerId === "google.com"
  );

  const profileImage =
    user.photoURL || googleProvider?.photoURL || null;

  const accountName =
    user.displayName ||
    googleProvider?.displayName ||
    user.email?.split("@")[0] ||
    "User";

  const initial = accountName.charAt(0).toUpperCase();

  const handleSearchChange = (value: string) => {
    setSearch(value);
    onSearchChange(value);
  };

  const clearSearch = () => {
    setSearch("");
    onSearchChange("");
  };

  const submitSearch = () => {
    onSearchChange(search.trim());
    setShowMobileSearch(false);
  };

  const closeMenus = () => {
    setShowSettings(false);
    setShowHelp(false);
    setShowAccountMenu(false);
    setShowAdvancedSearch(false);
    setShowGemini(false);
    setShowApps(false);
  };

  const openSettings = () => {
    closeMenus();
    setShowSettings(true);
  };

  const openHelp = () => {
    closeMenus();
    setShowHelp(true);
  };

  const openGemini = () => {
    closeMenus();
    setShowGemini(true);
  };

  const handleConnectGmail = async () => {
    if (connectingGmail || gmailAccessToken) return;

    setConnectingGmail(true);
    setGmailError("");

    try {
      await connectGmail();
    } catch (error) {
      console.error("Connect Gmail failed:", error);

      const code = (error as { code?: string }).code;

      if (code === "auth/popup-blocked") {
        setGmailError(
          "Popup blocked. Please allow popups for this site."
        );
      } else if (code === "auth/popup-closed-by-user") {
        setGmailError("Google connection was cancelled.");
      } else if (code === "auth/credential-already-in-use") {
        setGmailError(
          "This Google account is already connected to another account."
        );
      } else if (
        code === "auth/account-exists-with-different-credential"
      ) {
        setGmailError(
          "This Google account is already associated with another sign-in method."
        );
      } else {
        setGmailError(
          error instanceof Error
            ? error.message
            : "Unable to connect Gmail. Please try again."
        );
      }
    } finally {
      setConnectingGmail(false);
    }
  };

  const handleAdvancedSearch = () => {
    const parts = [
      advancedFrom && `from:${advancedFrom.trim()}`,
      advancedTo && `to:${advancedTo.trim()}`,
      advancedSubject && `subject:${advancedSubject.trim()}`,
      advancedWords.trim(),
      advancedDate && `newer_than:${advancedDate}`,
      advancedSize &&
        Number(advancedSize) > 0 &&
        `larger:${advancedSize}M`,
    ].filter(Boolean);

    handleSearchChange(parts.join(" "));
    setShowAdvancedSearch(false);
    setShowMobileSearch(false);
  };

  const ProfileAvatar = ({ size }: { size: string }) => (
    <div
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0b78c5] font-medium text-white`}
    >
      {profileImage && !imageFailed ? (
        <img
          src={profileImage}
          alt="Google profile"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );

  const SettingRadio = ({
    selected,
    onClick,
    children,
  }: {
    selected: boolean;
    onClick: () => void;
    children: ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-[#e8eaed]"
    >
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
          selected ? "border-[#0b57d0]" : "border-[#747775]"
        }`}
      >
        {selected && (
          <span className="h-2.5 w-2.5 rounded-full bg-[#0b57d0]" />
        )}
      </span>

      <span className="text-[13px] text-[#3c4043]">
        {children}
      </span>
    </button>
  );

  const SettingSection = ({
    title,
    children,
  }: {
    title: string;
    children: ReactNode;
  }) => (
    <section className="border-b border-[#dadce0] py-5">
      <h3 className="mb-3 text-[14px] font-medium text-[#202124]">
        {title}
      </h3>
      {children}
    </section>
  );

  return (
    <header
      style={{ fontFamily: gmailFont, fontSize: "14px" }}
      className="sticky top-0 z-50 w-full shrink-0 bg-[#f8fafd]"
    >
      {/* Main Header */}
      <div className="relative flex h-16 w-full items-center gap-1 px-1 sm:px-4">
        {/* Logo and Menu */}
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:w-[240px] sm:gap-1">
          <button
            type="button"
            onClick={onMenuToggle}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4]"
            aria-label="Menu"
          >
            {ThreeLineIcon}
          </button>

          <button
            type="button"
            className="min-w-0 cursor-pointer"
            aria-label="Gmail home"
          >
            <Image
              src="/images/header-images/image1.webp"
              alt="Gmail"
              width={218}
              height={80}
              priority
              className="ml-1 h-auto w-[82px] object-contain sm:w-[105px]"
            />
          </button>
        </div>

        {/* Desktop Search */}
        <div className="hidden max-w-[710px] flex-1 md:block">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="flex h-[48px] items-center rounded-full bg-[#e2eaed] px-3 transition focus-within:bg-white focus-within:shadow-md"
          >
            {SearchIcon}

            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              placeholder="Search mail"
              aria-label="Search mail"
              style={{ fontFamily: gmailFont }}
              className="ml-5 h-full w-full min-w-0 bg-transparent text-[16px] text-[#202124] outline-none placeholder:text-[#5f6368]"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="mr-2 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-200"
                aria-label="Clear search"
              >
                <X size={19} />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                closeMenus();
                setShowAdvancedSearch(true);
              }}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-800 hover:bg-[#e5e7eb]"
              aria-label="Advanced search"
              title="Show search options"
            >
              {RangeIcon}
            </button>
          </form>
        </div>

        {/* Mobile Search Button */}
        <button
          type="button"
          onClick={() => {
            closeMenus();
            setShowMobileSearch((previous) => !previous);
          }}
          className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4] md:hidden"
          aria-label="Search"
        >
          <Search size={21} />
        </button>

        {/* Header Actions */}
        <div className="ml-1 flex shrink-0 items-center gap-0.5 sm:ml-7 sm:gap-2">
          {/* Help */}
          <button
            type="button"
            onClick={openHelp}
            className={`hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors sm:flex ${
              showHelp
                ? "bg-[#e8eaed] text-[#0b57d0]"
                : "text-black hover:bg-[#f1f3f4]"
            }`}
            aria-label="Help"
            title="Help"
          >
            <CircleHelp size={22} strokeWidth={1.8} />
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={openSettings}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              showSettings
                ? "bg-[#e8eaed]"
                : "text-gray-700 hover:bg-[#f1f3f4]"
            }`}
            aria-label="Settings"
            title="Settings"
          >
            {SettingIcon}
          </button>

          {/* Gemini */}
          <div className="group relative hidden sm:block">
            <button
              type="button"
              onClick={openGemini}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                showGemini
                  ? "bg-[#d2e3fc]"
                  : "bg-transparent group-hover:bg-[#d2e3fc]"
              }`}
              aria-label="Try Gemini"
              aria-expanded={showGemini}
            >
              {GeminiIcon}
            </button>

            <span className="pointer-events-none absolute left-1/2 top-[48px] z-[90] -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#303134] px-2.5 py-1.5 text-[12px] text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              Try Gemini
            </span>
          </div>

          {/* Upgrade */}
          <button
            type="button"
            style={{ fontFamily: gmailFont, fontSize: "14px" }}
            className="hidden h-[40px] cursor-pointer rounded-full bg-[#dce8ff] px-6 font-medium text-[#202124] transition hover:bg-[#c9dcff] sm:block"
          >
            Upgrade
          </button>

          {/* Google Apps */}
          <button
            type="button"
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4] sm:flex"
            onClick={() => {
              closeMenus();
              setShowApps(true);
            }}
            aria-label="Google Apps"
            title="Google apps"
          >
            {DottedIcon}
          </button>

          {/* Account */}
          <div className="relative ml-1">
            <button
              type="button"
              onClick={() => {
                closeMenus();
                setGmailError("");
                setShowAccountMenu(true);
              }}
              className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:ring-4 hover:ring-[#e8f0fe]"
              aria-label="Google Account"
              title={user.email ?? "Account"}
            >
              <ProfileAvatar size="h-[36px] w-[36px] text-[16px]" />
            </button>

            {showAccountMenu && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-[80] cursor-default bg-transparent"
                  onClick={() => setShowAccountMenu(false)}
                  aria-label="Close account menu"
                />

                <div className="absolute right-0 top-12 z-[100] w-[min(310px,calc(100vw-20px))] rounded-[20px] border border-[#dadce0] bg-[#f8fafd] p-4 shadow-xl">
                  <div className="flex flex-col items-center border-b border-[#dadce0] pb-4">
                    <div className="mb-3">
                      <ProfileAvatar size="h-14 w-14 text-xl" />
                    </div>

                    <p className="max-w-full truncate text-[15px] font-medium text-[#202124]">
                      {accountName}
                    </p>

                    <p className="mt-1 max-w-full truncate text-[13px] text-[#5f6368]">
                      {user.email}
                    </p>

                    <p className="mt-2 text-[11px] text-[#5f6368]">
                      Gmail Clone account
                    </p>
                  </div>

                  <div className="space-y-1 pt-3">
                    <button
                      type="button"
                      disabled={connectingGmail || !!gmailAccessToken}
                      onClick={handleConnectGmail}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] text-[#3c4043] hover:bg-[#e8eaed] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {gmailAccessToken ? (
                        <>
                          <Check
                            size={17}
                            className="text-[#188038]"
                          />
                          Gmail connected
                        </>
                      ) : connectingGmail ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0b57d0] border-t-transparent" />
                          Connecting Gmail...
                        </>
                      ) : (
                        <>
                          <Mail size={17} />
                          Connect Gmail
                        </>
                      )}
                    </button>

                    {gmailError && (
                      <p className="break-words px-3 py-2 text-[12px] leading-5 text-red-600">
                        {gmailError}
                      </p>
                    )}

                    <div className="my-2 border-t border-[#dadce0]" />

                    <a
                      href="https://myaccount.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] text-[#3c4043] hover:bg-[#e8eaed]"
                    >
                      <UserRound size={17} />
                      Manage your Google Account
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAccountMenu(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] text-[#3c4043] hover:bg-[#e8eaed]"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      {showMobileSearch && (
        <div className="absolute left-0 right-0 top-16 z-[55] border-t border-[#e0e3e7] bg-[#f8fafd] px-3 py-3 shadow-md md:hidden">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="flex h-[46px] items-center gap-3 rounded-full bg-[#e2eaed] px-4 focus-within:bg-white focus-within:shadow-md"
          >
            <Search
              size={20}
              className="shrink-0 text-gray-600"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              placeholder="Search mail"
              autoFocus
              aria-label="Search mail"
              style={{ fontFamily: gmailFont }}
              className="w-full min-w-0 bg-transparent text-sm outline-none"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="shrink-0 text-gray-600"
              >
                <X size={19} />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShowMobileSearch(false);
                setShowAdvancedSearch(true);
              }}
              aria-label="Advanced search"
              className="shrink-0 text-gray-600"
            >
              {RangeIcon}
            </button>

            <button
              type="button"
              onClick={() => setShowMobileSearch(false)}
              aria-label="Close search"
              className="shrink-0 text-gray-600"
            >
              <X size={19} />
            </button>
          </form>
        </div>
      )}

      {/* Google Apps Popup */}
      {showApps && (
        <>
          <button
            type="button"
            onClick={() => setShowApps(false)}
            className="fixed inset-0 z-[60] cursor-default bg-transparent"
            aria-label="Close Google apps menu"
          />

          <div
            style={{ fontFamily: gmailFont }}
            className="fixed right-3 top-[58px] z-[80] grid w-[min(310px,calc(100vw-24px))] grid-cols-3 gap-1 rounded-[20px] border border-[#dadce0] bg-[#f8fafd] p-3 shadow-xl"
            role="menu"
            aria-label="Google apps"
          >
            {apps.map(([label, url, symbol]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowApps(false)}
                className="flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-xl text-[12px] text-[#3c4043] hover:bg-[#e8eaed]"
                role="menuitem"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[20px] font-medium text-[#4285f4] shadow-sm">
                  {symbol}
                </span>
                {label}
              </a>
            ))}
          </div>
        </>
      )}

      {/* Advanced Search */}
      {showAdvancedSearch && (
        <>
          <button
            type="button"
            onClick={() => setShowAdvancedSearch(false)}
            className="fixed inset-0 z-[60] cursor-default bg-black/10"
            aria-label="Close advanced search"
          />

          <div
            style={{ fontFamily: gmailFont }}
            className="fixed left-3 right-3 top-[70px] z-[80] mx-auto max-h-[calc(100dvh-90px)] w-auto max-w-[380px] overflow-y-auto rounded-xl border border-[#dadce0] bg-white p-4 shadow-xl md:left-[260px] md:right-auto md:mx-0"
          >
            <div className="mb-4 text-[14px] font-medium text-[#202124]">
              Search options
            </div>

            {[
              {
                label: "From",
                value: advancedFrom,
                setter: setAdvancedFrom,
              },
              {
                label: "To",
                value: advancedTo,
                setter: setAdvancedTo,
              },
              {
                label: "Subject",
                value: advancedSubject,
                setter: setAdvancedSubject,
              },
              {
                label: "Has the words",
                value: advancedWords,
                setter: setAdvancedWords,
              },
            ].map((field) => (
              <label
                key={field.label}
                className="mb-3 flex items-center gap-3 text-[12px] text-[#5f6368]"
              >
                <span className="w-[92px] shrink-0">
                  {field.label}
                </span>

                <input
                  value={field.value}
                  onChange={(event) =>
                    field.setter(event.target.value)
                  }
                  className="h-8 min-w-0 flex-1 border-b border-[#dadce0] bg-transparent text-[13px] text-[#202124] outline-none focus:border-[#1a73e8]"
                />
              </label>
            ))}

            <label className="mb-3 flex items-center gap-3 text-[12px] text-[#5f6368]">
              <span className="w-[92px] shrink-0">
                Date within
              </span>

              <select
                value={advancedDate}
                onChange={(event) =>
                  setAdvancedDate(event.target.value)
                }
                className="h-8 min-w-0 flex-1 border-b border-[#dadce0] bg-white text-[13px] text-[#202124] outline-none"
              >
                <option value="">Any time</option>
                <option value="1d">1 day</option>
                <option value="7d">1 week</option>
                <option value="30d">1 month</option>
                <option value="365d">1 year</option>
              </select>
            </label>

            <label className="mb-3 flex items-center gap-3 text-[12px] text-[#5f6368]">
              <span className="w-[92px] shrink-0">
                Size greater than
              </span>

              <input
                type="number"
                min="0"
                value={advancedSize}
                onChange={(event) =>
                  setAdvancedSize(event.target.value)
                }
                placeholder="MB"
                className="h-8 min-w-0 flex-1 border-b border-[#dadce0] bg-transparent text-[13px] text-[#202124] outline-none focus:border-[#1a73e8]"
              />
            </label>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdvancedFrom("");
                  setAdvancedTo("");
                  setAdvancedSubject("");
                  setAdvancedWords("");
                  setAdvancedDate("");
                  setAdvancedSize("");
                }}
                className="rounded-full px-3 py-2 text-[12px] font-medium text-[#0b57d0] hover:bg-[#e8f0fe]"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={handleAdvancedSearch}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-[12px] font-medium text-white hover:bg-[#0842a0]"
              >
                Search
              </button>
            </div>
          </div>
        </>
      )}

      {/* Help Menu */}
      {showHelp && (
        <>
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="fixed inset-0 z-[60] cursor-default bg-transparent"
            aria-label="Close help menu"
          />

          <div
            style={{ fontFamily: gmailFont }}
            className="fixed right-3 top-[58px] z-[80] w-[220px] overflow-hidden rounded-[4px] border border-[#dadce0] bg-white py-1 shadow-xl sm:right-[76px]"
            role="menu"
            aria-label="Help menu"
          >
            <a
              href="https://support.google.com/mail/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowHelp(false)}
              className="flex h-[38px] items-center px-[30px] text-[14px] text-[#202124] hover:bg-[#f1f3f4]"
            >
              Help
            </a>

            <a
              href="https://support.google.com/a/users/answer/9282959"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowHelp(false)}
              className="flex h-[38px] items-center px-[30px] text-[14px] text-[#202124] hover:bg-[#f1f3f4]"
            >
              Training
            </a>

            <div className="my-1 border-t border-[#dadce0]" />

            <a
              href="https://support.google.com/mail/?p=feedback"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowHelp(false)}
              className="flex min-h-[44px] items-center px-[30px] text-[14px] text-[#202124] hover:bg-[#f1f3f4]"
            >
              Send feedback to Google
            </a>
          </div>
        </>
      )}

      {/* Gemini Panel */}
      {showGemini && (
        <>
          <button
            type="button"
            onClick={() => setShowGemini(false)}
            className="fixed inset-0 z-[60] bg-black/10"
            aria-label="Close Gemini overlay"
          />

          <aside
            style={{ fontFamily: gmailFont }}
            className="fixed right-0 top-0 z-[70] flex h-dvh w-full max-w-[420px] flex-col border-l border-[#dadce0] bg-[#f8fafd] shadow-2xl"
          >
            <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#dadce0] px-5">
              <div className="flex items-center gap-3">
                {GeminiIcon}
                <h2 className="text-[16px] font-medium text-[#202124]">
                  Gemini
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowGemini(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#e8eaed]"
                aria-label="Close Gemini"
              >
                <X size={21} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-5">
              <div className="flex h-[230px] items-center justify-center">
                <svg
                  viewBox="0 0 320 230"
                  className="h-[220px] w-full max-w-[320px]"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Gemini productivity illustration"
                >
                  <path
                    d="M128 40C142 18 174 18 188 40L250 143C260 160 249 181 229 184L88 205C66 208 51 184 63 165L128 40Z"
                    fill="#E8F0FE"
                    stroke="#5F6368"
                    strokeWidth="2"
                  />
                  <path
                    d="M106 83L170 69C179 67 186 73 188 81L195 111C197 120 191 127 182 129L119 143C110 145 103 139 101 130L94 101C92 92 98 85 106 83Z"
                    fill="white"
                    stroke="#5F6368"
                    strokeWidth="2"
                  />
                  <path
                    d="M113 99L164 88M118 116L174 104"
                    stroke="#8AB4F8"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <rect
                    x="172"
                    y="91"
                    width="105"
                    height="66"
                    rx="12"
                    fill="white"
                    stroke="#5F6368"
                    strokeWidth="2"
                  />
                  <path
                    d="M194 111L204 121L222 101"
                    stroke="#5F6368"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M236 107L251 122M251 107L236 122"
                    stroke="#5F6368"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <rect
                    x="187"
                    y="133"
                    width="28"
                    height="13"
                    rx="6.5"
                    fill="#D2E3FC"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="224"
                    y="133"
                    width="38"
                    height="13"
                    rx="6.5"
                    fill="#E8EAED"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M70 23C73 10 89 8 96 18C105 30 96 45 83 46C69 47 63 36 70 23Z"
                    fill="#AECBFA"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M260 25C266 12 284 13 289 26C295 40 282 52 269 47C258 43 255 35 260 25Z"
                    fill="#C6B7F5"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M39 158C45 146 60 147 65 159C70 171 59 181 48 177C38 174 34 166 39 158Z"
                    fill="#C6B7F5"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M271 187L282 176L293 187L282 198L271 187Z"
                    fill="#AECBFA"
                    stroke="#5F6368"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M145 157L151 145L157 157L169 163L157 169L151 181L145 169L133 163L145 157Z"
                    fill="#AECBFA"
                    stroke="#5F6368"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              <h3 className="text-[23px] font-normal leading-[1.2] tracking-[-0.6px] text-[#202124]">
                Generate your next big idea with Gemini in Gmail, Docs, and more
              </h3>

              <p className="mt-5 text-[14px] leading-[1.45] text-[#5f6368]">
                Power up your productivity with AI features directly in the apps you use every day.
              </p>

              <div className="mt-5 space-y-4 pb-5">
                <div className="flex items-center gap-3 text-[14px] text-[#3c4043]">
                  <FileText size={17} className="text-[#a56ac5]" />
                  Create drafts in Docs
                </div>

                <div className="flex items-center gap-3 text-[14px] text-[#3c4043]">
                  <FileSpreadsheet
                    size={17}
                    className="text-[#a56ac5]"
                  />
                  Plan projects quickly in Sheets
                </div>

                <div className="flex items-center gap-3 text-[14px] text-[#3c4043]">
                  <ImageIcon
                    size={17}
                    className="text-[#a56ac5]"
                  />
                  Generate original images in Slides
                </div>

                <div className="flex items-center gap-3 text-[14px] text-[#3c4043]">
                  <Video size={17} className="text-[#a56ac5]" />
                  Start enhanced meetings in Meet
                </div>
              </div>

              <p className="pb-5 text-[14px] leading-[1.45] text-[#5f6368]">
                Plus, get higher access to Gemini along with more cloud storage.
              </p>
            </div>

            <div className="shrink-0 border-t border-[#dadce0] bg-[#f8fafd] px-5 pb-5 pt-5">
              <a
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-[48px] w-full items-center justify-center rounded-full bg-[#0b57d0] text-[14px] font-medium text-white transition hover:bg-[#0842a0]"
              >
                Try it out
              </a>

              <p className="mt-4 text-center text-[12px] text-[#5f6368]">
                Already signed up?{" "}
                <a
                  href="https://gemini.google.com/app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0b57d0] underline"
                >
                  Refresh this page
                </a>
              </p>
            </div>
          </aside>
        </>
      )}

      {/* Quick Settings */}
      {showSettings && (
        <>
          <button
            type="button"
            onClick={() => setShowSettings(false)}
            className="fixed inset-0 z-[60] bg-black/10"
            aria-label="Close settings overlay"
          />

          <aside
            style={{ fontFamily: gmailFont }}
            className="fixed right-0 top-0 z-[70] flex h-dvh w-full max-w-[420px] flex-col border-l border-[#dadce0] bg-[#f8fafd] shadow-2xl"
          >
            <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#dadce0] px-5">
              <h2 className="text-[16px] font-medium text-[#202124]">
                Quick settings
              </h2>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#e8eaed]"
                aria-label="Close settings"
              >
                <X size={21} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              <button
                type="button"
                onClick={() => {
                  setShowSettings(false);
                  window.dispatchEvent(
                    new CustomEvent("gmail-open-all-settings")
                  );
                }}
                className="mb-3 mt-5 flex h-[44px] w-full items-center justify-center rounded-full border border-[#747775] text-[14px] font-medium text-[#0b57d0] transition hover:bg-[#e8f0fe]"
              >
                See all settings
              </button>

              <SettingSection title="Density">
                <div className="grid grid-cols-3 gap-2">
                  {(
                    ["Default", "Comfortable", "Compact"] as Density[]
                  ).map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setDensity(item)}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-2 ${
                        density === item
                          ? "border-[#0b57d0] bg-[#e8f0fe]"
                          : "border-[#dadce0] hover:bg-[#eef2f5]"
                      }`}
                    >
                      <div className="flex h-9 w-full flex-col justify-center gap-1 rounded border border-[#9aa0a6] bg-white px-2">
                        <div className="h-1 rounded bg-[#a1a7ad]" />
                        <div className="h-1 rounded bg-[#a1a7ad]" />
                        <div className="h-1 rounded bg-[#a1a7ad]" />
                      </div>

                      <span className="text-[11px] text-[#3c4043]">
                        {item}
                      </span>

                      {density === item && (
                        <Check
                          size={15}
                          className="text-[#0b57d0]"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </SettingSection>

              <SettingSection title="Theme">
                <div className="grid grid-cols-3 gap-2">
                  {(["Light", "Dark", "System"] as Theme[]).map(
                    (item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() => setTheme(item)}
                        className={`rounded-lg border-2 p-2 text-[12px] ${
                          theme === item
                            ? "border-[#0b57d0] bg-[#e8f0fe]"
                            : "border-[#dadce0] hover:bg-[#eef2f5]"
                        }`}
                      >
                        <div
                          className={`mb-2 h-9 rounded border ${
                            item === "Dark"
                              ? "border-gray-600 bg-[#303134]"
                              : "border-gray-300 bg-white"
                          }`}
                        />
                        {item}
                      </button>
                    )
                  )}
                </div>
              </SettingSection>

              <SettingSection title="Inbox type">
                {(
                  [
                    "Default",
                    "Important first",
                    "Unread first",
                    "Starred first",
                    "Priority Inbox",
                  ] as InboxType[]
                ).map((item) => (
                  <SettingRadio
                    key={item}
                    selected={inboxType === item}
                    onClick={() => setInboxType(item)}
                  >
                    {item}
                  </SettingRadio>
                ))}
              </SettingSection>

              <SettingSection title="Reading pane">
                {(
                  [
                    "No split",
                    "Right of inbox",
                    "Below inbox",
                  ] as ReadingPane[]
                ).map((item) => (
                  <SettingRadio
                    key={item}
                    selected={readingPane === item}
                    onClick={() => setReadingPane(item)}
                  >
                    {item}
                  </SettingRadio>
                ))}
              </SettingSection>

              <SettingSection title="Email threading">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] text-[#202124]">
                      Conversation view
                    </p>

                    <p className="mt-1 text-[11px] text-[#5f6368]">
                      Group emails with the same subject together.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setConversationView((previous) => !previous)
                    }
                    role="switch"
                    aria-checked={conversationView}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      conversationView
                        ? "bg-[#0b57d0]"
                        : "bg-[#747775]"
                    }`}
                  >
                    <span
                      className={`absolute top-[3px] flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white shadow transition-all ${
                        conversationView ? "left-[22px]" : "left-[3px]"
                      }`}
                    />
                  </button>
                </div>
              </SettingSection>

              <div className="py-5">
                <button
                  type="button"
                  onClick={() => {
                    setDensity("Default");
                    setTheme("Light");
                    setInboxType("Default");
                    setReadingPane("No split");
                    setConversationView(true);
                  }}
                  className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-[#0b57d0] hover:bg-[#e8f0fe]"
                >
                  <Settings2 size={16} />
                  Reset settings
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </header>
  );
}
