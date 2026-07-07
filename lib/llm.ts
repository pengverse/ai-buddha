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

const DEFAULT_GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export function getGeminiConfig() {
  const apiKey = process.env.LLM_API_KEY ?? process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("LLM_API_KEY is not configured");
  }

  return {
    apiKey,
    baseUrl: process.env.GEMINI_BASE_URL ?? DEFAULT_GEMINI_BASE_URL,
    model: process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL,
  };
}

function toGeminiContents(messages: ChatMessage[]) {
  return messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
}

type GeminiStreamChunk = {
  candidates?: {
    content?: {
      parts?: { text?: string; thought?: boolean }[];
    };
  }[];
};

function extractTextFromChunk(chunk: GeminiStreamChunk): string {
  const parts = chunk.candidates?.[0]?.content?.parts ?? [];

  return parts
    .filter((part) => typeof part.text === "string" && !part.thought)
    .map((part) => part.text)
    .join("");
}

function createClientStream(geminiStream: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  return geminiStream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;

          const data = trimmed.slice(5).trim();
          if (!data || data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data) as GeminiStreamChunk;
            const text = extractTextFromChunk(parsed);

            if (!text) continue;

            const payload = JSON.stringify({
              choices: [{ delta: { content: text } }],
            });
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          } catch {
            // Skip malformed stream chunks.
          }
        }
      },
      flush(controller) {
        const trimmed = buffer.trim();
        if (!trimmed.startsWith("data:")) return;

        const data = trimmed.slice(5).trim();
        if (!data || data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data) as GeminiStreamChunk;
          const text = extractTextFromChunk(parsed);

          if (!text) return;

          const payload = JSON.stringify({
            choices: [{ delta: { content: text } }],
          });
          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        } catch {
          // Skip malformed stream chunks.
        }
      },
    }),
  );
}

export async function createChatCompletionStream(messages: ChatMessage[]) {
  const { apiKey, baseUrl, model } = getGeminiConfig();

  const response = await fetch(
    `${baseUrl}/models/${model}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: toGeminiContents(messages),
        generationConfig: {
          temperature: 0.7,
          thinkingConfig: {
            thinkingBudget: 0,
          },
        },
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Gemini request failed (${response.status}): ${errorText.slice(0, 300)}`,
    );
  }

  if (!response.body) {
    throw new Error("Gemini response body is empty");
  }

  return createClientStream(response.body);
}
