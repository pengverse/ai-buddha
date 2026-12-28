"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import ChatSessionSidebar from "@/components/chat/ChatSessionSidebar";
import FavoritesPanel from "@/components/chat/FavoritesPanel";
import OfferingModal from "@/components/chat/OfferingModal";
import PricingModal from "@/components/chat/PricingModal";
import SearchModal from "@/components/chat/SearchModal";
import SettingsView from "@/components/settings/SettingsView";
import ProfileView from "@/components/profile/ProfileView";
import LifeTree from "@/components/profile/LifeTree";
import Footer from "@/components/Footer";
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

// --- 类型与常量 ---
type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

type MainView = "chat" | "favorites" | "profile" | "brand" | "settings";

type ChatInterfaceProps = {
  initialSessionId?: string | null;
  initialMessages?: Message[];
  initialSessions?: ChatSessionSummary[];
  user?: any;
  initialIsUnlocked?: boolean;
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content: "", 
};

// --- 辅助请求函数 ---
function buildInitialMessages(initialMessages?: Message[]): Message[] {
  if (initialMessages && initialMessages.length > 0) return initialMessages;
  return [WELCOME_MESSAGE];
}

async function streamChatResponse(
  messages: Pick<Message, "role" | "content">[],
  sessionId: string | null,
  onDelta: (text: string) => void
): Promise<{ sources: string[]; sessionId: string | null }> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, sessionId }),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? "请求失败，请稍后重试");
  }

  const sources = parseKnowledgeSourcesFromHeader(response.headers.get(KNOWLEDGE_SOURCES_HEADER));
  const nextSessionId = parseChatSessionIdFromHeader(response.headers.get(CHAT_SESSION_HEADER));

  const data = await response.json();
  if (data.reply) onDelta(data.reply);

  return { sources, sessionId: nextSessionId };
}

async function fetchSessionList(): Promise<ChatSessionSummary[]> {
  const response = await fetch("/api/chat/sessions");
  if (!response.ok) throw new Error("无法加载历史对话");
  const data = (await response.json()) as { sessions?: ChatSessionSummary[] };
  return data.sessions ?? [];
}

async function fetchSessionMessages(sessionId: string): Promise<Message[]> {
  const response = await fetch(`/api/chat/sessions/${sessionId}`);
  if (!response.ok) throw new Error("无法加载对话内容");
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
  const response = await fetch(`/api/chat/favorites?sessionId=${encodeURIComponent(sessionId)}`);
  if (!response.ok) return [];
  const data = (await response.json()) as { messageIds?: string[] };
  return data.messageIds ?? [];
}

async function fetchAllFavorites(): Promise<FavoriteListItem[]> {
  const response = await fetch("/api/chat/favorites");
  if (!response.ok) throw new Error("无法加载收藏列表");
  const data = (await response.json()) as { favorites?: FavoriteListItem[] };
  return data.favorites ?? [];
}

