"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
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
  onToggleSidebar?: () => void;
  onOpenPricing?: () => void;
  onOpenSearch?: () => void;
  onNavigate?: (view: "profile" | "brand" | "settings") => void;
  // 👇 加上这三行
  user?: {
    email?: string;
    name?: string;
    user_metadata?: { name?: string };   // 新增这行
  };
}; // 这是第19行原本的


export default function ChatSessionSidebar({
  sessions,
  activeSessionId,

  isLoading,
  isSwitching,
  deletingSessionId,
  disabled,
  onSelectSession,
  onDeleteSession,
  onRenameSession,

  onNewChat,
  user, // 👈 加上这个
  onToggleSidebar,
  onOpenPricing,
  onOpenSearch,
  onNavigate,
}: ChatSessionSidebarProps) {
  const router = useRouter();
  const supabase = createClient();
  const isEditingDisabled =
    disabled || isSwitching || deletingSessionId !== null;
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
   
      // 1. 创建一个 ref 绑定底部菜单的容器
  const userMenuRef = useRef<HTMLDivElement>(null);

  // 2. 监听全局点击，如果点击的不是这个容器内部，就关闭菜单
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
    // 👇 动态按时间分组（今天、昨天、YYYY-MM）
    const groupSessionsByDate = (sessions: ChatSessionSummary[]) => {
      const grouped: Record<string, ChatSessionSummary[]> = {};
      
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
  
      sessions.forEach((session) => {
        const time = session.created_at ? new Date(session.created_at).getTime() : Date.now();
        let groupKey = "";
  
        if (time >= todayStart) {
          groupKey = "今天";
        } else if (time >= yesterdayStart) {
          groupKey = "昨天";
        } else {
          const d = new Date(time);
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          groupKey = `${year}-${month}`;
        }
  
        if (!grouped[groupKey]) {
          grouped[groupKey] = [];
        }
        grouped[groupKey].push(session);
      });
  
      return grouped;
    };
  
    const groupedSessions = groupSessionsByDate(sessions);
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-100 bg-zinc-50/50">
            {/* --- 新增：顶部 Header 与 搜索框骨架 --- */}
            <div className="flex flex-col px-3 pt-3 pb-1">
            <div className="flex items-center justify-between mb-3 px-1">
          {/* 左侧：只保留标题 */}
          <div className="flex items-center">
            <span className="font-semibold text-zinc-700 text-[15px]">心灯</span>
          </div>

          {/* 右侧：搜索 + 折叠，并排排列 */}
          <div className="flex items-center gap-1">
                        {/* 1. 搜索按钮 */}
                        <button 
              type="button"
              onClick={onOpenSearch}
              className="p-1.5 rounded-md transition-colors text-zinc-500 hover:bg-zinc-200"
              title="搜索"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </button>

            {/* 2. 折叠按钮 */}
            <button 
              type="button"
              onClick={onToggleSidebar}
              className="p-1.5 rounded-md transition-colors text-zinc-500 hover:bg-zinc-200"
              title="折叠侧边栏"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
            </button>
          </div>
        </div>
        
        
      </div>

      {/* --- 原有的：新建对话按钮区 --- */}
      <div className="border-b border-zinc-100 p-3 pt-0">
        <button
          type="button"
          onClick={onNewChat}
          disabled={isEditingDisabled}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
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
                    <div className="space-y-5">
                    {Object.entries(groupedSessions).map(([dateLabel, groupSessions]) => (
                      <div key={dateLabel}>
                        <div className="px-2 mb-1.5 text-[13px] font-medium text-zinc-400">
                          {dateLabel}
                        </div>
                        <ul className="space-y-1">
                          {groupSessions.map((session) => (
                            <li key={session.id}>
                              <ChatSessionItem
                                session={session}
                                isActive={session.id === activeSessionId}
                                isDeleting={deletingSessionId === session.id}
                                isEditingDisabled={isEditingDisabled}
                                onSelectSession={onSelectSession}
                                onDeleteSession={onDeleteSession}
                                onRenameSession={onRenameSession}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  )}
      </div>
            {/* 👇 查看结缘入口（对齐 Perplexity 极简线框风） */}
            <div className="px-3 pb-2 pt-4">
        <button
          type="button"
          onClick={onOpenPricing}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-[13px] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
        >
          {/* 极简线框图标：类似卡片/护身符 */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" ry="2"></rect>
            <line x1="3" y1="10" x2="21" y2="10"></line>
            <line x1="9" y1="15" x2="15" y2="15"></line>
          </svg>
          查看结缘
        </button>
      </div>

            {/* 👇 底部用户/登录区 */}
            {user ? (
        /* 已登录：显示头像和菜单 */
        <div ref={userMenuRef} className="relative shrink-0 border-t border-zinc-100 p-3">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className={`flex w-full items-center justify-between rounded-lg px-2 py-2 transition-colors ${
              isUserMenuOpen ? "bg-zinc-200/50" : "hover:bg-zinc-200/50"
            }`}
          >
            <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-800 text-xs text-white uppercase">
                {(user?.user_metadata?.name?.[0] || user?.name?.[0] || user?.email?.[0] || "U").toUpperCase()}
              </div>
              <span className="text-[15px] font-medium text-zinc-700 truncate max-w-[120px]">
                {user?.user_metadata?.name || user?.name || user?.email?.split('@')[0] || "访客"}
              </span>
            </div>
            <span className="text-zinc-400 font-bold tracking-widest mt-[-4px]">...</span>
          </button>

          {isUserMenuOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-1 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg z-50">
                            <button 
                onClick={() => {
                  onNavigate?.("profile");
                  setIsUserMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-base">👤</span> 个人中心
              </button>
              
              <button 
                onClick={() => {
                  onNavigate?.("brand");
                  setIsUserMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-base">🏢</span> 同修共度
              </button>

              <button 
                onClick={() => {
                  onNavigate?.("settings");
                  setIsUserMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
              >
                <span className="text-base">⚙️</span> 系统设置
              </button>
              <div className="my-1 h-px w-full bg-zinc-100"></div>
              <button 
                onClick={async () => {
                  await supabase.auth.signOut();
                  setIsUserMenuOpen(false);
                  router.push("/login");
                  router.refresh();
                }}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <span className="text-base">🚪</span> 退出登录
              </button>
            </div>
          )}
        </div>
      ) : (
        /* 未登录：显示登录道场按钮 */
        <div className="shrink-0 border-t border-zinc-100 p-3">
          <button
            onClick={() => router.push("/login")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
          >
            <span className="text-base">🏮</span> 登录道场
          </button>
        </div>
      )}
    
    </aside>
  );
}
