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
  className="group relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-stone-900 shadow-md transition hover:bg-stone-800"
>
  {/* 光晕层 */}
  <div className="absolute inset-0 rounded-full bg-amber-400/20 blur-md animate-pulse" />
  
  {/* 图标本体 */}
  <img
    src="/xindeng-icon.png"
    alt="心灯已亮"
    className="relative h-14 w-14 object-contain"
  />

  {/* 悬停时出现的文字提示（放在按钮左侧） */}
  <span className="absolute right-full mr-3 whitespace-nowrap rounded bg-stone-800/90 px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none">
    熄灯
  </span>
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
              className="flex items-center gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
            >
              <span aria-hidden>🧭</span>
              心迹
            </Link>

            <Link
              href="/chat"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
            >
              <span aria-hidden>💬</span>
              三问
            </Link>

            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4]"
            >
              <span aria-hidden>🔧</span>
              灯芯
            </Link>

            <div className="my-1 border-t border-stone-100" />

            <button
              type="button"
              role="menuitem"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-[#F9F8F4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden>🌙</span>
              {isSigningOut ? "正在熄灯..." : "熄灯"}
            </button>
        </div>
      ) : null}
    </div>
  );
}
