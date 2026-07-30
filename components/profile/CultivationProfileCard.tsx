"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CULTIVATION_DIRECTIONS,
  type CultivationProfile,
} from "@/lib/cultivation-profile";
import { createClient } from "@/lib/supabase/client";

type CultivationProfileCardProps = {
  initialProfile: CultivationProfile;
};

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

/** 静态占位：本周打卡示意（后续对接真实数据） */
const MOCK_CHECKED_DAYS = [0, 1, 2, 4, 5];

export default function CultivationProfileCard({
  initialProfile,
}: CultivationProfileCardProps) {
  const router = useRouter();
  const [direction, setDirection] = useState(initialProfile.direction ?? "");
  const [customNote, setCustomNote] = useState(initialProfile.customNote ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  async function handleSave() {
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        data: {
          cultivation_direction: direction || null,
          cultivation_note: customNote.trim() || null,
        },
      });

      if (error) throw error;

      setSaveMessage("已保存修行档案");
      router.refresh();
    } catch {
      setSaveMessage("保存失败，请稍后重试");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-stone-50 to-amber-50/30">
      <div className="border-b border-stone-200/80 px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden>
            🪷
          </span>
          <h3 className="text-base font-medium text-stone-800">修行档案</h3>
        </div>
        <p className="mt-1 text-sm text-stone-500">
          记录您的修行方向，为 AI 导师提供长期记忆基础
        </p>
      </div>

      <div className="space-y-6 px-6 py-5">
        <div>
          <label className="text-sm font-medium text-stone-700">修行方向</label>
          <div className="mt-3 flex flex-wrap gap-2">
            {CULTIVATION_DIRECTIONS.map((item) => {
              const isSelected = direction === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDirection(isSelected ? "" : item)}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    isSelected
                      ? "bg-stone-800 text-white shadow-sm"
                      : "border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="cultivation-note"
            className="text-sm font-medium text-stone-700"
          >
            补充说明
          </label>
          <textarea
            id="cultivation-note"
            value={customNote}
            onChange={(event) => setCustomNote(event.target.value)}
            placeholder="例如：每日早晚课各念阿弥陀佛名号 108 遍…"
            rows={2}
            className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-100"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            className="inline-flex h-9 items-center justify-center rounded-full bg-stone-800 px-5 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "保存中…" : "保存档案"}
          </button>
          {saveMessage ? (
            <span
              className={`text-sm ${saveMessage.includes("失败") ? "text-red-600" : "text-emerald-600"}`}
            >
              {saveMessage}
            </span>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200/80 bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-stone-700">修行计划</h4>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                即将上线
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              设定阶段性修行目标，追踪精进历程
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>本月目标进度</span>
                <span>3 / 7 天</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-stone-500"
                  style={{ width: "43%" }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-stone-700">每日功课</h4>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
                示例
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              记录每日功课打卡，养成恒常精进的习惯
            </p>
            <div className="mt-4 flex justify-between gap-1">
              {WEEKDAYS.map((day, index) => {
                const isChecked = MOCK_CHECKED_DAYS.includes(index);

                return (
                  <div key={day} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] text-stone-400">{day}</span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                        isChecked
                          ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-stone-50 text-stone-300 ring-1 ring-stone-100"
                      }`}
                    >
                      {isChecked ? "✓" : "·"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
