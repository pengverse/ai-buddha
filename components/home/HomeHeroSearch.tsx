"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type HomeHeroSearchProps = {
  chatRef: string;
};

type ModelMode = "慈悲" | "智慧" | "般若";

const MODEL_MODES: ModelMode[] = ["慈悲", "智慧", "般若"];

export default function HomeHeroSearch({ chatRef }: HomeHeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<ModelMode>("慈悲");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    params.set("mode", mode);
    const separator = chatRef.includes("?") ? "&" : "?";
    router.push(`${chatRef}${separator}${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex w-full items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 py-4 pl-4 pr-2 shadow-sm backdrop-blur-md transition-shadow focus-within:shadow-md focus-within:ring-1 focus-within:ring-slate-300">
                {/* 左侧：新增的莲花图标 */}
                <div className="flex shrink-0 items-center justify-center text-slate-400 mr-1">
          <img 
            src="/莲花.svg" 
            alt="莲花" 
            className="h-10 w-10 grayscale opacity-70" 
          />
        </div>
        {/* 左侧下拉框 */}
        <div className="relative shrink-0">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ModelMode)}
            className="cursor-pointer appearance-none rounded-full bg-slate-50 py-2.5 pl-4 pr-9 text-lg font-medium text-slate-700 outline-none transition hover:bg-slate-100"
          >
            {MODEL_MODES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* 中间输入框 */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入你的困惑，让 AI 为您指点迷津"
          className="flex-1 bg-transparent px-3 mr-1 text-base text-slate-700 outline-none placeholder:text-slate-400"
        />

        {/* 右侧操作区 */}
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" aria-label="语音输入" className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </button>
          <button type="button" aria-label="图片输入" className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </button>
          <button type="submit" aria-label="开始对话" className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-600 text-white transition hover:bg-slate-700">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );
}