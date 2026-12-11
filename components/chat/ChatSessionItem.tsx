"use client";

import { useEffect, useRef, useState } from "react";
import { formatSessionDate, type ChatSessionSummary } from "@/lib/chat-history";

type ChatSessionItemProps = {
  session: ChatSessionSummary;
  isActive: boolean;
  isDeleting: boolean;
  isEditingDisabled: boolean;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onRenameSession: (sessionId: string, title: string) => Promise<void>;
};

function DeleteIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-9 0h10"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z"
      />
    </svg>
  );
}

export default function ChatSessionItem({
  session,
  isActive,
  isDeleting,
  isEditingDisabled,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
}: ChatSessionItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(session.title);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // 新增：控制下拉菜单开关的状态和容器 Ref
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 新增：点击外部自动关闭菜单
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (!isEditing) {
      setDraftTitle(session.title);
    }
  }, [session.title, isEditing]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    if (isEditingDisabled || isDeleting || isSaving) return;

    setDraftTitle(session.title);
    setIsEditing(true);
  }

  async function commitRename() {
    if (!isEditing || isSaving) return;

    const trimmed = draftTitle.trim().replace(/\s+/g, " ");
    if (!trimmed) {
      setDraftTitle(session.title);
      setIsEditing(false);
      return;
    }

    if (trimmed === session.title) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);

    try {
      await onRenameSession(session.id, trimmed);
      setIsEditing(false);
    } catch {
      setDraftTitle(session.title);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  }

  function cancelEditing() {
    setDraftTitle(session.title);
    setIsEditing(false);
  }

  return (
    <div
      className={`group flex items-stretch rounded-xl transition-colors ${
        isActive
          ? "bg-white shadow-sm ring-1 ring-zinc-200"
          : "hover:bg-white/80"
      }`}
    >
      <div className="min-w-0 flex-1 px-3 py-1">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={draftTitle}
            maxLength={80}
            disabled={isSaving}
            onChange={(event) => setDraftTitle(event.target.value)}
            onBlur={() => void commitRename()}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void commitRename();
              }

              if (event.key === "Escape") {
                event.preventDefault();
                cancelEditing();
              }
            }}
            onClick={(event) => event.stopPropagation()}
            className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm font-medium text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100 disabled:opacity-60"
          />
        ) : (
          <button
            type="button"
            onClick={() => onSelectSession(session.id)}
            onDoubleClick={(event) => {
              event.preventDefault();
              startEditing();
            }}
            disabled={isEditingDisabled || isDeleting}
            className={`w-full text-left disabled:cursor-default ${
              isActive ? "text-zinc-900" : "text-zinc-600"
            }`}
          >
            <p className="truncate text-[15px] font-normal text-zinc-800">
              {session.title}
            </p>
          </button>
        )}
      </div>

      {!isEditing && (
        <div ref={menuRef} className="relative mr-1 flex shrink-0 items-center self-center">
          {/* 点击触发的 ... 按钮 */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // 阻止触发外层选中对话的事件
              setIsMenuOpen(!isMenuOpen);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-opacity hover:bg-zinc-200 hover:text-zinc-600 ${
              isMenuOpen ? "opacity-100 bg-zinc-200" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <span className="text-lg leading-none mt-[-6px]">...</span>
          </button>

          {/* 下拉菜单：由 isMenuOpen 控制显隐 */}
          {isMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-1 w-32 rounded-lg border border-zinc-200 bg-white p-1 shadow-md">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                  startEditing();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-sm">✎</span> 重命名
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-sm">📌</span> 置顶
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-sm">🔗</span> 分享
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-sm">☑</span> 多选
              </button>
              <div className="my-1 h-px w-full bg-zinc-100"></div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                  onDeleteSession(session.id);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                <span className="text-sm">🗑</span> 删除
              </button>
            </div>
          )}
        </div>
    )}
    </div>
  );
}
