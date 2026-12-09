
"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Search,
  CircleHelp,
  X,
} from "lucide-react";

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
}

const gmailFont =
  '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif';

export default function Header({ onMenuToggle }: HeaderProps) {
  const [search, setSearch] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  return (
    <header
      style={{ fontFamily: gmailFont, fontSize: "14px" }}
      className="sticky top-0 z-50 w-full bg-[#f8fafd]"
    >
      <div className="flex h-[64px] w-full items-center px-1 sm:px-4">
        {/* Left Section */}
        <div className="flex w-auto shrink-0 items-center gap-4 sm:w-[240px] sm:gap-1">
          <button
            onClick={onMenuToggle}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4]"
            aria-label="Menu"
          >
            {ThreeLineIcon}
          </button>

          <button className="cursor-pointer">
            <Image
              src="/images/header-images/image1.webp"
              alt="Gmail"
              width={218}
              height={80}
              priority
              className="ml-1 h-auto w-[95px] object-contain sm:w-[105px]"
            />
          </button>
        </div>

        {/* Desktop Search */}
        <div className="hidden max-w-[710px] flex-1 md:block">
          <div className="flex h-[48px] items-center rounded-full bg-[#e2eaed] px-3 transition focus-within:bg-white focus-within:shadow-md">
            {SearchIcon}

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mail"
              style={{ fontFamily: gmailFont }}
              className="ml-5 w-full bg-transparent text-[16px] text-[#202124] outline-none placeholder:text-[#5f6368]"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mr-2 cursor-pointer rounded-full p-1 text-gray-600 hover:bg-gray-200"
                aria-label="Clear search"
              >
                <X size={19} />
              </button>
            )}

            <button
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-800 transition-colors hover:bg-[#e5e7eb] hover:text-black"
              aria-label="Advanced search"
            >
              {RangeIcon}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <button
          onClick={() => setShowMobileSearch(!showMobileSearch)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4] md:hidden"
          aria-label="Search"
        >
          <Search size={21} />
        </button>

        {/* Right Section */}
        <div className="ml-7 flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Help */}
          <button
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full text-black hover:bg-[#f1f3f4] sm:flex"
            aria-label="Help"
          >
            <CircleHelp size={22} strokeWidth={1.8} />
          </button>

          {/* Settings */}
          <button
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-700 hover:bg-[#f1f3f4]"
            aria-label="Settings"
          >
            {SettingIcon}
          </button>

          {/* Gemini */}
          <button
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1f3f4] sm:flex"
            aria-label="Gemini"
          >
            {GeminiIcon}
          </button>

          {/* Upgrade */}
          <button
            style={{ fontFamily: gmailFont, fontSize: "14px" }}
            className="hidden h-[40px] cursor-pointer rounded-full bg-[#dce8ff] px-6 font-medium text-[#202124] transition hover:bg-[#c9dcff] sm:block"
          >
            Upgrade
          </button>

          {/* Google Apps */}
          <button
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#444746] hover:bg-[#f1f3f4] sm:flex"
            aria-label="Google Apps"
          >
            {DottedIcon}
          </button>

          {/* Profile */}
          <button
            className="ml-1 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#0b78c5] text-[16px] font-medium text-white hover:ring-4 hover:ring-[#e8f0fe]"
            aria-label="Google Account"
          >
            F
          </button>
        </div>
      </div>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <div className="border-t border-gray-100 px-4 py-2 md:hidden">
          <div className="flex h-[46px] items-center gap-3 rounded-full bg-[#f1f3f4] px-4">
            <Search size={20} className="text-gray-600" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mail"
              autoFocus
              style={{ fontFamily: gmailFont }}
              className="w-full bg-transparent text-sm outline-none"
            />

            <button
              onClick={() => {
                setSearch("");
                setShowMobileSearch(false);
              }}
              aria-label="Close search"
            >
              <X size={19} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
