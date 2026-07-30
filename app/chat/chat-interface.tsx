"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import ChatSessionSidebar from "@/components/chat/ChatSessionSidebar";
import FavoritesPanel from "@/components/chat/FavoritesPanel";
import MessageFavoriteButton from "@/components/chat/MessageFavoriteButton";
import {
  CHAT_SESSION_HEADER,
  parseChatSessionIdFromHeader,
} from "@/lib/chat-session-header";
import type { ChatSessionSummary } from "@/lib/chat-history";
import type { FavoriteListItem } from "@/lib/favorites";
import {
  KNOWLEDGE_SOURCES_HEADER,
  parseKnowledgeSourcesFromHeader,
} from "@/lib/knowledge-sources";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

type MainView = "chat" | "favorites";

type ChatInterfaceProps = {
  initialSessionId?: string | null;
  initialMessages?: Message[];
  initialSessions?: ChatSessionSummary[];
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "您好，我是鹏界 AI 佛学导师。我是一位以佛法经论为根基的 AI 助手，不具备神通，不代受业果。您可以向我提问任何关于佛法的问题，我会依据知识库资料，以正信正见为您解答。",
};

function buildInitialMessages(initialMessages?: Message[]): Message[] {
  if (initialMessages && initialMessages.length > 0) {
    return initialMessages;
  }

  return [WELCOME_MESSAGE];
}

async function streamChatResponse(
  messages: Pick<Message, "role" | "content">[],
  sessionId: string | null,
  onDelta: (text: string) => void,
): Promise<{ sources: string[]; sessionId: string | null }> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      sessionId,
    }),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(data?.error ?? "请求失败，请稍后重试");
  }

  const sources = parseKnowledgeSourcesFromHeader(
    response.headers.get(KNOWLEDGE_SOURCES_HEADER),
  );
  const nextSessionId = parseChatSessionIdFromHeader(
    response.headers.get(CHAT_SESSION_HEADER),
  );

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("无法读取回复流");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;

      const data = trimmed.slice(5).trim();
      if (!data || data === "[DONE]") continue;

      try {
        const parsed = JSON.parse(data) as {
          choices?: { delta?: { content?: string } }[];
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch {
        // Skip malformed stream chunks.
      }
    }
  }

  return { sources, sessionId: nextSessionId };
}

async function fetchSessionList(): Promise<ChatSessionSummary[]> {
  const response = await fetch("/api/chat/sessions");

  if (!response.ok) {
    throw new Error("无法加载历史对话");
  }

  const data = (await response.json()) as { sessions?: ChatSessionSummary[] };
  return data.sessions ?? [];
}

async function fetchSessionMessages(sessionId: string): Promise<Message[]> {
  const response = await fetch(`/api/chat/sessions/${sessionId}`);

  if (!response.ok) {
    throw new Error("无法加载对话内容");
  }

  const data = (await response.json()) as {
    messages?: { id: string; role: "user" | "assistant"; content: string }[];
  };

  return (data.messages ?? []).map((message) => ({
    id: message.id,
    role: message.role,
    content: message.content,
  }));
}

async function fetchFavoriteMessageIds(sessionId: string): Promise<string[]> {
  const response = await fetch(
    `/api/chat/favorites?sessionId=${encodeURIComponent(sessionId)}`,
  );

  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as { messageIds?: string[] };
  return data.messageIds ?? [];
}

async function fetchAllFavorites(): Promise<FavoriteListItem[]> {
  const response = await fetch("/api/chat/favorites");

  if (!response.ok) {
    throw new Error("无法加载收藏列表");
  }

  const data = (await response.json()) as { favorites?: FavoriteListItem[] };
  return data.favorites ?? [];
}

