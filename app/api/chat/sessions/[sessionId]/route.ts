import { getServerUser } from "@/lib/auth-server";
import {
  ChatHistoryError,
  deleteChatSession,
  getSessionMessages,
  normalizeSessionTitle,
  updateChatSessionTitle,
} from "@/lib/chat-history";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ sessionId: string }>;
};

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

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const { sessionId } = await context.params;

    if (!sessionId) {
      return Response.json({ error: "sessionId 不能为空" }, { status: 400 });
    }

    const supabase = await createClient();
    const messages = await getSessionMessages(supabase, user.id, sessionId);

    if (!messages) {
      return Response.json({ error: "聊天会话不存在或无权访问" }, { status: 404 });
    }

    return Response.json({
      sessionId,
      messages,
    });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const { sessionId } = await context.params;

    if (!sessionId) {
      return Response.json({ error: "sessionId 不能为空" }, { status: 400 });
    }

    const supabase = await createClient();
    await deleteChatSession(supabase, user.id, sessionId);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const { sessionId } = await context.params;

    if (!sessionId) {
      return Response.json({ error: "sessionId 不能为空" }, { status: 400 });
    }

    const body = (await request.json()) as { title?: unknown };
    if (typeof body.title !== "string") {
      return Response.json({ error: "title 不能为空" }, { status: 400 });
    }

    const title = normalizeSessionTitle(body.title);
    const supabase = await createClient();
    const session = await updateChatSessionTitle(
      supabase,
      user.id,
      sessionId,
      title,
    );

    return Response.json({ session });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
