import type { SupabaseClient } from "@supabase/supabase-js";

export type FavoriteMessage = {
  id: string;
  user_id: string;
  session_id: string;
  message_id: string;
  content: string;
  created_at: string;
};

export type FavoriteListItem = {
  id: string;
  session_id: string;
  message_id: string;
  content: string;
  created_at: string;
  session_title: string;
};

export class FavoriteError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "FavoriteError";
    this.status = status;
  }
}

export async function getFavoriteMessageIdsBySession(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
): Promise<string[]> {
  const { data: session, error: sessionError } = await supabase
    .from("chat_sessions")
    .select("id")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError) {
    throw new FavoriteError("无法读取聊天会话", 500);
  }

  if (!session) {
    throw new FavoriteError("聊天会话不存在或无权访问", 404);
  }

  const { data, error } = await supabase
    .from("favorite_messages")
    .select("message_id")
    .eq("user_id", userId)
    .eq("session_id", sessionId);

  if (error) {
    throw new FavoriteError("无法读取收藏记录", 500);
  }

  return (data ?? []).map((row) => row.message_id);
}

export function formatFavoriteDate(isoDate: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

export async function getUserFavorites(
  supabase: SupabaseClient,
  userId: string,
): Promise<FavoriteListItem[]> {
  const { data, error } = await supabase
    .from("favorite_messages")
    .select(
      "id, session_id, message_id, content, created_at, chat_sessions(title)",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new FavoriteError("无法读取收藏列表", 500);
  }

  return (data ?? []).map((row) => {
    const session = row.chat_sessions as { title?: string } | null;

    return {
      id: row.id,
      session_id: row.session_id,
      message_id: row.message_id,
      content: row.content,
      created_at: row.created_at,
      session_title: session?.title ?? "未命名对话",
    };
  });
}

export async function addFavoriteMessage(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
  messageId: string,
  content: string,
): Promise<FavoriteMessage> {
  const trimmedContent = content.trim();
  if (!trimmedContent) {
    throw new FavoriteError("收藏内容不能为空", 400);
  }

  const { data: message, error: messageError } = await supabase
    .from("chat_messages")
    .select("id, session_id, user_id, content")
    .eq("id", messageId)
    .eq("user_id", userId)
    .eq("session_id", sessionId)
    .maybeSingle();

  if (messageError) {
    throw new FavoriteError("无法验证消息", 500);
  }

  if (!message) {
    throw new FavoriteError("消息不存在或无权访问", 404);
  }

  const { data, error } = await supabase
    .from("favorite_messages")
    .insert({
      user_id: userId,
      session_id: sessionId,
      message_id: messageId,
      content: trimmedContent,
    })
    .select("id, user_id, session_id, message_id, content, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new FavoriteError("该消息已在收藏中", 409);
    }

    throw new FavoriteError("无法添加收藏", 500);
  }

  return data;
}

export async function removeFavoriteMessage(
  supabase: SupabaseClient,
  userId: string,
  messageId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("favorite_messages")
    .delete()
    .eq("user_id", userId)
    .eq("message_id", messageId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new FavoriteError("无法取消收藏", 500);
  }

  if (!data) {
    throw new FavoriteError("收藏记录不存在或无权访问", 404);
  }
}
