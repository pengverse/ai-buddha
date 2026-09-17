"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/lib/auth";

type UserMenuProps = {
  email: string;
  size?: "default" | "lg";
};

export default function UserMenu({ email, size = "default" }: UserMenuProps) {
  const router = useRouter();
  const [isMusicOn, setIsMusicOn] = useState(false); // 可以根据实际需求初始化
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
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

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
      setIsOpen(false);
    }
  }

  const isLarge = size === "lg";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`inline-flex max-w-[260px] items-center gap-2 rounded-full border border-stone-200/90 bg-white pl-1 pr-3 shadow-[0_2px_10px_rgba(42,42,42,0.05)] transition-colors hover:border-stone-300 hover:bg-[#FDFCFA] ${
          isLarge ? "h-10" : "h-9"
        }`}
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-full bg-[#F5EDDB] font-medium text-[#D4B583] ${
            isLarge ? "h-8 w-8 text-sm" : "h-7 w-7 text-xs"
          }`}
        >
          {email.charAt(0).toUpperCase()}
        </span>
        <span className="sr-only">{email}</span>
        <svg
          className={`shrink-0 text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""} ${
            isLarge ? "h-5 w-5" : "h-3.5 w-3.5"
          }`}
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
          className="absolute right-0 z-50 mt-2 w-52 origin-top-right rounded-xl border border-stone-200/90 bg-white py-1 shadow-[0_12px_36px_rgba(42,42,42,0.08)]"
        >
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
          >
            <span aria-hidden>👤</span>
            我的
          </Link>
                    {/* 背景音乐开关 */}
                    <button
              type="button"
              role="menuitem"
              onClick={() => setIsMusicOn(!isMusicOn)}
              className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
            >
              <span className="flex items-center gap-2">
                <span aria-hidden>🎵</span>
                背景音乐
              </span>
              {/* 开关滑块 */}
              <span className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isMusicOn ? 'bg-amber-500' : 'bg-slate-300'}`}>
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isMusicOn ? 'translate-x-4' : 'translate-x-1'}`} />
              </span>
            </button>
          <div className="my-1 border-t border-stone-100" />
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span aria-hidden>🚪</span>
            {isSigningOut ? "退出中…" : "退出登录"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
