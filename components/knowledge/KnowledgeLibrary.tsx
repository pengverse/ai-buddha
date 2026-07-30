"use client";

import { useMemo, useState } from "react";
import {
  getCategoryBadgeClass,
  KNOWLEDGE_TABS,
  type KnowledgeCardItem,
  type KnowledgeTabId,
} from "@/lib/knowledge-categories";

type KnowledgeLibraryProps = {
  items: KnowledgeCardItem[];
};

export default function KnowledgeLibrary({ items }: KnowledgeLibraryProps) {
  const [activeTab, setActiveTab] = useState<KnowledgeTabId>("all");

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((item) => item.category === activeTab);
  }, [activeTab, items]);

  return (
    <>
      <div
        role="tablist"
        aria-label="知识库分类"
        className="mt-10 flex flex-wrap gap-2 border-b border-zinc-100 pb-4"
      >
        {KNOWLEDGE_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count =
            tab.id === "all"
              ? items.length
              : items.filter((item) => item.category === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm transition-colors ${
                isActive
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs ${isActive ? "text-zinc-300" : "text-zinc-400"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-zinc-200 px-6 py-12 text-center">
          <p className="text-sm text-zinc-500">该分类下暂无资料</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.filename}
              className="flex h-full min-h-[168px] flex-col rounded-xl border border-zinc-200 bg-white p-5"
            >
              <span
                className={`inline-flex w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryBadgeClass(item.category)}`}
              >
                已收录
              </span>
              <h2 className="mt-3 line-clamp-2 text-base font-medium leading-snug text-zinc-900">
                {item.title}
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-500">
                {item.excerpt}
              </p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
