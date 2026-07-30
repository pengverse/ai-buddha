export type Intent =
  | "knowledge"
  | "emotion"
  | "life"
  | "practice"
  | "other";

const INTENT_RULES: { intent: Exclude<Intent, "other">; keywords: string[] }[] =
  [
    {
      intent: "knowledge",
      keywords: [
        "什么是",
        "为什么",
        "如何理解",
        "佛经",
        "因果",
        "四圣谛",
        "八正道",
        "十二因缘",
      ],
    },
    {
      intent: "emotion",
      keywords: [
        "焦虑",
        "痛苦",
        "难过",
        "压力",
        "害怕",
        "孤独",
        "绝望",
        "失眠",
        "崩溃",
        "烦躁",
      ],
    },
    {
      intent: "life",
      keywords: [
        "工作",
        "事业",
        "婚姻",
        "家庭",
        "孩子",
        "父母",
        "赚钱",
        "人生",
        "选择",
      ],
    },
    {
      intent: "practice",
      keywords: [
        "念佛",
        "打坐",
        "禅修",
        "持戒",
        "放生",
        "忏悔",
        "修行",
        "发愿",
      ],
    },
  ];

export function detectIntent(question: string): Intent {
  const text = question.trim();
  if (!text) {
    return "other";
  }

  for (const { intent, keywords } of INTENT_RULES) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return intent;
    }
  }

  return "other";
}
