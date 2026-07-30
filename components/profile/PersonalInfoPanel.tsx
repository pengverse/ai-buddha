"use client";

import { useEffect, useState } from "react";
import {
  formatUserDate,
  parseCultivationProfile,
  type CultivationProfile,
} from "@/lib/cultivation-profile";
import type { UserProfile } from "@/lib/user-profile";
import CultivationProfileCard from "./CultivationProfileCard";

type PersonalInfoPanelProps = {
  email: string;
  createdAt: string | undefined;
  userMetadata: Record<string, unknown> | undefined;
};

export default function PersonalInfoPanel({
  email: initialEmail,
  createdAt: initialCreatedAt,
  userMetadata,
}: PersonalInfoPanelProps) {
  const cultivationProfile: CultivationProfile =
    parseCultivationProfile(userMetadata);

  const [email, setEmail] = useState(initialEmail);
  const [createdAt, setCreatedAt] = useState(initialCreatedAt);
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await fetch("/api/user/profile");

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error ?? "无法加载个人资料");
        }

        const data = (await response.json()) as {
          profile?: UserProfile;
          email?: string;
          createdAt?: string;
        };

        if (cancelled) return;

        setEmail(data.email ?? initialEmail);
        setCreatedAt(data.createdAt ?? initialCreatedAt);
        setNickname(data.profile?.nickname ?? "");
        setBio(data.profile?.bio ?? "");
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "无法加载个人资料",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [initialEmail, initialCreatedAt]);

  async function handleSave() {
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname,
          bio,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "保存失败，请稍后重试");
      }

      const data = (await response.json()) as { profile?: UserProfile };
      if (data.profile) {
        setNickname(data.profile.nickname);
        setBio(data.profile.bio ?? "");
      }

      setSaveMessage("资料保存成功");
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : "保存失败，请稍后重试",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden>
            👤
          </span>
          <h2 className="text-base font-medium text-zinc-900">个人资料</h2>
        </div>

        {isLoading ? (
          <p className="mt-5 text-sm text-zinc-400">加载资料中…</p>
        ) : loadError ? (
          <p className="mt-5 text-sm text-red-600">{loadError}</p>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-nickname"
                className="text-sm text-zinc-500"
              >
                昵称
              </label>
              <input
                id="profile-nickname"
                type="text"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                maxLength={255}
                disabled={isSaving}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-100 disabled:opacity-60"
                placeholder="请输入昵称"
              />
            </div>

            <div>
              <label className="text-sm text-zinc-500">邮箱</label>
              <p className="mt-1.5 text-sm font-medium text-zinc-900">{email}</p>
            </div>

            <div>
              <label className="text-sm text-zinc-500">注册时间</label>
              <p className="mt-1.5 text-sm font-medium text-zinc-900">
                {formatUserDate(createdAt)}
              </p>
            </div>

            <div>
              <label htmlFor="profile-bio" className="text-sm text-zinc-500">
                个人简介 / 修行寄语
              </label>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                rows={3}
                disabled={isSaving}
                placeholder="写一句属于自己的修行寄语…"
                className="mt-1.5 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-100 disabled:opacity-60"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={isSaving || !nickname.trim()}
                className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "保存中…" : "保存修改"}
              </button>
              {saveMessage ? (
                <span
                  className={`text-sm ${
                    saveMessage.includes("成功")
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  {saveMessage}
                </span>
              ) : null}
            </div>
          </div>
        )}
      </section>

      <CultivationProfileCard initialProfile={cultivationProfile} />
    </div>
  );
}
