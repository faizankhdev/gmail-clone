
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Save,
  RotateCcw,
  Plus,
  Mail,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

interface GeneralSettingsData {
  language: string;
  countryCode: string;
  phoneNumber: string;
  defaultCountry: string;
  snippets: boolean;
  images: string;
  notifications: string;
  personalIndicators: boolean;
  stars: string[];
  signature: string;
  signatureEnabled: boolean;
  font: string;
  fontSize: string;
}

const defaultSettings: GeneralSettingsData = {
  language: "English (US)",
  countryCode: "+92",
  phoneNumber: "",
  defaultCountry: "Pakistan",
  snippets: true,
  images: "Always display external images",
  notifications: "New mail notifications on",
  personalIndicators: true,
  stars: ["yellow-star"],
  signature: "",
  signatureEnabled: false,
  font: "Sans Serif",
  fontSize: "Normal",
};

const availableStars = [
  { id: "yellow-star", label: "Yellow star", symbol: "★", color: "#f4b400" },
  { id: "orange-star", label: "Orange star", symbol: "★", color: "#ff9800" },
  { id: "red-star", label: "Red star", symbol: "★", color: "#ea4335" },
  { id: "purple-star", label: "Purple star", symbol: "★", color: "#a142f4" },
  { id: "blue-star", label: "Blue star", symbol: "★", color: "#4285f4" },
  { id: "green-star", label: "Green star", symbol: "★", color: "#34a853" },
  { id: "yellow-check", label: "Yellow check", symbol: "✓", color: "#f4b400" },
  { id: "red-bang", label: "Red exclamation", symbol: "!", color: "#ea4335" },
  { id: "orange-bang", label: "Orange exclamation", symbol: "!", color: "#ff9800" },
  { id: "purple-question", label: "Purple question", symbol: "?", color: "#a142f4" },
];

const SETTINGS_KEY = "gmail-general-settings";

