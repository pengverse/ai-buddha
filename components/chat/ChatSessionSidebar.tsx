"use client";

import ChatSessionItem from "@/components/chat/ChatSessionItem";
import type { ChatSessionSummary } from "@/lib/chat-history";

type ChatSessionSidebarProps = {
  sessions: ChatSessionSummary[];
  activeSessionId: string | null;
  isFavoritesActive: boolean;
  isLoading: boolean;
  isSwitching: boolean;
  deletingSessionId: string | null;
  disabled: boolean;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onRenameSession: (sessionId: string, title: string) => Promise<void>;
  onOpenFavorites: () => void;
  onNewChat: () => void;
};

export default function ChatSessionSidebar({
  sessions,
  activeSessionId,
  isFavoritesActive,
  isLoading,
  isSwitching,
  deletingSessionId,
  disabled,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
  onOpenFavorites,
  onNewChat,
}: ChatSessionSidebarProps) {
  const isEditingDisabled =
    disabled || isSwitching || deletingSessionId !== null;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-100 bg-zinc-50/50">
      <div className="border-b border-zinc-100 p-3">
        <button
          type="button"
          onClick={onNewChat}
          disabled={isEditingDisabled}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span aria-hidden className="text-base leading-none">
            +
          </span>
          新建对话
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {isLoading ? (
          <p className="px-3 py-4 text-center text-sm text-zinc-400">
            加载历史中…
          </p>
        ) : sessions.length === 0 ? (
          <p className="px-3 py-4 text-center text-sm leading-relaxed text-zinc-400">
            暂无历史对话
            <br />
            发送第一条消息后将自动保存
          </p>
        ) : (
          <ul className="space-y-1">
            {sessions.map((session) => (
              <li key={session.id}>
                <ChatSessionItem
                  session={session}
                  isActive={!isFavoritesActive && session.id === activeSessionId}
                  isDeleting={deletingSessionId === session.id}
                  isEditingDisabled={isEditingDisabled}
                  onSelectSession={onSelectSession}
                  onDeleteSession={onDeleteSession}
                  onRenameSession={onRenameSession}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="shrink-0 border-t border-zinc-100 p-3">
        <button
          type="button"
          onClick={onOpenFavorites}
          disabled={isEditingDisabled}
          className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            isFavoritesActive
              ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200"
              : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
          }`}
        >
          <span aria-hidden>⭐</span>
          我的收藏
        </button>
      </div>
    </aside>
  );
}
