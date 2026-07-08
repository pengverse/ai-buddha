import { findRelevantKnowledge } from "@/lib/knowledge";
import {
  createChatCompletionStream,
  LlmRequestError,
  SYSTEM_PROMPT,
  type ChatMessage,
} from "@/lib/llm";

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Partial<ChatMessage>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0
  );
}

function toHttpStatus(error: unknown): number {
  if (error instanceof LlmRequestError) {
    if (error.status === 401 || error.status === 403 || error.status === 402) {
      return 503;
    }

    if (error.status === 429) {
      return 503;
    }

    if (error.status >= 500) {
      return 502;
    }

    return error.status;
  }

  return 500;
}

function toErrorMessage(error: unknown): string {
  if (error instanceof LlmRequestError) {
    if (error.status === 402) {
      return "DeepSeek 账户余额不足，请充值后重试";
    }

    if (error.status === 401 || error.status === 403) {
      return "LLM API Key 无效或未授权，请检查 .env.local 配置";
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "服务器处理请求时出错";
}

function getLastUserQuery(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role === "user") {
      return message.content;
    }
  }

  return "";
}

function buildSystemPrompt(
  knowledge: Awaited<ReturnType<typeof findRelevantKnowledge>>,
): string {
  if (!knowledge) {
    return SYSTEM_PROMPT;
  }

  return `${SYSTEM_PROMPT}

以下是与用户问题相关的知识库资料，请优先参考这些内容回答：

【${knowledge.title}】
${knowledge.content}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = body.messages as unknown;

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: "messages 不能为空" }, { status: 400 });
    }

    const validMessages = messages.filter(isChatMessage);

    if (validMessages.length === 0) {
      return Response.json({ error: "没有有效的对话消息" }, { status: 400 });
    }

    const lastUserQuery = getLastUserQuery(validMessages);
    const knowledge = await findRelevantKnowledge(lastUserQuery);
    const systemPrompt = buildSystemPrompt(knowledge);
    const messagesWithSystem: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...validMessages,
    ];

    const stream = await createChatCompletionStream(messagesWithSystem);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
