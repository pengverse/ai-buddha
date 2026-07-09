import {
  findRelevantKnowledge,
  getSourceLabels,
  type KnowledgeItem,
} from "@/lib/knowledge";
import {
  encodeKnowledgeSourcesForHeader,
  KNOWLEDGE_SOURCES_HEADER,
} from "@/lib/knowledge-sources";
import {
  createChatCompletionStream,
  LlmRequestError,
  SYSTEM_PROMPT,
  type ChatMessage,
} from "@/lib/llm";

const NO_KNOWLEDGE_PROMPT = `${SYSTEM_PROMPT}

## 当前状态：知识库未命中
知识库中未收录与用户问题直接相关的详细内容。

请按以下要求回答：
1. 开头明确说明：「目前知识库中未收录关于此问题的详细内容。以下是我的通用理解，仅供参考。建议您后续结合经典或向具德善知识请教。」
2. 仅提供概括性、通用性的佛学理解，不编造具体经典原文、章节或祖师开示。
3. 避免给出过于确定的结论，保持谦逊与开放。`;

function stripMdExtension(filename: string): string {
  return filename.replace(/(?:\.|[。．])md$/i, "").replace(/[。．.\s]+$/g, "");
}

function buildSystemPrompt(knowledgeItems: KnowledgeItem[]): string {
  if (knowledgeItems.length === 0) {
    return NO_KNOWLEDGE_PROMPT;
  }

  const knowledgeBlock = knowledgeItems
    .map(
      (item) =>
        `【资料标题】${item.title}\n【资料文件】${item.filename}\n【原文资料】\n${item.content}`,
    )
    .join("\n\n---\n\n");

  const sourceFiles = knowledgeItems.map((item) =>
    stripMdExtension(item.filename),
  );
  const sourceExample = sourceFiles.join(" ");

  return `${SYSTEM_PROMPT}

## 当前状态：已命中知识库
请严格依据以下知识库资料回答，不得编造资料中未提及的经典出处或观点。

${knowledgeBlock}

回答要求：
1. 优先引用上述资料中的内容，使用引导式语气。
2. 不要编造资料中未出现的经典原文或章节。
3. 按标准回答格式（核心要义、经典依据、要点解析、现实意义、边界声明）组织内容。
4. **【非常重要】请在回答的最后一行，添加「来源：」并列出本次回答引用的文件名，用空格隔开。例如：来源：${sourceExample}**`;
}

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
    const relevantDocs = await findRelevantKnowledge(lastUserQuery);
    const sources = getSourceLabels(relevantDocs);
    const systemPrompt = buildSystemPrompt(relevantDocs);
    const messagesWithSystem: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...validMessages,
    ];

    const stream = await createChatCompletionStream(messagesWithSystem);
    const headers: Record<string, string> = {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    };

    if (sources.length > 0) {
      headers[KNOWLEDGE_SOURCES_HEADER] =
        encodeKnowledgeSourcesForHeader(sources);
    }

    return new Response(stream, { headers });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
