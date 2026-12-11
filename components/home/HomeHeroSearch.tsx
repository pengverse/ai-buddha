"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type HomeHeroSearchProps = {
  chatRef: string;
};

type ModelMode = "问心" | "问道" | "问路";

const MODEL_MODES: ModelMode[] = ["问心", "问道", "问路"];

export default function HomeHeroSearch({ chatRef }: HomeHeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<ModelMode>("问心");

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
        <textarea
  rows={1}
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  onInput={(e) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
  }}
  placeholder="输入你的烦恼，请AI为你指点迷津"
className="flex-1 resize-none overflow-y-auto max-h-[120px] bg-transparent px-3 py-2 mr-1 text-base text-slate-700 outline-none placeholder:text-slate-400"
/>
        {/* 右侧操作区 */}
        <div className="flex shrink-0 items-center gap-1">
                   {/* 图片输入按钮（保留） */}
                   <button type="button" aria-label="图片输入" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
          </button>
          
          {/* 语音+发送合并按钮（深色圆底+白色声波） */}
          <button type="submit" aria-label="语音/发送" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-800 text-white transition hover:bg-slate-900">
          {query.trim().length > 0 ? (
                /* 有字时：显示发送箭头 */
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              ) : (
                /* 没字时：显示声波 */
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 10v4" />
                  <path d="M8 7v10" />
                  <path d="M12 4v16" />
                  <path d="M16 7v10" />
                  <path d="M20 10v4" />
                </svg>
              )}
          </button>
      </div>
      </div> {/* 第83行：闭合右侧操作区 */}

    </form>
  );
}
