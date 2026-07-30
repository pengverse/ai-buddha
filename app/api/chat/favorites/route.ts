import { getServerUser } from "@/lib/auth-server";
import {
  addFavoriteMessage,
  FavoriteError,
  getFavoriteMessageIdsBySession,
  getUserFavorites,
  removeFavoriteMessage,
} from "@/lib/favorites";
import { createClient } from "@/lib/supabase/server";

function toErrorMessage(error: unknown): string {
  if (error instanceof FavoriteError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "服务器处理请求时出错";
}

function toHttpStatus(error: unknown): number {
  if (error instanceof FavoriteError) {
    return error.status;
  }

  return 500;
}

function parseSessionId(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseMessageId(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function GET(request: Request) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const sessionId = parseSessionId(
      new URL(request.url).searchParams.get("sessionId"),
    );

    const supabase = await createClient();

    if (!sessionId) {
      const favorites = await getUserFavorites(supabase, user.id);
      return Response.json({ favorites });
    }

    const messageIds = await getFavoriteMessageIdsBySession(
      supabase,
      user.id,
      sessionId,
    );

    return Response.json({ sessionId, messageIds });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const body = (await request.json()) as {
      sessionId?: unknown;
      messageId?: unknown;
      content?: unknown;
    };

    const sessionId = parseSessionId(body.sessionId);
    const messageId = parseMessageId(body.messageId);

    if (!sessionId || !messageId) {
      return Response.json(
        { error: "sessionId 与 messageId 不能为空" },
        { status: 400 },
      );
    }

    if (typeof body.content !== "string") {
      return Response.json({ error: "content 不能为空" }, { status: 400 });
    }

    const supabase = await createClient();
    const favorite = await addFavoriteMessage(
      supabase,
      user.id,
      sessionId,
      messageId,
      body.content,
    );

    return Response.json({ favorite });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const body = (await request.json()) as { messageId?: unknown };
    const messageId = parseMessageId(body.messageId);

    if (!messageId) {
      return Response.json({ error: "messageId 不能为空" }, { status: 400 });
    }

    const supabase = await createClient();
    await removeFavoriteMessage(supabase, user.id, messageId);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
