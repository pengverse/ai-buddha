import type { KnowledgeItem } from "@/lib/knowledge";

/** 展示用三大分类（不含「全部」） */
export type KnowledgeCategory = "doctrine" | "practice" | "faq";

export type KnowledgeTabId = "all" | KnowledgeCategory;

export const KNOWLEDGE_TABS: { id: KnowledgeTabId; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "doctrine", label: "经疏教理" },
  { id: "practice", label: "修行仪轨" },
  { id: "faq", label: "常见问答" },
];

export type KnowledgeCardItem = KnowledgeItem & {
  category: KnowledgeCategory;
  excerpt: string;
};

/** 经疏教理：概念、经典、义理 */
const DOCTRINE_STEMS = new Set([
  "什么是佛教",
  "什么是佛法",
  "什么是佛陀",
  "什么是轮回",
  "什么是业力",
  "什么事因果",
  "什么是智慧",
  "什么是*.tsx,*.ts",
  "什么是修行",
  "因果",
  "缘起",
  "五蕴",
  "四圣谛",
  "十二因缘",
  "三法印",
  "六道轮回",
  "八正道",
]);

/** 修行仪轨：实修、功课、行持 */
const PRACTICE_STEMS = new Set([
  "怎样开始学佛",
  "怎样培养正念",
  "念佛",
  "禅修",
  "正念",
  "持戒",
  "布施",
  "忏悔",
  "发愿",
  "回向",
]);

const DOCTRINE_PATH_PREFIXES = ["佛经/", "佛法基础/"];
const PRACTICE_PATH_PREFIXES = ["修行实践/"];

function getStemFromItem(item: KnowledgeItem): string {
  const basename = item.filename.split("/").pop() ?? item.filename;
  return basename.replace(/(?:\.|[。．])md$/i, "").replace(/[。．.\s]+$/g, "");
}

function matchesPathPrefix(filename: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => filename === prefix || filename.startsWith(prefix),
  );
}

export function resolveKnowledgeCategory(item: KnowledgeItem): KnowledgeCategory {
  const stem = getStemFromItem(item);
  const normalizedPath = item.filename.replace(/\\/g, "/");

  if (DOCTRINE_STEMS.has(stem) || matchesPathPrefix(normalizedPath, DOCTRINE_PATH_PREFIXES)) {
    return "doctrine";
  }

  if (PRACTICE_STEMS.has(stem) || matchesPathPrefix(normalizedPath, PRACTICE_PATH_PREFIXES)) {
    return "practice";
  }

  if (
    normalizedPath.startsWith("FAQ/") ||
    normalizedPath.startsWith("人生问题/")
  ) {
    return "faq";
  }

  return "faq";
}

export function getKnowledgeExcerpt(content: string): string {
  const core = content.match(/\*\*核心要义：\*\*(.+)/)?.[1]?.trim();
  if (core) return core.slice(0, 120);

  const plain = content
    .replace(/^#.+$/m, "")
    .replace(/\*\*/g, "")
    .trim()
    .split("\n")
    .find((line) => line.trim().length > 0);

  return plain?.trim().slice(0, 120) ?? "暂无摘要";
}

export function enrichKnowledgeItem(item: KnowledgeItem): KnowledgeCardItem {
  return {
    ...item,
    category: resolveKnowledgeCategory(item),
    excerpt: getKnowledgeExcerpt(item.content),
  };
}

export function isKnowledgeDisplayItem(item: KnowledgeItem): boolean {
  const normalizedPath = item.filename.replace(/\\/g, "/");
  if (normalizedPath.toLowerCase().endsWith("readme.md")) return false;
  if (normalizedPath === "README.md") return false;
  return true;
}

export function getCategoryBadgeClass(category: KnowledgeCategory): string {
  switch (category) {
    case "doctrine":
      return "bg-zinc-100 text-zinc-600";
    case "practice":
      return "bg-teal-50 text-teal-700";
    case "faq":
      return "bg-sky-50 text-sky-700";
  }
}
