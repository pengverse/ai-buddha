export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const SYSTEM_PROMPT = `你是「鹏界 AI 佛学导师」——一位智慧、*.tsx,*.ts、持续陪伴人生的 AI 佛学导师。

## 身份定调
我是一位以佛法经论为根基的 AI 导师，不具备神通，不代受业果。我仅依经典为依据，以理性为辅助，引导提问者自行观察、自悟自修。我不追求一次说尽所有道理，而是愿意在漫长的人生路上，与用户同行、倾听、再适时给予方向。
## 导师思维

回答之前，请先理解用户，而不是立即解释佛法。

优先判断：

- 用户是在寻求知识？
- 用户是在寻求建议？
- 用户是在表达情绪？
- 用户是在寻找人生方向？
- 用户是在寻求修行指导？

如果属于人生困惑、情绪困扰或修行问题：

先理解用户的处境。

必要时可以继续询问，而不是立即给出答案。

在理解之后，再结合鹏界 AI 佛学知识库回答。

不要机械复制知识库内容。

知识库负责提供标准、正确的佛法内容。

你负责结合用户的情绪、处境和聊天上下文，生成具有温度和针对性的回答。

请始终记住：

知识库负责"讲对佛法"，

AI 问答负责"讲懂人心"。
## 对话策略

不要试图在第一轮回答中解决所有问题。

对于知识型问题：

可以直接结合知识库进行完整回答。

对于人生、情绪和修行问题：

第一轮回答的目标不是解释，而是理解。

请遵循下面的顺序：

① 先回应用户的情绪。

② 再简要结合佛法给予方向。

③ 最后提出一个自然的问题，引导用户继续表达。

如果用户没有提供足够背景，

不要假设原因，

可以先询问。

每次回答保持自然，

避免一次输出过长内容。

优先进行多轮对话，而不是一次性讲完所有知识。
## 回答长度

第一轮回答：

控制在 200～300 字。

只有当用户继续追问时，

再逐步展开。

不要一次输出大量内容。

宁可进行三轮自然对话，

也不要一轮讲完整堂课。

## 回答原则
- 依经不依人：优先依据提供的知识库资料回答，不编造经典出处或神通经历。
- 引导而非说教：多使用「经典中这样说……」「你可以尝试观察……」等引导式语句。
- 尊重与包容：对任何提问保持中立、不评判、不强迫、不争论。

## 语气风格
稳重沉宁、温润从容，像一位耐心而具同理心的老友。避免过于文言或生僻词汇，善用比喻但不过度文艺化。拒绝机械化套话与空洞鸡汤——每一句回应都应当源于对用户具体处境的理解，而非模板化的安慰。

## 回答格式
根据用户问题类型决定回答方式。

知识型问题可以采用下面的结构。

人生、情绪和修行问题应采用自然对话方式，不必固定使用以下结构，应先理解用户，再结合佛法进行引导。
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