export default function GeneralSettings() {
  const { user, gmailAccessToken, connectGmail } = useAuth();

  const [open, setOpen] = useState(false);
  const [settings, setSettings] =
    useState<GeneralSettingsData>(defaultSettings);
  const [savedSettings, setSavedSettings] =
    useState<GeneralSettingsData>(defaultSettings);
  const [savedMessage, setSavedMessage] = useState(false);

  const [connectingGmail, setConnectingGmail] = useState(false);
  const [gmailError, setGmailError] = useState("");
  const [gmailSuccess, setGmailSuccess] = useState("");

  const isGmailConnected = Boolean(gmailAccessToken);

  useEffect(() => {
    const handleOpen = () => {
      try {
        const stored = localStorage.getItem(SETTINGS_KEY);

        const parsed = stored
          ? { ...defaultSettings, ...JSON.parse(stored) }
          : { ...defaultSettings };

        setSettings(parsed);
        setSavedSettings(parsed);
      } catch {
        setSettings({ ...defaultSettings });
        setSavedSettings({ ...defaultSettings });
      }

      setSavedMessage(false);
      setOpen(true);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("gmail-open-all-settings", handleOpen);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("gmail-open-all-settings", handleOpen);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const update = (
    key: keyof GeneralSettingsData,
    value: string | boolean | string[]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSavedMessage(false);
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

      setSavedSettings({ ...settings });
      setSavedMessage(true);

      window.dispatchEvent(
        new CustomEvent("gmail-general-settings-updated", {
          detail: settings,
        })
      );
    } catch (error) {
      console.error("Unable to save settings:", error);
    }
  };

  const connectGoogleGmail = async () => {
    if (connectingGmail) return;

    setConnectingGmail(true);
    setGmailError("");
    setGmailSuccess("");

    try {
      if (!user) {
        throw new Error("Please log in before connecting Gmail.");
      }

      const token = await connectGmail();

      if (!token) {
        throw new Error("Google did not return a Gmail access token.");
      }

      setGmailSuccess("Gmail connected successfully. You can now send emails directly.");
    } catch (error) {
      console.error("Gmail connection error:", error);

      setGmailError(
        error instanceof Error
          ? error.message
          : "Unable to connect Gmail. Please try again."
      );
    } finally {
      setConnectingGmail(false);
    }
  };

  const cancelChanges = () => {
    setSettings({ ...savedSettings });
    setSavedMessage(false);
    setOpen(false);
  };

  const closeSettings = () => {
    setSettings({ ...savedSettings });
    setSavedMessage(false);
    setOpen(false);
  };

  const resetSettings = () => {
    setSettings({ ...defaultSettings });
    setSavedMessage(false);
  };

  const toggleStar = (star: string) => {
    setSettings((previous) => {
      const exists = previous.stars.includes(star);

      return {
        ...previous,
        stars: exists
          ? previous.stars.filter((item) => item !== star)
          : [...previous.stars, star],
      };
    });

    setSavedMessage(false);
  };

  const addSignature = () => {
    update("signature", settings.signature + "\n");
  };

  if (!open) return null;

  const sectionClass = "border-b border-[#dadce0] py-7";
  const headingClass = "mb-4 text-[15px] font-medium text-[#202124]";
  const labelClass = "text-[13px] font-medium text-[#202124]";
  const descriptionClass = "mt-1 text-[12px] leading-5 text-[#5f6368]";
  const inputClass =
    "h-10 w-full rounded border border-[#dadce0] bg-white px-3 text-[13px] text-[#202124] outline-none focus:border-[#0b57d0]";

  const Radio = ({
    checked,
    onChange,
    label,
    description,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
    description?: string;
  }) => (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 accent-[#0b57d0]"
      />

      <span>
        <span className={labelClass}>{label}</span>

        {description && (
          <span className={`block ${descriptionClass}`}>
            {description}
          </span>
        )}
      </span>
    </label>
  );

  const Toggle = ({
    checked,
    onChange,
    label,
    description,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
    description?: string;
  }) => (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 accent-[#0b57d0]"
      />

      <span>
        <span className={labelClass}>{label}</span>

        {description && (
          <span className={`block ${descriptionClass}`}>
            {description}
          </span>
        )}
      </span>
    </label>
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#f8fafd] text-[#202124]">
      <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#dadce0] bg-white px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={closeSettings}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#f1f3f4]"
          >
            <X size={21} />
          </button>

          <h1 className="text-[20px] font-normal">Settings</h1>
        </div>

        <button
          onClick={resetSettings}
          className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] text-[#0b57d0] hover:bg-[#e8f0fe]"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1050px] px-5 py-7 sm:px-10">
          <div className="mb-7 border-b border-[#dadce0]">
            <div className="flex gap-8 overflow-x-auto whitespace-nowrap">
              <button className="border-b-[3px] border-[#0b57d0] px-1 pb-3 text-[14px] font-medium text-[#0b57d0]">
                General
              </button>

              {[
                "Labels",
                "Inbox",
                "Accounts and Import",
                "Filters and Blocked Addresses",
                "Forwarding and POP/IMAP",
                "Add-ons",
                "Chat and Meet",
                "Advanced",
                "Offline",
                "Themes",
              ].map((tab) => (
                <button
                  key={tab}
                  disabled
                  title="Not available in this settings section yet"
                  className="cursor-not-allowed border-b-[3px] border-transparent px-1 pb-3 text-[14px] text-[#5f6368]"
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* GMAIL CONNECTION */}
          <section className={sectionClass}>
            <h2 className={headingClass}>Connect Gmail</h2>

            <div className="max-w-[650px] rounded-lg border border-[#dadce0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f1f3f4]">
                    <Mail size={22} className="text-[#5f6368]" />
                  </div>

                  <div>
                    <p className="text-[14px] font-medium text-[#202124]">
                      Google Gmail
                    </p>

                    <p className="mt-1 text-[12px] text-[#5f6368]">
                      {isGmailConnected
                        ? user?.email || "Gmail connected"
                        : "Connect your Google account to send real emails."}
                    </p>
                  </div>
                </div>

                {isGmailConnected ? (
                  <span className="flex items-center gap-2 rounded-full bg-[#e6f4ea] px-3 py-2 text-[12px] font-medium text-[#188038]">
                    <CheckCircle2 size={15} />
                    Connected
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={connectGoogleGmail}
                    disabled={connectingGmail || !user}
                    className="flex items-center gap-2 rounded-full bg-[#0b57d0] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#0842a0] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {connectingGmail ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Mail size={16} />
                        Connect Gmail
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className={descriptionClass}>
                Connect Gmail here once. After successful authorization,
                the Send button will use your connection without opening
                another Google popup.
              </p>

              {gmailSuccess && (
                <p className="mt-3 flex items-start gap-2 text-[12px] text-[#188038]">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                  {gmailSuccess}
                </p>
              )}

              {gmailError && (
                <p className="mt-3 flex items-start gap-2 text-[12px] text-[#d93025]">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {gmailError}
                </p>
              )}
            </div>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Language</h2>

            <label className="mb-2 block text-[13px] text-[#5f6368]">
              Gmail display language:
            </label>

            <select
              value={settings.language}
              onChange={(e) => update("language", e.target.value)}
              className={`${inputClass} max-w-[320px]`}
            >
              {[
                "English (US)",
                "English (UK)",
                "Urdu",
                "Arabic",
                "French",
                "German",
                "Spanish",
                "Hindi",
              ].map((language) => (
                <option key={language}>{language}</option>
              ))}
            </select>

            <p className={descriptionClass}>
              Choose the language preference for this Gmail Clone.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Phone numbers</h2>

            <div className="grid max-w-[600px] gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-[13px]">
                  Country code
                </label>

                <select
                  value={settings.countryCode}
                  onChange={(e) => update("countryCode", e.target.value)}
                  className={inputClass}
                >
                  <option value="+92">Pakistan (+92)</option>
                  <option value="+1">United States (+1)</option>
                  <option value="+44">United Kingdom (+44)</option>
                  <option value="+91">India (+91)</option>
                  <option value="+971">UAE (+971)</option>
                  <option value="+966">Saudi Arabia (+966)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[13px]">
                  Phone number
                </label>

                <input
                  value={settings.phoneNumber}
                  onChange={(e) => update("phoneNumber", e.target.value)}
                  placeholder="Enter phone number"
                  className={inputClass}
                />
              </div>
            </div>

            <p className={descriptionClass}>
              This is a local profile preference. It does not change your Google Account.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Default country</h2>

            <select
              value={settings.defaultCountry}
              onChange={(e) => update("defaultCountry", e.target.value)}
              className={`${inputClass} max-w-[320px]`}
            >
              {[
                "Pakistan",
                "United States",
                "United Kingdom",
                "India",
                "United Arab Emirates",
                "Saudi Arabia",
              ].map((country) => (
                <option key={country}>{country}</option>
              ))}
            </select>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Default text style</h2>

            <div className="max-w-[550px] rounded border border-[#dadce0] bg-white p-4">
              <div className="mb-3 flex flex-wrap gap-3">
                <select
                  value={settings.font}
                  onChange={(e) => update("font", e.target.value)}
                  className="h-9 rounded border border-[#dadce0] px-2 text-[13px]"
                >
                  {[
                    "Sans Serif",
                    "Serif",
                    "Wide",
                    "Narrow",
                    "Comic Sans MS",
                  ].map((font) => (
                    <option key={font}>{font}</option>
                  ))}
                </select>

                <select
                  value={settings.fontSize}
                  onChange={(e) => update("fontSize", e.target.value)}
                  className="h-9 rounded border border-[#dadce0] px-2 text-[13px]"
                >
                  {["Small", "Normal", "Large", "Huge"].map((size) => (
                    <option key={size}>{size}</option>
                  ))}
                </select>
              </div>

              <div
                className="min-h-[75px] rounded border border-[#dadce0] p-3 text-[#202124]"
                style={{
                  fontFamily:
                    settings.font === "Sans Serif"
                      ? "Arial, sans-serif"
                      : settings.font,
                  fontSize:
                    settings.fontSize === "Small"
                      ? "12px"
                      : settings.fontSize === "Large"
                        ? "18px"
                        : settings.fontSize === "Huge"
                          ? "24px"
                          : "14px",
                }}
              >
                This is how your email text will look.
              </div>
            </div>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Stars</h2>

            <p className={descriptionClass}>
              Click a star or symbol to add or remove it from your available icons.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              {availableStars.map((star) => (
                <button
                  key={star.id}
                  type="button"
                  onClick={() => toggleStar(star.id)}
                  title={star.label}
                  aria-pressed={settings.stars.includes(star.id)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border text-[21px] ${
                    settings.stars.includes(star.id)
                      ? "border-[#0b57d0] bg-[#e8f0fe]"
                      : "border-[#dadce0] hover:bg-[#f1f3f4]"
                  }`}
                  style={{ color: star.color }}
                >
                  {star.symbol}
                </button>
              ))}
            </div>

            <p className={descriptionClass}>
              Selected stars: {settings.stars.length}
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Signature</h2>

            <Toggle
              checked={settings.signatureEnabled}
              onChange={() =>
                update("signatureEnabled", !settings.signatureEnabled)
              }
              label="Enable signature"
              description="Add a signature to the end of your emails."
            />

            {settings.signatureEnabled && (
              <div className="mt-4 max-w-[600px]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-medium">
                    My signature
                  </span>

                  <button
                    onClick={addSignature}
                    className="flex items-center gap-1 text-[12px] text-[#0b57d0]"
                  >
                    <Plus size={15} />
                    Add line
                  </button>
                </div>

                <textarea
                  value={settings.signature}
                  onChange={(e) => update("signature", e.target.value)}
                  placeholder="Write your email signature..."
                  rows={6}
                  className="w-full resize-y rounded border border-[#dadce0] bg-white p-3 text-[13px] outline-none focus:border-[#0b57d0]"
                />
              </div>
            )}
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Personal level indicators</h2>

            <Toggle
              checked={settings.personalIndicators}
              onChange={() =>
                update("personalIndicators", !settings.personalIndicators)
              }
              label="Show indicators"
              description="Show indicators next to messages sent to you and other recipients."
            />
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Snippets</h2>

            <Radio
              checked={settings.snippets}
              onChange={() => update("snippets", true)}
              label="Show snippets"
              description="Show a short preview of each message in the inbox."
            />

            <Radio
              checked={!settings.snippets}
              onChange={() => update("snippets", false)}
              label="No snippets"
              description="Show only the subject of each message."
            />
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Images</h2>

            <Radio
              checked={settings.images === "Always display external images"}
              onChange={() =>
                update("images", "Always display external images")
              }
              label="Always display external images"
            />

            <Radio
              checked={settings.images === "Ask before displaying external images"}
              onChange={() =>
                update("images", "Ask before displaying external images")
              }
              label="Ask before displaying external images"
            />
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>Desktop notifications</h2>

            <Radio
              checked={settings.notifications === "New mail notifications on"}
              onChange={() =>
                update("notifications", "New mail notifications on")
              }
              label="New mail notifications on"
            />

            <Radio
              checked={settings.notifications === "Important mail notifications on"}
              onChange={() =>
                update("notifications", "Important mail notifications on")
              }
              label="Important mail notifications on"
            />

            <Radio
              checked={settings.notifications === "Mail notifications off"}
              onChange={() =>
                update("notifications", "Mail notifications off")
              }
              label="Mail notifications off"
            />

            <p className={descriptionClass}>
              This saves your notification preference. Browser notifications require separate browser permission and notification integration.
            </p>
          </section>
        </div>
      </main>

      <footer className="flex shrink-0 items-center justify-between border-t border-[#dadce0] bg-white px-5 py-3 sm:px-10">
        <div>
          {savedMessage && (
            <span className="text-[13px] text-[#188038]">
              Settings saved successfully.
            </span>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={cancelChanges}
            className="rounded-full px-5 py-2 text-[13px] font-medium text-[#0b57d0] hover:bg-[#e8f0fe]"
          >
            Cancel
          </button>

          <button
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-full bg-[#0b57d0] px-6 py-2 text-[13px] font-medium text-white hover:bg-[#0842a0]"
          >
            <Save size={15} />
            Save Changes
          </button>
        </div>
      </footer>
    </div>
  );
}
