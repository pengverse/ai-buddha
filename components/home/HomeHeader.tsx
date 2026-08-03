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

const NAV_ITEMS = [
  { href: "/", label: "首页", match: "home" as const },
  { href: null, label: "AI 问答", match: "chat" as const },
  { href: "/knowledge", label: "知识库", match: "knowledge" as const },
  { href: "#about", label: "关于我们", match: "about" as const },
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
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-stone-200/90 bg-white pl-1 pr-2.5 shadow-[0_2px_10px_rgba(42,42,42,0.05)] transition-colors hover:border-stone-300 hover:bg-[#FDFCFA]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EDDB] text-[#D4B583]">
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
          className={`h-5 w-5 shrink-0 text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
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
          className="absolute right-0 z-50 mt-2 w-36 origin-top-right rounded-xl border border-stone-200/90 bg-white py-1 shadow-[0_12px_36px_rgba(42,42,42,0.08)]"
        >
          <Link
            href="/login"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2.5 text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
          >
            登录
          </Link>
          <Link
            href="/register"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2.5 text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
          >
            注册
          </Link>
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
    <header className="relative z-20 border-b border-stone-200/70 bg-[#F9F8F4]/92 py-1 backdrop-blur-sm">
      <div className={HOME_PAGE_CONTAINER}>
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 justify-self-start"
          >
            <span className="shrink-0 text-[#D4B583]">
              <LotusIcon className="h-10 w-10" />
            </span>
            <span className="truncate text-xl font-bold tracking-wide text-stone-800 max-sm:sr-only sm:inline">
              AI 佛学导师
            </span>
          </Link>

          <nav
            aria-label="主导航"
            className="hidden items-center gap-8 md:flex md:justify-self-center"
          >
            {NAV_ITEMS.map((item) => {
              const href =
                item.match === "chat" ? chatHref : (item.href ?? "/");
              const isActive = item.match === "home";

              return (
                <Link
                  key={item.label}
                  href={href}
                  className={`relative whitespace-nowrap pb-1 text-base transition-colors ${
                    isActive
                      ? "font-semibold text-[#C8A96B]"
                      : "font-medium text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <span className="absolute -bottom-0.5 left-0 h-px w-full bg-[#C8A96B]" />
                  ) : null}
                </Link>
              );
            })}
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
        className="border-t border-stone-200/60 md:hidden"
      >
        <div className={`${HOME_PAGE_CONTAINER} flex gap-5 overflow-x-auto`}>
          {NAV_ITEMS.map((item) => {
            const href = item.match === "chat" ? chatHref : (item.href ?? "/");
            const isActive = item.match === "home";

            return (
              <Link
                key={item.label}
                href={href}
                className={`shrink-0 whitespace-nowrap text-sm font-medium ${
                  isActive
                    ? "font-medium text-[#C8A96B] underline decoration-[#C8A96B] decoration-1 underline-offset-[6px]"
                    : "text-stone-500"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
