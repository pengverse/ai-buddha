"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  formatFavoriteDate,
  type FavoriteListItem,
} from "@/lib/favorites";

export default function FavoritesPanel() {
  const [favorites, setFavorites] = useState<FavoriteListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/chat/favorites");

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error ?? "无法加载收藏列表");
        }

        const data = (await response.json()) as {
          favorites?: FavoriteListItem[];
        };

        if (!cancelled) {
          setFavorites(data.favorites ?? []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "无法加载收藏列表",
          );
          setFavorites([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadFavorites();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden>
          ⭐
        </span>
        <h2 className="text-base font-medium text-zinc-900">我的收藏</h2>
      </div>
      <p className="mt-1 text-sm text-zinc-500">
        收藏触动心灵的公案与经典句子，随时温习
      </p>

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <div className="rounded-xl border border-zinc-100 bg-zinc-50/50 px-4 py-8 text-center">
            <p className="text-sm text-zinc-400">加载收藏中…</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-100 bg-red-50/50 px-4 py-6 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center">
            <p className="text-sm text-zinc-500">暂无收藏</p>
            <p className="mt-1 text-xs text-zinc-400">
              在对话中点击消息旁的星星即可收藏金句
            </p>
            <Link
              href="/chat"
              className="mt-4 inline-flex text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-900"
            >
              去聊天 →
            </Link>
          </div>
        ) : (
          favorites.map((favorite) => (
            <article
              key={favorite.id}
              className="rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 transition-colors hover:border-zinc-200 hover:bg-zinc-50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-zinc-800">
                    {favorite.content}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    来自：{favorite.session_title}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {formatFavoriteDate(favorite.created_at)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                  金句
                </span>
              </div>

              <div className="mt-3 border-t border-zinc-100 pt-3">
                <Link
                  href={`/chat?session=${favorite.session_id}`}
                  className="text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-900"
                >
                  查看原对话 →
                </Link>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
