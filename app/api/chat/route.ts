import { getServerUser } from "@/lib/auth-server";
import {
  ChatHistoryError,
  persistChatTurn,
  resolveChatSession,
  wrapStreamWithPersistence,
} from "@/lib/chat-history";
import { CHAT_SESSION_HEADER } from "@/lib/chat-session-header";
import {
  buildCultivationPromptSection,
  parseCultivationProfile,
  type CultivationProfile,
} from "@/lib/cultivation-profile";
import { detectIntent, type Intent } from "@/lib/intent";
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
import { createClient } from "@/lib/supabase/server";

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

function getIntentHint(intent: Intent): string {
  switch (intent) {
    case "knowledge":
      return "这是知识型问题，请准确、系统回答。";
    case "emotion":
      return "这是情绪支持问题，请先理解用户，再结合佛法回答，不要立即长篇讲解。";
    case "life":
      return "这是人生问题，请先了解处境，再给予建议。";
    case "practice":
      return "这是修行问题，请结合修行实践回答。";
    default:
      return "";
  }
}

function withIntentPrefix(intent: Intent, prompt: string): string {
  const hint = getIntentHint(intent);
  return hint ? `${hint}\n\n${prompt}` : prompt;
}

function injectCultivationContext(
  prompt: string,
  cultivationProfile: CultivationProfile,
): string {
  const cultivationSection =
    buildCultivationPromptSection(cultivationProfile);

  if (!cultivationSection) {
    return prompt;
  }

  return `${prompt}\n\n${cultivationSection}`;
}

function buildSystemPrompt(
  knowledgeItems: KnowledgeItem[],
  intent: Intent,
  cultivationProfile: CultivationProfile,
): string {
  if (knowledgeItems.length === 0) {
    return injectCultivationContext(
      withIntentPrefix(intent, NO_KNOWLEDGE_PROMPT),
      cultivationProfile,
    );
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

  return injectCultivationContext(
    withIntentPrefix(
      intent,
      `${SYSTEM_PROMPT}

## 当前状态：已命中知识库
请严格依据以下知识库资料回答，不得编造资料中未提及的经典出处或观点。

${knowledgeBlock}

回答要求：
1. 优先引用上述资料中的内容，使用引导式语气。
2. 不要编造资料中未出现的经典原文或章节。
3. 按标准回答格式（核心要义、经典依据、要点解析、现实意义、边界声明）组织内容。
4. **【非常重要】请在回答的最后一行，添加「来源：」并列出本次回答引用的文件名，用空格隔开。例如：来源：${sourceExample}**`,
    ),
    cultivationProfile,
  );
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
  if (error instanceof ChatHistoryError) {
    return error.status;
  }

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
  if (error instanceof ChatHistoryError) {
    return error.message;
  }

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

function parseSessionId(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(request: Request) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录后再提问" }, { status: 401 });
    }

    const body = await request.json();
    const messages = body.messages as unknown;
    const sessionIdFromClient = parseSessionId(body.sessionId);

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: "messages 不能为空" }, { status: 400 });
    }

    const validMessages = messages.filter(isChatMessage);

    if (validMessages.length === 0) {
      return Response.json({ error: "没有有效的对话消息" }, { status: 400 });
    }

    const lastUserQuery = getLastUserQuery(validMessages);
    const supabase = await createClient();
    const activeSessionId = await resolveChatSession(
      supabase,
      user.id,
      sessionIdFromClient,
      lastUserQuery,
    );

    const cultivationProfile = parseCultivationProfile(user.user_metadata);
    const intent = detectIntent(lastUserQuery);
    const relevantDocs = await findRelevantKnowledge(lastUserQuery);
    const sources = getSourceLabels(relevantDocs);
    const systemPrompt = buildSystemPrompt(
      relevantDocs,
      intent,
      cultivationProfile,
    );
    const messagesWithSystem: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...validMessages,
    ];

    const upstream = await createChatCompletionStream(messagesWithSystem);
    const stream = wrapStreamWithPersistence(upstream, async (assistantContent) => {
      await persistChatTurn(
        supabase,
        user.id,
        activeSessionId,
        lastUserQuery,
        assistantContent,
      );
    });

    const headers: Record<string, string> = {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      [CHAT_SESSION_HEADER]: activeSessionId,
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
