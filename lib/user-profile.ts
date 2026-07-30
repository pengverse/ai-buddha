import type { SupabaseClient } from "@supabase/supabase-js";

export type UserProfile = {
  id: string;
  nickname: string;
  avatar_url: string | null;
  bio: string | null;
  extended_labels: Record<string, unknown>;
  updated_at: string;
};

export class UserProfileError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "UserProfileError";
    this.status = status;
  }
}

export function deriveDefaultNickname(email: string | undefined): string {
  const prefix = email?.split("@")[0]?.trim();
  return prefix && prefix.length > 0 ? prefix : "同修";
}

export function normalizeNickname(nickname: string): string {
  const trimmed = nickname.trim();
  if (!trimmed) {
    throw new UserProfileError("昵称不能为空", 400);
  }

  if (trimmed.length > 255) {
    throw new UserProfileError("昵称不能超过 255 个字符", 400);
  }

  return trimmed;
}

export function normalizeBio(bio: string | null | undefined): string | null {
  if (bio === null || bio === undefined) return null;

  const trimmed = bio.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getUserProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("user_profiles")
    .select("id, nickname, avatar_url, bio, extended_labels, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new UserProfileError("无法读取个人资料", 500);
  }

  if (!data) return null;

  return {
    id: data.id,
    nickname: data.nickname,
    avatar_url: data.avatar_url,
    bio: data.bio,
    extended_labels:
      data.extended_labels &&
      typeof data.extended_labels === "object" &&
      !Array.isArray(data.extended_labels)
        ? (data.extended_labels as Record<string, unknown>)
        : {},
    updated_at: data.updated_at,
  };
}

export async function ensureUserProfile(
  supabase: SupabaseClient,
  userId: string,
  email: string | undefined,
): Promise<UserProfile> {
  const existing = await getUserProfile(supabase, userId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from("user_profiles")
    .insert({
      id: userId,
      nickname: deriveDefaultNickname(email),
    })
    .select("id, nickname, avatar_url, bio, extended_labels, updated_at")
    .single();

  if (error) {
    throw new UserProfileError("无法创建个人资料", 500);
  }

  return {
    id: data.id,
    nickname: data.nickname,
    avatar_url: data.avatar_url,
    bio: data.bio,
    extended_labels:
      data.extended_labels &&
      typeof data.extended_labels === "object" &&
      !Array.isArray(data.extended_labels)
        ? (data.extended_labels as Record<string, unknown>)
        : {},
    updated_at: data.updated_at,
  };
}

export async function updateUserProfile(
  supabase: SupabaseClient,
  userId: string,
  input: { nickname: string; bio?: string | null },
): Promise<UserProfile> {
  const nickname = normalizeNickname(input.nickname);
  const bio = normalizeBio(input.bio);

  const { data, error } = await supabase
    .from("user_profiles")
    .update({ nickname, bio })
    .eq("id", userId)
    .select("id, nickname, avatar_url, bio, extended_labels, updated_at")
    .maybeSingle();

  if (error) {
    throw new UserProfileError("无法更新个人资料", 500);
  }

  if (!data) {
    throw new UserProfileError("个人资料不存在或无权访问", 404);
  }

  return {
    id: data.id,
    nickname: data.nickname,
    avatar_url: data.avatar_url,
    bio: data.bio,
    extended_labels:
      data.extended_labels &&
      typeof data.extended_labels === "object" &&
      !Array.isArray(data.extended_labels)
        ? (data.extended_labels as Record<string, unknown>)
        : {},
    updated_at: data.updated_at,
  };
}
