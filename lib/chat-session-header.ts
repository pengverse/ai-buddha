export const CHAT_SESSION_HEADER = "X-Chat-Session-Id";

export function parseChatSessionIdFromHeader(
  headerValue: string | null,
): string | null {
  if (!headerValue) return null;

  const trimmed = headerValue.trim();
  return trimmed.length > 0 ? trimmed : null;
}
