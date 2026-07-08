export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  role: ChatRole;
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

const DEFAULT_BASE_URL = "https://api.deepseek.com/v1";
const DEFAULT_MODEL = "deepseek-chat";

type LlmConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

type OpenAIChatRequest = {
  model: string;
  messages: ChatMessage[];
  temperature: number;
  stream: true;
};

type OpenAIErrorBody = {
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
};

export class LlmRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "LlmRequestError";
    this.status = status;
  }
}

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getLlmConfig(): LlmConfig {
  const apiKey = process.env.LLM_API_KEY?.trim();

  if (!apiKey) {
    throw new LlmRequestError("LLM_API_KEY is not configured", 503);
  }

  return {
    apiKey,
    baseUrl: normalizeBaseUrl(process.env.LLM_BASE_URL ?? DEFAULT_BASE_URL),
    model: process.env.LLM_MODEL ?? DEFAULT_MODEL,
  };
}

function buildRequestMessages(messages: ChatMessage[]): ChatMessage[] {
  const existingSystem = messages.find((message) => message.role === "system");
  const conversation = messages.filter((message) => message.role !== "system");

  return [
    existingSystem ?? { role: "system", content: SYSTEM_PROMPT },
    ...conversation,
  ];
}

function parseApiError(status: number, body: string): LlmRequestError {
  try {
    const parsed = JSON.parse(body) as OpenAIErrorBody;
    const apiMessage = parsed.error?.message?.trim();

    if (apiMessage) {
      return new LlmRequestError(apiMessage, status);
    }
  } catch {
    // Fall through to generic message.
  }

  return new LlmRequestError(
    `LLM request failed (${status})${body ? `: ${body.slice(0, 300)}` : ""}`,
    status,
  );
}

export async function createChatCompletionStream(
  messages: ChatMessage[],
): Promise<ReadableStream<Uint8Array>> {
  const { apiKey, baseUrl, model } = getLlmConfig();

  const payload: OpenAIChatRequest = {
    model,
    messages: buildRequestMessages(messages),
    temperature: 0.7,
    stream: true,
  };

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw parseApiError(response.status, errorText);
  }

  if (!response.body) {
    throw new LlmRequestError("LLM response body is empty", 502);
  }

  return response.body;
}
