export const KNOWLEDGE_SOURCES_HEADER = "X-Knowledge-Sources";

export function encodeKnowledgeSourcesForHeader(sources: string[]): string {
  const json = JSON.stringify(sources);
  const bytes = new TextEncoder().encode(json);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

export function parseKnowledgeSourcesFromHeader(
  headerValue: string | null,
): string[] {
  if (!headerValue) return [];

  try {
    const binary = atob(headerValue);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string" && item.length > 0,
    );
  } catch {
    return [];
  }
}