export default function ChatInterface({
  initialSessionId = null,
  initialMessages,
  initialSessions = [],
}: ChatInterfaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionFromUrl = searchParams.get("session");

  const [sessionId, setSessionId] = useState<string | null>(initialSessionId);
  const [messages, setMessages] = useState<Message[]>(() =>
    buildInitialMessages(initialMessages),
  );
  const [sessions, setSessions] = useState<ChatSessionSummary[]>(initialSessions);
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSessionsLoading, setIsSessionsLoading] = useState(
    initialSessions.length === 0,
  );
  const [isSwitchingSession, setIsSwitchingSession] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(() => new Set());
  const [togglingFavoriteId, setTogglingFavoriteId] = useState<string | null>(
    null,
  );
  const [mainView, setMainView] = useState<MainView>("chat");
  const [allFavorites, setAllFavorites] = useState<FavoriteListItem[]>([]);
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(false);
  const [removingFavoriteMessageId, setRemovingFavoriteMessageId] = useState<
    string | null
  >(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const skipUrlSyncRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const refreshSessions = useCallback(async () => {
    try {
      const nextSessions = await fetchSessionList();
      setSessions(nextSessions);
    } catch {
      // Keep existing list on refresh failure.
    } finally {
      setIsSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialSessions.length === 0) {
      void refreshSessions();
    }
  }, [initialSessions.length, refreshSessions]);

  const loadFavorites = useCallback(async (targetSessionId: string) => {
    const messageIds = await fetchFavoriteMessageIds(targetSessionId);
    setFavoritedIds(new Set(messageIds));
  }, []);

  useEffect(() => {
    if (sessionId) {
      void loadFavorites(sessionId);
      return;
    }

    setFavoritedIds(new Set());
  }, [sessionId, loadFavorites]);

  const loadAllFavorites = useCallback(async () => {
    setIsFavoritesLoading(true);

    try {
      const favorites = await fetchAllFavorites();
      setAllFavorites(favorites);
    } catch {
      setAllFavorites([]);
    } finally {
      setIsFavoritesLoading(false);
    }
  }, []);

  const loadSessionById = useCallback(async (targetSessionId: string) => {
    setMainView("chat");
    setIsSwitchingSession(true);

    try {
      const [loadedMessages, favoriteIds] = await Promise.all([
        fetchSessionMessages(targetSessionId),
        fetchFavoriteMessageIds(targetSessionId),
      ]);
      setSessionId(targetSessionId);
      setMessages(loadedMessages);
      setFavoritedIds(new Set(favoriteIds));
      setSidebarOpen(false);
    } catch {
      router.replace("/chat", { scroll: false });
      setSessionId(null);
      setMessages([WELCOME_MESSAGE]);
    } finally {
      setIsSwitchingSession(false);
    }
  }, [router]);

  useEffect(() => {
    if (skipUrlSyncRef.current) {
      skipUrlSyncRef.current = false;
      return;
    }

    if (isSubmitting || isSwitchingSession) return;

    if (!sessionFromUrl) {
      if (sessionId !== null) {
        setSessionId(null);
        setMessages([WELCOME_MESSAGE]);
        setFavoritedIds(new Set());
      }
      return;
    }

    if (sessionFromUrl === sessionId) return;

    void loadSessionById(sessionFromUrl);
  }, [
    sessionFromUrl,
    sessionId,
    isSubmitting,
    isSwitchingSession,
    loadSessionById,
  ]);

  function syncSessionToUrl(nextSessionId: string | null) {
    skipUrlSyncRef.current = true;

    if (nextSessionId) {
      router.replace(`/chat?session=${nextSessionId}`, { scroll: false });
      return;
    }

    router.replace("/chat", { scroll: false });
  }

  function handleNewChat() {
    if (isSubmitting || isSwitchingSession) return;

    setMainView("chat");
    setSessionId(null);
    setMessages([WELCOME_MESSAGE]);
    setFavoritedIds(new Set());
    setSidebarOpen(false);
    syncSessionToUrl(null);
    textareaRef.current?.focus();
  }

  function handleSelectSession(targetSessionId: string) {
    if (
      isSubmitting ||
      isSwitchingSession ||
      deletingSessionId !== null ||
      targetSessionId === sessionId
    ) {
      return;
    }

    setMainView("chat");
    syncSessionToUrl(targetSessionId);
    void loadSessionById(targetSessionId);
  }

  function handleOpenFavorites() {
    if (isSubmitting || isSwitchingSession || deletingSessionId !== null) {
      return;
    }

    setMainView("favorites");
    setSidebarOpen(false);
    void loadAllFavorites();
  }

  function handleGoToSessionFromFavorite(targetSessionId: string) {
    setMainView("chat");
    syncSessionToUrl(targetSessionId);
    void loadSessionById(targetSessionId);
  }

  async function handleRemoveFavoriteFromPanel(messageId: string) {
    if (removingFavoriteMessageId !== null) return;

    setRemovingFavoriteMessageId(messageId);

    try {
      const response = await fetch("/api/chat/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "取消收藏失败");
      }

      setAllFavorites((prev) =>
        prev.filter((favorite) => favorite.message_id !== messageId),
      );

      setFavoritedIds((prev) => {
        if (!prev.has(messageId)) return prev;

        const next = new Set(prev);
        next.delete(messageId);
        return next;
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "取消收藏失败，请稍后重试";
      window.alert(errorMessage);
    } finally {
      setRemovingFavoriteMessageId(null);
    }
  }

  async function handleDeleteSession(targetSessionId: string) {
    if (isSubmitting || isSwitchingSession || deletingSessionId !== null) {
      return;
    }

    const confirmed = window.confirm("确定删除此对话？删除后无法恢复。");
    if (!confirmed) return;

    setDeletingSessionId(targetSessionId);

    try {
      const response = await fetch(`/api/chat/sessions/${targetSessionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "删除失败，请稍后重试");
      }

      setSessions((prev) =>
        prev.filter((session) => session.id !== targetSessionId),
      );

      if (targetSessionId === sessionId) {
        handleNewChat();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "删除失败，请稍后重试";
      window.alert(errorMessage);
    } finally {
      setDeletingSessionId(null);
    }
  }

  async function handleRenameSession(sessionId: string, title: string) {
    const response = await fetch(`/api/chat/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(data?.error ?? "重命名失败，请稍后重试");
    }

    const data = (await response.json()) as {
      session?: { id: string; title: string; created_at: string };
    };

    const nextTitle = data.session?.title ?? title;

    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId ? { ...session, title: nextTitle } : session,
      ),
    );
  }

  async function syncMessagesAfterPersist(
    targetSessionId: string,
    assistantSources: string[],
  ) {
    const loadedMessages = await fetchSessionMessages(targetSessionId);

    if (assistantSources.length === 0) {
      setMessages(loadedMessages);
      return;
    }

    const lastAssistantIndex = loadedMessages.findLastIndex(
      (message) => message.role === "assistant",
    );

    setMessages(
      loadedMessages.map((message, index) =>
        index === lastAssistantIndex
          ? { ...message, sources: assistantSources }
          : message,
      ),
    );
  }

  async function handleToggleFavorite(message: Message) {
    if (
      !sessionId ||
      message.id === "welcome" ||
      !message.content.trim() ||
      togglingFavoriteId !== null
    ) {
      return;
    }

    const isFavorited = favoritedIds.has(message.id);
    setTogglingFavoriteId(message.id);

    try {
      if (isFavorited) {
        const response = await fetch("/api/chat/favorites", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId: message.id }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error ?? "取消收藏失败");
        }

        setFavoritedIds((prev) => {
          const next = new Set(prev);
          next.delete(message.id);
          return next;
        });

        if (mainView === "favorites") {
          setAllFavorites((prev) =>
            prev.filter((favorite) => favorite.message_id !== message.id),
          );
        }
      } else {
        const response = await fetch("/api/chat/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            messageId: message.id,
            content: message.content,
          }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error ?? "收藏失败");
        }

        setFavoritedIds((prev) => new Set(prev).add(message.id));
      }

      if (mainView === "favorites") {
        void loadAllFavorites();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "操作失败，请稍后重试";
      window.alert(errorMessage);
    } finally {
      setTogglingFavoriteId(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isSubmitting) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    const assistantId = crypto.randomUUID();
    const nextMessages = [
      ...messages,
      userMessage,
      { id: assistantId, role: "assistant" as const, content: "" },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsSubmitting(true);

    const history = nextMessages
      .filter((message) => message.id !== "welcome")
      .filter((message) => message.content.trim().length > 0)
      .map(({ role, content }) => ({ role, content }));

    try {
      const { sources, sessionId: returnedSessionId } = await streamChatResponse(
        history,
        sessionId,
        (delta) => {
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: message.content + delta }
                : message,
            ),
          );
        },
      );

      if (returnedSessionId && returnedSessionId !== sessionId) {
        setSessionId(returnedSessionId);
        syncSessionToUrl(returnedSessionId);
      }

      const activeSessionId = returnedSessionId ?? sessionId;
      if (activeSessionId) {
        await syncMessagesAfterPersist(activeSessionId, sources);
        await loadFavorites(activeSessionId);
      } else if (sources.length > 0) {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId ? { ...message, sources } : message,
          ),
        );
      }

      void refreshSessions();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "请求失败，请稍后重试";

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: `抱歉，暂时无法回答您的问题：${errorMessage}`,
              }
            : message,
        ),
      );
    } finally {
      setIsSubmitting(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const isWaitingForFirstToken =
    isSubmitting &&
    messages.at(-1)?.role === "assistant" &&
    messages.at(-1)?.content === "";

  return (
    <div className="flex h-full min-h-0 flex-1">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="关闭历史对话"
          className="fixed inset-0 z-40 bg-black/20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div
        className={`${
          sidebarOpen
            ? "fixed inset-y-0 left-0 z-50 flex md:relative md:z-auto"
            : "hidden md:flex"
        }`}
      >
        <ChatSessionSidebar
          sessions={sessions}
          activeSessionId={sessionId}
          isFavoritesActive={mainView === "favorites"}
          isLoading={isSessionsLoading}
          isSwitching={isSwitchingSession}
          deletingSessionId={deletingSessionId}
          disabled={isSubmitting}
          onSelectSession={handleSelectSession}
          onDeleteSession={(sessionId) => void handleDeleteSession(sessionId)}
          onRenameSession={handleRenameSession}
          onOpenFavorites={handleOpenFavorites}
          onNewChat={handleNewChat}
        />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
        <header className="flex shrink-0 items-center gap-3 border-b border-zinc-100 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 px-3 text-sm text-zinc-600 transition-colors hover:bg-zinc-50 md:hidden"
          >
            历史
          </button>
          <Link
            href="/"
            className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
          >
            ← 返回首页
          </Link>
          <h1 className="truncate text-sm font-medium text-zinc-900 sm:text-base">
            {mainView === "favorites" ? "我的收藏" : "鹏界 AI 佛学导师"}
          </h1>
          {isSwitchingSession ? (
            <span className="ml-auto text-xs text-zinc-400">加载中…</span>
          ) : null}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {mainView === "favorites" ? (
            <FavoritesPanel
              favorites={allFavorites}
              isLoading={isFavoritesLoading}
              removingMessageId={removingFavoriteMessageId}
              onGoToSession={handleGoToSessionFromFavorite}
              onRemoveFavorite={(messageId) =>
                void handleRemoveFavoriteFromPanel(messageId)
              }
            />
          ) : (
            <div className="px-4 py-6 sm:px-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((message) => {
              if (
                message.role === "assistant" &&
                message.content === "" &&
                isSubmitting
              ) {
                return null;
              }

              const isAiMessage = message.role === "assistant";
              const canFavorite =
                sessionId !== null &&
                message.id !== "welcome" &&
                message.content.trim().length > 0;
              const isFavorited = favoritedIds.has(message.id);

              return (
                <div
                  key={message.id}
                  className={`group/message flex items-start gap-2 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {canFavorite && message.role === "assistant" ? (
                    <MessageFavoriteButton
                      isFavorited={isFavorited}
                      isLoading={togglingFavoriteId === message.id}
                      disabled={isSubmitting || isSwitchingSession}
                      onToggle={() => void handleToggleFavorite(message)}
                    />
                  ) : null}

                  <div className="max-w-[85%] sm:max-w-[75%]">
                    <div
                      className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
                        message.role === "user"
                          ? "bg-zinc-900 text-white"
                          : "bg-zinc-50 text-zinc-800"
                      }`}
                    >
                      {message.content}
                    </div>

                    {isAiMessage &&
                      message.sources &&
                      message.sources.length > 0 && (
                        <div className="mt-2 border-t border-zinc-100 pt-2 text-xs text-zinc-500">
                          <span className="font-medium">📖 参考来源：</span>
                          {message.sources.map((source, index) => (
                            <span
                              key={`${message.id}-source-${index}`}
                              className="mr-2 mt-1 inline-block rounded bg-zinc-100 px-2 py-0.5"
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>

                  {canFavorite && message.role === "user" ? (
                    <MessageFavoriteButton
                      isFavorited={isFavorited}
                      isLoading={togglingFavoriteId === message.id}
                      disabled={isSubmitting || isSwitchingSession}
                      onToggle={() => void handleToggleFavorite(message)}
                    />
                  ) : null}
                </div>
              );
            })}
            {isWaitingForFirstToken && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-zinc-50 px-4 py-3 text-[15px] text-zinc-400">
                  正在思考…
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
              </div>
            </div>
          )}
        </div>

        {mainView === "chat" ? (
        <div className="shrink-0 border-t border-zinc-100 bg-white px-4 py-4 sm:px-6">
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-2 shadow-sm focus-within:border-zinc-300 focus-within:ring-2 focus-within:ring-zinc-100"
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请输入您的问题…"
              rows={1}
              disabled={isSubmitting || isSwitchingSession || deletingSessionId !== null}
              className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={
                !input.trim() ||
                isSubmitting ||
                isSwitchingSession ||
                deletingSessionId !== null
              }
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              发送
            </button>
          </form>
          <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-zinc-400">
          按 Enter 发送，Shift + Enter 换行
        </p>
        </div>
        ) : null}
      </div>
    </div>
  );
}
