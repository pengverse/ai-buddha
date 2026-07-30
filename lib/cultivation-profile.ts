/** 修行方向预设选项 */
export const CULTIVATION_DIRECTIONS = [
  "念佛",
  "打坐",
  "禅修",
  "持戒",
  "读经",
  "布施",
  "忏悔",
] as const;

export type CultivationDirection = (typeof CULTIVATION_DIRECTIONS)[number];

/** 存储于 Supabase user_metadata 的修行档案结构（为 AI 长期记忆预留） */
export type CultivationProfile = {
  direction?: string;
  customNote?: string;
};

export function parseCultivationProfile(
  metadata: Record<string, unknown> | undefined,
): CultivationProfile {
  if (!metadata) return {};

  return {
    direction:
      typeof metadata.cultivation_direction === "string"
        ? metadata.cultivation_direction
        : undefined,
    customNote:
      typeof metadata.cultivation_note === "string"
        ? metadata.cultivation_note
        : undefined,
  };
}

export function formatUserDate(isoDate: string | undefined): string {
  if (!isoDate) return "—";

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(isoDate));
}

export function hasCultivationProfile(profile: CultivationProfile): boolean {
  return Boolean(profile.direction?.trim() || profile.customNote?.trim());
}

/** 将修行档案转为注入 System Prompt 的上下文段落 */
export function buildCultivationPromptSection(
  profile: CultivationProfile,
): string {
  if (!hasCultivationProfile(profile)) {
    return "";
  }

  const lines = ["## 用户修行档案（长期记忆）", ""];

  if (profile.direction?.trim()) {
    lines.push(`- 修行方向：${profile.direction.trim()}`);
  }

  if (profile.customNote?.trim()) {
    lines.push(`- 补充说明：${profile.customNote.trim()}`);
  }

  lines.push(
    "",
    "运用指引：",
    "1. 你已了解该用户的修行背景，请在对话中自然感知并运用，勿生硬复述档案内容或机械套用「根据您的档案」等句式。",
    "2. 当话题涉及修持、功课或精进时，优先结合其法门给出具体、可落地的建议，而非泛泛的励志鸡汤。",
    "3. 若用户主修某一法门（如念佛、打坐、禅修等），回答时可适当援引与该法门相应的经典要义与实修要点，但须依经不依人，不夸大神通。",
    "4. 保持稳重沉宁、充满同理心的陪伴姿态——先理解其处境与心境，再给予方向，像一位持续同行多年的善知识，而非一次性解答机器。",
  );

  return lines.join("\n");
}
