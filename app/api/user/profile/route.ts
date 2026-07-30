import { getServerUser } from "@/lib/auth-server";
import {
  ensureUserProfile,
  normalizeBio,
  normalizeNickname,
  updateUserProfile,
  UserProfileError,
} from "@/lib/user-profile";
import { createClient } from "@/lib/supabase/server";

function toErrorMessage(error: unknown): string {
  if (error instanceof UserProfileError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "服务器处理请求时出错";
}

function toHttpStatus(error: unknown): number {
  if (error instanceof UserProfileError) {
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
    const profile = await ensureUserProfile(supabase, user.id, user.email);

    return Response.json({
      profile,
      email: user.email ?? "",
      createdAt: user.created_at,
    });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "请先登录" }, { status: 401 });
    }

    const body = (await request.json()) as {
      nickname?: unknown;
      bio?: unknown;
    };

    if (typeof body.nickname !== "string") {
      return Response.json({ error: "nickname 不能为空" }, { status: 400 });
    }

    const nickname = normalizeNickname(body.nickname);
    const bio =
      body.bio === null || body.bio === undefined
        ? null
        : typeof body.bio === "string"
          ? normalizeBio(body.bio)
          : null;

    const supabase = await createClient();
    await ensureUserProfile(supabase, user.id, user.email);
    const profile = await updateUserProfile(supabase, user.id, {
      nickname,
      bio,
    });

    return Response.json({ profile });
  } catch (error) {
    return Response.json(
      { error: toErrorMessage(error) },
      { status: toHttpStatus(error) },
    );
  }
}
