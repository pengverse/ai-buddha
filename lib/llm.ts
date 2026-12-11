export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const SYSTEM_PROMPT = "";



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
