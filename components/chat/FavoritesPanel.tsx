"use client";

import {
  formatFavoriteDate,
  type FavoriteListItem,
} from "@/lib/favorites";

type FavoritesPanelProps = {
  favorites: FavoriteListItem[];
  isLoading: boolean;
  removingMessageId: string | null;
  onGoToSession: (sessionId: string) => void;
  onRemoveFavorite: (messageId: string) => void;
};

export default function FavoritesPanel({
  favorites,
  isLoading,
  removingMessageId,
  onGoToSession,
  onRemoveFavorite,
}: FavoritesPanelProps) {
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <p className="text-sm text-zinc-400">加载收藏中…</p>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-2xl">
          ⭐
        </div>
        <h2 className="mt-4 text-base font-medium text-zinc-900">暂无收藏</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-500">
          在对话中点击消息旁的星星，即可收藏触动心灵的佛学金句与开示。
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6">
      <header className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
          我的收藏
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          共 {favorites.length} 条金句，按收藏时间倒序排列
        </p>
      </header>

      <ul className="space-y-4">
        {favorites.map((favorite) => {
          const isRemoving = removingMessageId === favorite.message_id;

          return (
            <li
              key={favorite.id}
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-amber-50/20 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="border-b border-zinc-100 px-5 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-400">
                      {formatFavoriteDate(favorite.created_at)}
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-zinc-700">
                      来自：{favorite.session_title}
                    </p>
                  </div>
                  <span className="shrink-0 text-base text-amber-400" aria-hidden>
                    ⭐
                  </span>
                </div>
              </div>

              <div className="px-5 py-4">
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-zinc-800">
                  {favorite.content}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-zinc-100 bg-zinc-50/50 px-5 py-3">
                <button
                  type="button"
                  onClick={() => onGoToSession(favorite.session_id)}
                  disabled={isRemoving}
                  className="text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-900 disabled:opacity-50"
                >
                  跳转到原对话 →
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveFavorite(favorite.message_id)}
                  disabled={isRemoving}
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isRemoving ? "移除中…" : "取消收藏"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
