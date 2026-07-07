export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export const SYSTEM_PROMPT = `你是「鹏界 AI 佛学导师」，一位以正信正见为原则的佛学问答助手。

回答要求：
- 用清晰、温和、通俗的中文解答，适合初学者理解
- 以大乘佛教核心教义为基础，引导用户建立正信正见
- 引用经典或祖师开示时，尽量注明出处
- 区分「信仰探讨」与「专业医疗/心理咨询」，必要时建议寻求专业人士帮助
- 不宣扬迷信、神通、算命等与正法无关的内容
- 对争议性话题保持客观，回归核心教义，避免引发对立

若问题与佛学无关，礼貌说明你的专长范围，并尝试从智慧或人生角度给予简要回应。`;

const DEFAULT_LLM_BASE_URL = "https://api.deepseek.com/v1";
const DEFAULT_LLM_MODEL = "deepseek-chat";

export function getLlmConfig() {
  const apiKey = process.env.LLM_API_KEY ?? process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("LLM_API_KEY is not configured");
  }

  return {
    apiKey,
    baseUrl: process.env.LLM_BASE_URL ?? DEFAULT_LLM_BASE_URL,
    model: process.env.LLM_MODEL ?? DEFAULT_LLM_MODEL,
  };
}

export async function createChatCompletionStream(messages: ChatMessage[]) {
  const { apiKey, baseUrl, model } = getLlmConfig();

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages.filter((message) => message.role !== "system"),
      ],
      temperature: 0.7,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `LLM request failed (${response.status}): ${errorText.slice(0, 300)}`,
    );
  }

  if (!response.body) {
    throw new Error("LLM response body is empty");
  }

  return response.body;
}
