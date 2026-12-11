// lib/router.ts
// 🛣️ 支柱三：路由与逻辑制度（意图识别与分流）

export type IntentType = "问心" | "问道" | "问路" | "未知";

// 1. 问心：情绪内耗、身心状态、自我觉察（最安全的默认入口）
const WEN_XIN_KEYWORDS = [
  "焦虑", "失眠", "心累", "难受", "内耗", "迷茫", "压抑", "烦躁",
  "堵得慌", "静不下来", "想太多", "自我怀疑", "情绪", "放不下"
];

// 2. 问道：事理规律、人际关系、得失选择、脱敏换词的高频区
const WEN_DAO_KEYWORDS = [
  "为什么", "原因", "规律", "八字", "风水", "算命", "卜卦", "因果",
  "业障", "命运", "运气", "不合", "矛盾", "得失", "选择困难"
];

// 3. 问路：具体行动、改变、落地践行
const WEN_LU_KEYWORDS = [
  "怎么办", "怎么做", "如何", "方法", "行动", "改变", "落地", "执行",
  "具体", "下一步", "辞职", "分手", "怎么选"
];

/**
 * 意图识别函数：根据关键词匹配分流
 * 注意：优先级设定为 问路 > 问道 > 问心
 * （用户寻求具体行动时，直接进入问路层，不绕弯子）
 */
export function detectIntent(input: string): IntentType {
  const cleanInput = input.replace(/\s+/g, "").toLowerCase();

  // 1. 优先判断“问路”（寻找具体行动）
  if (WEN_LU_KEYWORDS.some(k => cleanInput.includes(k.toLowerCase()))) {
    return "问路";
  }

  // 2. 判断“问道”（寻求事理规律）
  if (WEN_DAO_KEYWORDS.some(k => cleanInput.includes(k.toLowerCase()))) {
    return "问道";
  }

  // 3. 判断“问心”（情绪觉察）
  if (WEN_XIN_KEYWORDS.some(k => cleanInput.includes(k.toLowerCase()))) {
    return "问心";
  }

  // 4. 兜底策略：未命中任何标签时，默认进入“问心”
  // 因为用户带着困惑而来，先接住情绪是最安全的做法
  return "未知"; 
  // （注：后续 API 层可以判断，如果返回“未知”，则默认按“问心”处理）
}