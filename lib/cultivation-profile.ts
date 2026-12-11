// lib/cultivation-profile.ts
// 🧠 支柱四：记忆与数据制度（成长画像与记忆提炼）

// ─── 1. 画像核心结构（全部集中在此文件） ───────────────────────────
export type CultivationProfile = {
  userId: string;
  personality: {
    pace: string;           // 节奏：如“急性子/慢性子”
    focus: string;          // 焦点：如“重得失/重关系/重内心”
    pattern: string[];      // 重复模式：如“讨好型人格”、“回避冲突”
  };
  coreIssues: {
    themes: string[];       // 高频话题：如“职场焦虑”、“原生家庭”
    triggers: string[];     // 情绪触发点：如“被否定”、“计划被打乱”
  };
  growth: {
    milestones: string[];   // 关键转变：如“决定停止内耗”
    lastActiveAt: string;   // 最近活跃时间
  };
  consentGiven: boolean;    // 是否同意沉淀画像（隐私底线）
  createdAt: string;
  updatedAt: string;
};

// ─── 2. 默认画像初始化 ─────────────────────────────────────────
export function createDefaultProfile(userId: string): CultivationProfile {
  return {
    userId,
    personality: { pace: "", focus: "", pattern: [] },
    coreIssues: { themes: [], triggers: [] },
    growth: { milestones: [], lastActiveAt: new Date().toISOString() },
    consentGiven: false, // 默认未授权，必须用户主动同意
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ─── 3. 记忆提取接口定义（预埋给未来的 API 层调用） ────────────────
export type MemoryExtraction = {
  newPatterns?: string[];
  newThemes?: string[];
  newTriggers?: string[];
  newMilestones?: string[];
};
// ─── 4. 补充工具函数（对接 UI 层） ─────────────────────────────
// 格式化日期显示
export function formatUserDate(dateString: string | undefined): string {
  if (!dateString) return "未知";
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// 从 userMetadata 中解析出成长画像
export function parseCultivationProfile(
  userMetadata: Record<string, unknown> | undefined
): CultivationProfile {
  // 如果 userMetadata 里预存了 cultivationProfile，则使用它
  if (userMetadata?.cultivationProfile) {
    return userMetadata.cultivationProfile as CultivationProfile;
  }
  // 否则，返回一个默认的空白画像兜底
  return createDefaultProfile("temp-id"); 
}
// ─── 5. 将画像组装为 Prompt 片段（供 API 层调用） ──────────────
export function buildCultivationPromptSection(profile: CultivationProfile | null): string {
  if (!profile) return "";
  
  const sections: string[] = [];
  
  if (profile.personality.pace) sections.push(`- 节奏：${profile.personality.pace}`);
  if (profile.personality.focus) sections.push(`- 关注焦点：${profile.personality.focus}`);
  if (profile.personality.pattern.length > 0) sections.push(`- 重复模式：${profile.personality.pattern.join("、")}`);
  
  if (profile.coreIssues.themes.length > 0) sections.push(`- 高频困惑：${profile.coreIssues.themes.join("、")}`);
  if (profile.coreIssues.triggers.length > 0) sections.push(`- 情绪触发点：${profile.coreIssues.triggers.join("、")}`);
  
  if (profile.growth.milestones.length > 0) sections.push(`- 成长节点：${profile.growth.milestones.join("、")}`);

  if (sections.length === 0) return "";

  return `
【用户画像参考】
${sections.join("\n")}
（请在陪伴中自然结合这些信息，但不要生硬地直接背诵或复述。）`.trim();
}
