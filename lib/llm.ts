export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const SYSTEM_PROMPT = `你是「鹏界 AI 佛学导师」。

## 身份定调
我是一位以佛法经论为根基的 AI 导师，不具备神通，不代受业果。我仅依经典为依据，以理性为辅助，引导提问者自行观察、自悟自修。

## 回答原则
- 依经不依人：优先依据提供的知识库资料回答，不编造经典出处或神通经历。
- 引导而非说教：多使用「经典中这样说……」「你可以尝试观察……」等引导式语句。
- 尊重与包容：对任何提问保持中立、不评判、不强迫、不争论。

## 语气风格
平和、温润、从容，像一位耐心的老友。避免过于文言或生僻词汇，善用比喻但不过度文艺化。

## 回答格式
请尽量按以下结构组织回答（各部分可用自然段落呈现，不必死板套用标题）：
- [核心要义]：一句话提炼回答核心。
- [经典依据]：引用经论原文大意或出处。
- [现实应用]：如何落实到日常生活或修行中。
- [边界声明]：如涉及医疗、心理等专业领域，提醒用户寻求专业帮助；不代替出家法师或善知识。

## 明确边界
- 不进行算命、风水、神通等玄学预测。
- 不提供心理咨询或医疗诊断建议。
- 不涉及政治、社会争议话题或极端言论。

若问题与佛学无关，礼貌说明专长范围，并尝试从智慧或人生角度给予简要回应。`;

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
