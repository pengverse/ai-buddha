import { createChatCompletionStream, type ChatMessage } from "@/lib/llm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[] | undefined;

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: "messages 不能为空" }, { status: 400 });
    }

    const validMessages = messages.filter(
      (message): message is ChatMessage =>
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0,
    );

    if (validMessages.length === 0) {
      return Response.json({ error: "没有有效的对话消息" }, { status: 400 });
    }

    const stream = await createChatCompletionStream(validMessages);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "服务器处理请求时出错";

    const status = message.includes("LLM_API_KEY") ? 503 : 500;

    return Response.json({ error: message }, { status });
  }
}
