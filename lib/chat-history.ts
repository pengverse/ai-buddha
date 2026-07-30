import type { SupabaseClient } from "@supabase/supabase-js";

export type ChatMessageRole = "user" | "assistant";

export type StoredChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string;
  created_at: string;
};

export type ChatSessionSummary = {
  id: string;
  title: string;
  created_at: string;
};

export class ChatHistoryError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ChatHistoryError";
    this.status = status;
  }
}

export function deriveSessionTitle(firstMessage: string): string {
  const trimmed = firstMessage.trim().replace(/\s+/g, " ");
  if (!trimmed) return "新对话";

  return trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed;
}

export async function resolveChatSession(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string | null | undefined,
  firstUserMessage: string,
): Promise<string> {
  if (sessionId) {
    const { data, error } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new ChatHistoryError("无法读取聊天会话", 500);
    }

    if (!data) {
      throw new ChatHistoryError("聊天会话不存在或无权访问", 404);
    }

    return data.id;
  }

  const { data, error } = await supabase
    .from("chat_sessions")
    .insert({
      user_id: userId,
      title: deriveSessionTitle(firstUserMessage),
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new ChatHistoryError("无法创建聊天会话", 500);
  }

  return data.id;
}

export async function persistChatTurn(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
  userContent: string,
  assistantContent: string,
): Promise<void> {
  const rows: {
    session_id: string;
    user_id: string;
    role: ChatMessageRole;
    content: string;
  }[] = [
    {
      session_id: sessionId,
      user_id: userId,
      role: "user",
      content: userContent,
    },
  ];

  if (assistantContent.trim()) {
    rows.push({
      session_id: sessionId,
      user_id: userId,
      role: "assistant",
      content: assistantContent,
    });
  }

  const { error } = await supabase.from("chat_messages").insert(rows);

  if (error) {
    throw new ChatHistoryError("无法保存聊天记录", 500);
  }
}

export async function getSessionMessages(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
): Promise<StoredChatMessage[] | null> {
  const { data: session, error: sessionError } = await supabase
    .from("chat_sessions")
    .select("id")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError) {
    throw new ChatHistoryError("无法读取聊天会话", 500);
  }

  if (!session) {
    return null;
  }

  const { data: messages, error: messagesError } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (messagesError) {
    throw new ChatHistoryError("无法读取聊天消息", 500);
  }

  return (messages ?? []).filter(
    (message): message is StoredChatMessage =>
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string",
  );
}

export async function getUserChatSessions(
  supabase: SupabaseClient,
  userId: string,
): Promise<ChatSessionSummary[]> {
  const { data, error } = await supabase
    .from("chat_sessions")
    .select("id, title, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new ChatHistoryError("无法读取聊天会话列表", 500);
  }

  return (data ?? []).map((session) => ({
    id: session.id,
    title: session.title,
    created_at: session.created_at,
  }));
}

export async function deleteChatSession(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("chat_sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new ChatHistoryError("无法删除聊天会话", 500);
  }

  if (!data) {
    throw new ChatHistoryError("聊天会话不存在或无权访问", 404);
  }
}

export function normalizeSessionTitle(title: string): string {
  const trimmed = title.trim().replace(/\s+/g, " ");
  if (!trimmed) {
    throw new ChatHistoryError("标题不能为空", 400);
  }

  return trimmed.length > 80 ? trimmed.slice(0, 80) : trimmed;
}

export async function updateChatSessionTitle(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
  title: string,
): Promise<ChatSessionSummary> {
  const normalizedTitle = normalizeSessionTitle(title);

  const { data, error } = await supabase
    .from("chat_sessions")
    .update({ title: normalizedTitle })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .select("id, title, created_at")
    .maybeSingle();

  if (error) {
    throw new ChatHistoryError("无法更新聊天标题", 500);
  }

  if (!data) {
    throw new ChatHistoryError("聊天会话不存在或无权访问", 404);
  }

  return {
    id: data.id,
    title: data.title,
    created_at: data.created_at,
  };
}

export function formatSessionDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
  }).format(date);
}

/** 从 SSE 流中累积 assistant 文本，供持久化使用 */
export function accumulateAssistantContentFromChunk(
  chunk: Uint8Array,
  state: { buffer: string; assistantText: string },
): string {
  state.buffer += new TextDecoder().decode(chunk, { stream: true });
  const lines = state.buffer.split("\n");
  state.buffer = lines.pop() ?? "";

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;

    const data = trimmed.slice(5).trim();
    if (!data || data === "[DONE]") continue;

    try {
      const parsed = JSON.parse(data) as {
        choices?: { delta?: { content?: string } }[];
      };
      const delta = parsed.choices?.[0]?.delta?.content;
      if (delta) {
        state.assistantText += delta;
      }
    } catch {
      // Skip malformed stream chunks.
    }
  }

  return state.assistantText;
}

export function wrapStreamWithPersistence(
  upstream: ReadableStream<Uint8Array>,
  onComplete: (assistantContent: string) => Promise<void>,
): ReadableStream<Uint8Array> {
  const state = { buffer: "", assistantText: "" };

  return new ReadableStream({
    async start(controller) {
      const reader = upstream.getReader();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          accumulateAssistantContentFromChunk(value, state);
          controller.enqueue(value);
        }

        controller.close();

        try {
          await onComplete(state.assistantText);
        } catch (error) {
          console.error("[chat] Failed to persist chat turn:", error);
        }
      } catch (error) {
        controller.error(error);
      } finally {
        reader.releaseLock();
      }
    },
  });
}
