"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import UserMenu from "@/components/UserMenu";
import { HOME_PAGE_CONTAINER } from "@/lib/home-layout";
import HomeAudioToggle from "./HomeAudioToggle";
import { LotusIcon } from "./HomeIcons";

type HomeHeaderProps = {
  isLoggedIn: boolean;
  userEmail: string;
  chatHref: string;
};

const TREASURE_ITEMS = [
  { href: "/knowledge", label: "经藏典籍" },
  { href: "/knowledge#cases", label: "公案全集" },
  { href: "/knowledge#daily", label: "每日一禅" },
  { href: "/knowledge#developers", label: "开发者接口" },
];

function GuestAuthMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="账户菜单"
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/80 pl-1 pr-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition-colors hover:border-slate-300 hover:bg-white"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5.5 19.5c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6" strokeLinecap="round" />
          </svg>
        </span>
        <svg
          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-36 origin-top-right rounded-xl border border-slate-200/90 bg-white/95 py-1 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-md"
        >
          <Link
            href="/login"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
          >
            登录
          </Link>
          <Link
            href="/register"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
          >
            注册
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function TreasureDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="relative inline-flex items-center gap-1 whitespace-nowrap pb-1 text-base font-medium text-slate-500 transition-colors hover:text-slate-800"
      >
        法宝藏
        <svg
          className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute left-1/2 top-full z-50 mt-2 min-w-[9.5rem] -translate-x-1/2 origin-top rounded-xl border border-slate-200/80 bg-white/95 py-1 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-md"
        >
          {TREASURE_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function HomeHeader({
  isLoggedIn,
  userEmail,
  chatHref,
}: HomeHeaderProps) {
  return (
    <header className="relative z-20 border-b border-slate-200/70 bg-transparent py-4 backdrop-blur-sm">
      <div className={HOME_PAGE_CONTAINER}>
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 justify-self-start"
          >
                      <img 
            src="/莲花.svg" 
            alt="莲花" 
            className="h-9 w-9 shrink-0 grayscale opacity-70" 
          />
            <span className="truncate text-xl font-bold tracking-wide text-slate-800 max-sm:sr-only sm:inline">
              AI 佛学导师
            </span>
          </Link>

          <nav
            aria-label="主导航"
            className="hidden items-center gap-8 md:flex md:justify-self-center"
          >
            <Link
              href="/"
              className="relative whitespace-nowrap pb-1 text-base font-semibold text-slate-700 transition-colors"
            >
              心法门
              <span className="absolute -bottom-0.5 left-0 h-px w-full bg-slate-400" />
            </Link>
            <Link
              href={chatHref}
              className="relative whitespace-nowrap pb-1 text-base font-medium text-slate-500 transition-colors hover:text-slate-800"
            >
              禅观对话
            </Link>
            <TreasureDropdown />
          </nav>

          <div className="flex items-center justify-end gap-3 justify-self-end md:gap-4">
            <div className="mr-1 shrink-0 md:mr-2">
              <HomeAudioToggle size="lg" />
            </div>
            {isLoggedIn ? (
              <UserMenu email={userEmail} size="lg" />
            ) : (
              <GuestAuthMenu />
            )}
          </div>
        </div>
      </div>

      <nav
        aria-label="移动端导航"
        className="border-t border-slate-200/60 md:hidden"
      >
        <div className={`${HOME_PAGE_CONTAINER} flex gap-5 overflow-x-auto py-2`}>
          <Link
            href="/"
            className="shrink-0 whitespace-nowrap text-sm font-semibold text-slate-700 underline decoration-slate-400 decoration-1 underline-offset-[6px]"
          >
            心法门
          </Link>
          <Link
            href={chatHref}
            className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-500"
          >
            禅观对话
          </Link>
          {TREASURE_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-500"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
