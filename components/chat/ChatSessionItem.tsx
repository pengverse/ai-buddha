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
      <div className="min-w-0 flex-1 px-3 py-2.5">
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
            <p className="truncate text-sm font-medium">{session.title}</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              {formatSessionDate(session.created_at)}
            </p>
          </button>
        )}
      </div>

      {!isEditing ? (
        <div className="mr-1.5 flex shrink-0 items-center self-center gap-0.5">
          <button
            type="button"
            aria-label={`重命名对话：${session.title}`}
            onClick={startEditing}
            disabled={isEditingDisabled || isDeleting}
            className="inline-flex rounded-lg p-2 text-zinc-400 opacity-100 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
          >
            <EditIcon />
          </button>

          <button
            type="button"
            aria-label={`删除对话：${session.title}`}
            onClick={() => onDeleteSession(session.id)}
            disabled={isEditingDisabled || isDeleting}
            className="inline-flex rounded-lg p-2 text-zinc-400 opacity-100 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
          >
            {isDeleting ? <span className="text-xs">…</span> : <DeleteIcon />}
          </button>
        </div>
      ) : null}
    </div>
  );
}
