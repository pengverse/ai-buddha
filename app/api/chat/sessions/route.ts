import { getServerUser } from "@/lib/auth-server";
import {
  ChatHistoryError,
  getUserChatSessions,
} from "@/lib/chat-history";
import { createClient } from "@/lib/supabase/server";

function toErrorMessage(error: unknown): string {
  if (error instanceof ChatHistoryError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "服务器处理请求时出错";
}

function toHttpStatus(error: unknown): number {
  if (error instanceof ChatHistoryError) {
    return error.status;
  }

  return 500;
}

export async function GET() {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const supabase = await createClient();
    const sessions = await getUserChatSessions(supabase, user.id);

    return Response.json({ sessions });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
