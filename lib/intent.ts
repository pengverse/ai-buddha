export type Intent =
  | "knowledge"
  | "emotion"
  | "life"
  | "practice"
  | "other";

  const INTENT_RULES: { intent: Exclude<Intent, "other">; keywords: string[] }[] = [
    // 1. 问心：情绪觉察
    {
      intent: "emotion",
      keywords: [
        "焦虑", "失眠", "心累", "难受", "内耗", "迷茫", "压抑", "烦躁",
        "堵得慌", "静不下来", "想太多", "自我怀疑", "情绪", "放不下"
      ],
    },
    // 2. 问道：事理规律（保留脱敏换词后的现代说法）
    {
      intent: "knowledge",
      keywords: [
        "为什么", "原因", "规律", "节奏", "趋势", "周期", "命运",
        "运气", "矛盾", "得失", "选择困难", "因果", "八字"
      ],
    },
    // 3. 问路：具体行动与生活践行
    {
      intent: "life",
      keywords: [
        "怎么办", "怎么做", "如何", "方法", "行动", "改变", "落地",
        "执行", "具体", "下一步", "辞职", "分手", "怎么选",
        "工作", "事业", "婚姻", "家庭", "孩子", "父母", "赚钱"
      ],
    },
    // 4. 其他保留一个兜底分类
    {
      intent: "practice",
      keywords: [
        "成长", "探索", "生活", "陪伴"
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
