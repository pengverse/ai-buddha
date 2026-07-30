"use client";

import { useState } from "react";
import ChatHistoryPanel from "./ChatHistoryPanel";
import FavoritesPanel from "./FavoritesPanel";
import PersonalInfoPanel from "./PersonalInfoPanel";

type TabId = "profile" | "history" | "favorites";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "profile", label: "个人资料", icon: "👤" },
  { id: "history", label: "历史聊天", icon: "📝" },
  { id: "favorites", label: "我的收藏", icon: "⭐" },
];

type ProfileTabsProps = {
  email: string;
  createdAt: string | undefined;
  userMetadata: Record<string, unknown> | undefined;
};

export default function ProfileTabs({
  email,
  createdAt,
  userMetadata,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  return (
    <div>
      <div
        role="tablist"
        aria-label="个人中心"
        className="flex gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              <span aria-hidden>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6" role="tabpanel">
        {activeTab === "profile" ? (
          <PersonalInfoPanel
            email={email}
            createdAt={createdAt}
            userMetadata={userMetadata}
          />
        ) : null}
        {activeTab === "history" ? <ChatHistoryPanel /> : null}
        {activeTab === "favorites" ? <FavoritesPanel /> : null}
      </div>
    </div>
  );
}