// --- 主组件 ---
export default function ChatInterface({
  initialSessionId = null,
  initialMessages,
  initialSessions = [],
  user,
  initialIsUnlocked = false,
}: ChatInterfaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionFromUrl = searchParams.get("session");

  // 核心状态
  const [sessionId, setSessionId] = useState<string | null>(initialSessionId);
  const [messages, setMessages] = useState<Message[]>(() => buildInitialMessages(initialMessages));
  const [sessions, setSessions] = useState<ChatSessionSummary[]>(initialSessions);
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSessionsLoading, setIsSessionsLoading] = useState(initialSessions.length === 0);
  const [isSwitchingSession, setIsSwitchingSession] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(() => new Set());
  const [togglingFavoriteId, setTogglingFavoriteId] = useState<string | null>(null);
  const [mainView, setMainView] = useState<MainView>("chat");
  const [allFavorites, setAllFavorites] = useState<FavoriteListItem[]>([]);
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(false);
  const [removingFavoriteMessageId, setRemovingFavoriteMessageId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 商业化解锁状态
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isOfferingModalOpen, setIsOfferingModalOpen] = useState(false);
  const [isInterceptModalOpen, setIsInterceptModalOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(Boolean(initialIsUnlocked));
  const [msgCount, setMsgCount] = useState(0);
  const [chatStartTime] = useState(Date.now());
  const LIMIT_COUNT = 3;
  const LIMIT_TIME_MINUTES = 10;

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const skipUrlSyncRef = useRef(false);

  // 空状态判断 (没有用户发言时)
  const isChatEmpty = messages.filter(m => m.role === "user").length === 0;

  // --- 副作用 ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const refreshSessions = useCallback(async () => {
    try {
      const nextSessions = await fetchSessionList();
      setSessions(nextSessions);
    } catch { } finally {
      setIsSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialSessions.length === 0) void refreshSessions();
  }, [initialSessions.length, refreshSessions]);

  const loadFavorites = useCallback(async (targetSessionId: string) => {
    const messageIds = await fetchFavoriteMessageIds(targetSessionId);
    setFavoritedIds(new Set(messageIds));
  }, []);

  useEffect(() => {
    if (sessionId) void loadFavorites(sessionId);
    else setFavoritedIds(new Set());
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
  }, [sessionFromUrl, sessionId, isSubmitting, isSwitchingSession, loadSessionById]);

  // --- 动作函数 ---
  function syncSessionToUrl(nextSessionId: string | null) {
    skipUrlSyncRef.current = true;
    if (nextSessionId) window.history.replaceState(null, "", `/chat?session=${nextSessionId}`);
    else window.history.replaceState(null, "", "/chat");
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
    if (isSubmitting || isSwitchingSession || deletingSessionId !== null || targetSessionId === sessionId) return;
    setMainView("chat");
    syncSessionToUrl(targetSessionId);
    void loadSessionById(targetSessionId);
  }

  function handleOpenFavorites() {
    if (isSubmitting || isSwitchingSession || deletingSessionId !== null) return;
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
      await fetch("/api/chat/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      });
      setAllFavorites((prev) => prev.filter((f) => f.message_id !== messageId));
      setFavoritedIds((prev) => {
        const next = new Set(prev);
        next.delete(messageId);
        return next;
      });
    } catch (error) {
      console.error(error);
    } finally {
      setRemovingFavoriteMessageId(null);
    }
  }

  async function handleDeleteSession(targetSessionId: string) {
    if (isSubmitting || isSwitchingSession || deletingSessionId !== null) return;
    if (!window.confirm("确定删除此对话？")) return;
    setDeletingSessionId(targetSessionId);
    try {
      await fetch(`/api/chat/sessions/${targetSessionId}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s.id !== targetSessionId));
      if (targetSessionId === sessionId) handleNewChat();
    } catch (error) {
      console.error(error);
    } finally {
      setDeletingSessionId(null);
    }
  }

  async function handleRenameSession(targetSessionId: string, title: string) {
    const response = await fetch(`/api/chat/sessions/${targetSessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!response.ok) throw new Error("重命名失败");
    const data = await response.json();
    const nextTitle = data.session?.title ?? title;
    setSessions((prev) => prev.map((s) => s.id === targetSessionId ? { ...s, title: nextTitle } : s));
  }

  async function handleToggleFavorite(message: Message) {
    if (!sessionId || message.id === "welcome" || !message.content.trim() || togglingFavoriteId !== null) return;
    const isFavorited = favoritedIds.has(message.id);
    setTogglingFavoriteId(message.id);
    try {
      await fetch("/api/chat/favorites", {
        method: isFavorited ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isFavorited ? { messageId: message.id } : { sessionId, messageId: message.id, content: message.content }),
      });
      setFavoritedIds((prev) => {
        const next = new Set(prev);
        if (isFavorited) next.delete(message.id);
        else next.add(message.id);
        return next;
      });
    } catch (error) {
      console.error(error);
    } finally {
      setTogglingFavoriteId(null);
    }
  }

  // --- 提交流程 ---
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSubmitting) return;

    // 商业化拦截
    if (!isUnlocked) {
      const isCountReached = msgCount >= LIMIT_COUNT;
      const isTimeReached = (Date.now() - chatStartTime) > LIMIT_TIME_MINUTES * 60 * 1000;
      if (isCountReached || isTimeReached) {
        setIsInterceptModalOpen(true);
        return; 
      }
    }

    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content: trimmed };
    const assistantId = crypto.randomUUID();
    const nextMessages = [...messages, userMessage, { id: assistantId, role: "assistant" as const, content: "" }];

    setMessages(nextMessages);
    setInput("");
    setIsSubmitting(true);
    setMsgCount((prev) => prev + 1);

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
              message.id === assistantId ? { ...message, content: message.content + delta } : message
            )
          );
        }
      );

      if (returnedSessionId && returnedSessionId !== sessionId) {
        setSessionId(returnedSessionId);
        syncSessionToUrl(returnedSessionId);
      }

      const activeSessionId = returnedSessionId ?? sessionId;
      if (activeSessionId) {
        await loadFavorites(activeSessionId);
      } else if (sources.length > 0) {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId ? { ...message, sources } : message
          )
        );
      }
      void refreshSessions(); // 👈 你图4里的第408行

      // 🔥 触发后台静默提炼（不影响前端体验）
      // 使用 nextMessages，确保包含了用户最新的提问
      fetch('/api/extract-journey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages, // 此时包含了用户最新发的话
          sessionId: activeSessionId,
        }),
      }).catch(err => console.error('静默提炼失败:', err));
      
    } catch (error) { // 👈 你图4里的第409行
      console.error("网络请求失败: ", error);
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? { ...message, content: "抱歉，心灯似乎有些恍惚，我们重新说一次好吗？" }
            : message
        )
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

  const isWaitingForFirstToken = isSubmitting && messages.at(-1)?.role === "assistant" && messages.at(-1)?.content === "";

  // --- 核心渲染 ---
  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
    {/* 移动端侧边栏遮罩 */}
     {sidebarOpen && (
      <div
       className="fixed inset-0 z-40 bg-black/30 md:hidden"
       onClick={() => setSidebarOpen(false)}
      />
    )}
      
      {/* 1. 侧边栏 */}
      <div
        className={`${
          sidebarOpen
            ? "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 bg-white shadow-xl md:relative md:z-auto md:bg-transparent md:shadow-none transition-all duration-300 ease-in-out"
            : "fixed inset-y-0 left-0 z-50 -translate-x-full md:relative md:translate-x-0 md:w-0 md:overflow-hidden transition-all duration-300 ease-in-out"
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
          onDeleteSession={(id) => void handleDeleteSession(id)}
          onRenameSession={handleRenameSession}
          onOpenFavorites={handleOpenFavorites}
          onNewChat={handleNewChat}
          user={user}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onOpenPricing={() => setIsPricingOpen(true)}
          onOpenSearch={() => setIsSearchModalOpen(true)}
          onNavigate={(view) => {
            if (view === "settings") {
              setIsSettingsOpen(true);
            } else {
              setMainView(view);
            }
          }}
        />
      </div>

      {/* 2. 主聊天区 */}
      <div className="flex h-full min-w-0 flex-1 flex-col bg-white">
        
        {/* 顶部导航 */}
        <header className="flex shrink-0 items-center gap-3 border-b border-zinc-100 px-4 py-3 sm:px-6">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="hidden md:flex items-center justify-center p-1.5 text-zinc-500 hover:bg-zinc-100 rounded-md transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 px-3 text-sm text-zinc-600 transition-colors hover:bg-zinc-50 md:hidden"
          >
            历史
          </button>
          <h1 className="truncate text-sm font-medium text-zinc-900 sm:text-base">
            {mainView === "favorites" ? "我的收藏" : "心灯"}
          </h1>
          {isSwitchingSession && <span className="ml-auto text-xs text-zinc-400">加载中...</span>}
        </header>

        {/* 👇 核心改变：把整个内容区作为一个统一的容器，根据状态切换布局 */}
        
        {mainView === "profile" ? (
                  <ProfileView
                  user={user}
                  isUnlocked={isUnlocked} // 👈 加上这一行
                  onOpenPricing={() => setIsPricingOpen(true)}
                />
        ) : mainView === "brand" ? (
          <div className="flex-1 w-full h-full flex items-center justify-center bg-[#fcfbf9] animate-in fade-in duration-700 overflow-hidden">
  <LifeTree />
</div>
        
        ) : isChatEmpty ? (
          /* 空状态：Logo和输入框作为一个整体，在屏幕正中间完美居中，距离紧凑 */
          <div className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6 w-full">
            <div className="w-full max-w-3xl flex flex-col items-center">
              {/* Logo 区 */}
              <div className="flex flex-col items-center justify-center mb-10 opacity-95">
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <img src="/logo.png" alt="心灯图标" className="w-12 h-12 object-contain mix-blend-multiply animate-[spin_20s_linear_infinite]" />
                  <span className="text-3xl font-bold text-zinc-800 tracking-[0.15em] font-zen">心灯</span>
                </div>
                <p className="text-[20px] text-zinc-500 font-zen tracking-[0.1em] mt-1">
                  灯照千年暗，心见本来人
                </p>
              </div>

              {/* 输入框区 */}
              <div className="w-full">
                <form onSubmit={handleSubmit} className="flex items-end gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-2 shadow-sm focus-within:border-zinc-300 focus-within:bg-white transition-all">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="写下此刻想理清的事……."
                    rows={1}
                    className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[16px] text-zinc-900 outline-none placeholder:text-zinc-400"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    发送
                  </button>
                </form>
                <p className="mt-2 text-center text-[13px] text-zinc-400">
                  按 Enter 发送，Shift + Enter 换行
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* 聊天状态：消息列表上滑，输入框永远沉底 */
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-6">
                {messages.map((message) => {
                  if (message.id === "welcome") return null;
                  if (message.role === "assistant" && message.content === "" && isSubmitting) return null;

                  const isAiMessage = message.role === "assistant";
                  const canFavorite = sessionId !== null && message.id !== "welcome" && message.content.trim().length > 0;

                  return (
                    <div key={message.id} className={`group/message flex items-start gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${message.role === "user" ? "items-end" : "items-start"}`}>
                        <div className={`rounded-2xl px-4 py-3 text-[16px] leading-7 whitespace-pre-wrap ${message.role === "user" ? "bg-zinc-900 text-white font-sans" : "bg-zinc-50 text-zinc-800 font-zen"}`}>
                          {message.content}
                        </div>

                        {isAiMessage && message.sources && message.sources.length > 0 && (
                          <div className="mt-2 border-t border-zinc-100 pt-2 text-xs text-zinc-500">
                            <span className="font-medium">参考来源：</span>
                            {message.sources.map((source, index) => (
                              <span key={`${message.id}-source-${index}`} className="mr-2 mt-1 inline-block rounded bg-zinc-100 px-2 py-0.5">{source}</span>
                            ))}
                          </div>
                        )}

                        {/* 悬浮操作栏 */}
                        <div className="mt-1 flex items-center gap-3 px-1 text-zinc-400 opacity-0 transition-opacity duration-200 group-hover/message:opacity-100">
                          {message.role === "user" ? (
                            <>
                              <button type="button" onClick={() => navigator.clipboard.writeText(message.content)} className="hover:text-zinc-700 transition-colors" title="复制">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                              </button>
                              <button type="button" onClick={() => setInput(message.content)} className="hover:text-zinc-700 transition-colors" title="编辑">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                              </button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => navigator.clipboard.writeText(message.content)} className="hover:text-zinc-700 transition-colors" title="复制">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                              </button>
                              {canFavorite && (
                                <button type="button" onClick={() => handleToggleFavorite(message)} className="hover:text-zinc-700 transition-colors" title="收藏">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                </button>
                              )}
                              <button type="button" onClick={() => console.log("重新生成")} className="hover:text-zinc-700 transition-colors" title="重新生成">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isWaitingForFirstToken && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-zinc-50 px-4 py-3 text-[15px] text-zinc-400">正在思考...</div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* 底部输入区 (聊天状态) */}
            <div className="shrink-0 bg-white border-t border-zinc-100 px-4 py-4 sm:px-6">
              
              {/* 拦截卡片 */}
              {isInterceptModalOpen && !isUnlocked && (
                <div className="mx-auto mb-3 flex max-w-3xl flex-col items-start justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900">您已用完当前的免费体验额度。</h4>
                    <p className="mt-1 text-sm text-zinc-500">如需继续使用 AI 对话与思维梳理服务，可查看方案解锁对应数字访问权限。</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => handleNewChat()} className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">暂歇片刻</button>
                    <button type="button" onClick={() => setIsPricingOpen(true)} className="rounded-full bg-teal-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-900 transition-colors">查看方案</button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-2 shadow-sm focus-within:border-zinc-300 focus-within:bg-white transition-all">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="请输入您的问题..."
                  rows={1}
                  disabled={isSubmitting || isSwitchingSession || deletingSessionId !== null || isInterceptModalOpen}
                  className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[16px] text-zinc-900 outline-none placeholder:text-zinc-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSubmitting || isSwitchingSession || deletingSessionId !== null || isInterceptModalOpen}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  发送
                </button>
              </form>
              <p className="mx-auto mt-2 max-w-3xl text-center text-[13px] text-zinc-400">
                按 Enter 发送，Shift + Enter 换行
              </p>
            </div>
          </>
        )}
      </div>

      
      <PricingModal 
        isOpen={isPricingOpen} 
        onClose={() => setIsPricingOpen(false)} 
      />
            <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        sessions={sessions}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
      />
                 {isSettingsOpen && (
        <SettingsView onClose={() => setIsSettingsOpen(false)} />
      )}
    </div>
  );
}