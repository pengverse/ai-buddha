"use client";

import { useState, useMemo, useEffect } from "react";
import type { ChatSessionSummary } from "@/lib/chat-history";

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSessionSummary[];
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
};

export default function SearchModal({
  isOpen,
  onClose,
  sessions,
  onSelectSession,
  onNewChat,
}: SearchModalProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) setQuery("");
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) =>
      s.title.toLowerCase().includes(query.toLowerCase())
    );
  }, [sessions, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-zinc-950/40 backdrop-blur-sm pt-[10vh] px-4 animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in slide-in-from-top-4 duration-300">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-100">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索历史对话..."
            className="flex-1 bg-transparent text-[16px] text-zinc-800 outline-none placeholder:text-zinc-400"
            autoFocus
          />
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 transition-colors">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <button
            onClick={() => { onNewChat(); onClose(); }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            新建对话
          </button>

          <div className="my-2 h-px bg-zinc-100 mx-2"></div>

          {filteredSessions.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">没有找到相关的历史对话</div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {filteredSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => { onSelectSession(session.id); onClose(); }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors text-left"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400 shrink-0"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                  <span className="truncate">{session.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}