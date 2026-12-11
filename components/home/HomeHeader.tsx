"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import UserMenu from "@/components/UserMenu";
import { HOME_PAGE_CONTAINER } from "@/lib/home-layout";



type HomeHeaderProps = {
  isLoggedIn: boolean;
  userEmail: string;
  chatHref: string;
};

const TREASURE_ITEMS = [
  { href: "/about", label: "灯之说明" },
  { href: "/rules", label: "灯之规矩" },
  { href: "/insights", label: "灯下所见" },
  { href: "/terms", label: "使用与条款" },
];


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
       书院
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
   // 默认设为 true，表示开启状态
   const [isMusicOn, setIsMusicOn] = useState(true);
   const audioRef = useRef<HTMLAudioElement | null>(null);
 
   useEffect(() => {
     if (!audioRef.current) {
       audioRef.current = new Audio("/audio/zen-bg.mp3");
       audioRef.current.loop = true;
     }
     const audio = audioRef.current;
     
     if (isMusicOn) {
       // 尝试播放。如果被浏览器拦截，会在控制台提示，但图标依然会转
       audio.play().catch(() => {
         console.log("自动播放被浏览器拦截，点击页面任意处即可开启声音。");
       });
     } else {
       audio.pause();
     }
   }, [isMusicOn]); 
  return (
    <header className="relative z-20 border-b border-slate-200/70 bg-transparent py-4 backdrop-blur-sm">
      <div className={HOME_PAGE_CONTAINER}>
        <div className="grid grid-cols-[1fr_auto] items-center gap-6 md:grid-cols-[1fr_auto_auto]">
        <div className="flex items-center gap-2">
        {/* 独立的音乐开关按钮 */}
        <button
          type="button"
          onClick={() => setIsMusicOn(!isMusicOn)}
          className="flex items-center justify-center cursor-pointer p-0 focus:outline-none"
          aria-label={isMusicOn ? "关闭背景音乐" : "打开背景音乐"}
        >
          <img
            src="/莲花.svg"
            alt="莲花"
            className={`h-9 w-9 shrink-0 grayscale opacity-70 transition-transform ${isMusicOn ? 'animate-[spin_3s_linear_infinite]' : ''}`}
          />
        </button>

        {/* 原来的文字链接 */}
        <Link
          href="/"
          className="flex min-w-0 items-center justify-self-start"
        >
          <span className="truncate text-xl font-bold tracking-wide text-slate-800 max-sm:sr-only sm:inline">
            AI 心灯
          </span>
        </Link>
      </div>
            

          <nav
            aria-label="主导航"
            className="hidden items-center gap-8 md:flex md:justify-self-center"
          >
           
            <TreasureDropdown />
          </nav>

          <div className="flex items-center justify-end gap-3 justify-self-end md:gap-4">
            
          {isLoggedIn ? (
          <UserMenu email={userEmail} size="lg" />
        ) : (
          <Link
  href="/login"
className="flex items-center justify-center rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white transition hover:bg-stone-800"
>
  点灯
</Link>
        )}
          </div>
        </div>
      </div>

      <nav
        aria-label="移动端导航"
        className="border-t border-slate-200/60 md:hidden"
      >
        <div className={`${HOME_PAGE_CONTAINER} flex gap-5 overflow-x-auto py-2`}>
         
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
