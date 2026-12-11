"use client";

import { CultivationProfile } from "@/lib/cultivation-profile";

type CultivationProfileCardProps = {
  profile: CultivationProfile | null;
};

export default function CultivationProfileCard({ profile }: CultivationProfileCardProps) {
  // 未登录或未沉淀画像时的兜底展示
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100/80 bg-white/70 p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.03)] backdrop-blur-md">
        <span className="text-3xl">🪷</span>
        <h3 className="mt-4 text-lg font-bold text-slate-800">心灯尚未点亮</h3>
        <p className="mt-2 text-sm text-slate-500">
          多和心灯聊聊，它会慢慢懂你。
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-slate-100/80 bg-white/70 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.03)] backdrop-blur-md">
      
      {/* 1. 性格倾向 */}
      <div>
        <h4 className="mb-3 text-sm font-semibold tracking-wider text-slate-400">
          性格倾向
        </h4>
        <div className="flex flex-wrap gap-2">
          {profile.personality.pace && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">
              节奏：{profile.personality.pace}
            </span>
          )}
          {profile.personality.focus && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
              焦点：{profile.personality.focus}
            </span>
          )}
          {profile.personality.pattern.map((item, index) => (
            <span key={index} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 2. 核心困惑 */}
      <div>
        <h4 className="mb-3 text-sm font-semibold tracking-wider text-slate-400">
          核心困惑
        </h4>
        <div className="flex flex-wrap gap-2">
          {profile.coreIssues.themes.map((item, index) => (
            <span key={index} className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-600">
              {item}
            </span>
          ))}
          {profile.coreIssues.triggers.map((item, index) => (
            <span key={index} className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-500">
              触发点：{item}
            </span>
          ))}
          {profile.coreIssues.themes.length === 0 && profile.coreIssues.triggers.length === 0 && (
            <span className="text-xs text-slate-400">暂无记录，慢慢聊聊看</span>
          )}
        </div>
      </div>

      {/* 3. 成长节点 */}
      <div>
        <h4 className="mb-3 text-sm font-semibold tracking-wider text-slate-400">
          成长轨迹
        </h4>
        <div className="flex flex-col gap-2">
          {profile.growth.milestones.map((item, index) => (
            <div key={index} className="flex items-start gap-2 text-xs text-slate-600">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              {item}
            </div>
          ))}
          {profile.growth.milestones.length === 0 && (
            <span className="text-xs text-slate-400">还没留下足迹，不急，慢慢走。</span>
          )}
        </div>
      </div>

    </div>
  );
}