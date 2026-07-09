"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "您好，我是鹏界 AI 佛学导师。我是一位以佛法经论为根基的 AI 助手，不具备神通，不代受业果。您可以向我提问任何关于佛法的问题，我会依据知识库资料，以正信正见为您解答。",
};

function parseKnowledgeSources(headerValue: string | null): string[] {
  if (!headerValue) return [];

  try {
    const parsed = JSON.parse(headerValue) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string" && item.length > 0,
    );
  } catch {
    return [];
  }
}

async function streamChatResponse(
  messages: Pick<Message, "role" | "content">[],
  onDelta: (text: string) => void,
): Promise<string[]> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(data?.error ?? "请求失败，请稍后重试");
  }

  const sources = parseKnowledgeSources(
    response.headers.get("X-Knowledge-Sources"),
  );

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("无法读取回复流");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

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
        if (delta) onDelta(delta);
      } catch {
        // Skip malformed stream chunks.
      }
    }
  }

  return sources;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isSubmitting) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    const assistantId = crypto.randomUUID();
    const nextMessages = [
      ...messages,
      userMessage,
      { id: assistantId, role: "assistant" as const, content: "" },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsSubmitting(true);

    const history = nextMessages
      .filter((message) => message.id !== "welcome")
      .map(({ role, content }) => ({ role, content }));

    try {
      const sources = await streamChatResponse(history, (delta) => {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId
              ? { ...message, content: message.content + delta }
              : message,
          ),
        );
      });

      if (sources.length > 0) {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId ? { ...message, sources } : message,
          ),
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "请求失败，请稍后重试";

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: `抱歉，暂时无法回答您的问题：${errorMessage}`,
              }
            : message,
        ),
      );
    } finally {
      setIsSubmitting(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const isWaitingForFirstToken =
    isSubmitting &&
    messages.at(-1)?.role === "assistant" &&
    messages.at(-1)?.content === "";

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-white">
      <header className="flex shrink-0 items-center gap-4 border-b border-zinc-100 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          ← 返回首页
        </Link>
        <h1 className="text-sm font-medium text-zinc-900 sm:text-base">
          鹏界 AI 佛学导师
        </h1>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
          {messages.map((message) => {
            if (
              message.role === "assistant" &&
              message.content === "" &&
              isSubmitting
            ) {
              return null;
            }

            const isAiMessage = message.role === "assistant";

            return (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] ${
                    message.role === "user" ? "" : ""
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
                      message.role === "user"
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-50 text-zinc-800"
                    }`}
                  >
                    {message.content}
                  </div>

                  {isAiMessage &&
                    message.sources &&
                    message.sources.length > 0 && (
                      <div className="mt-2 border-t border-zinc-100 pt-2 text-xs text-zinc-500">
                        <span className="font-medium">📖 参考来源：</span>
                        {message.sources.map((source, index) => (
                          <span
                            key={`${message.id}-source-${index}`}
                            className="mr-2 mt-1 inline-block rounded bg-zinc-100 px-2 py-0.5"
                          >
                            {source}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            );
          })}
          {isWaitingForFirstToken && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-zinc-50 px-4 py-3 text-[15px] text-zinc-400">
                正在思考…
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-zinc-100 bg-white px-4 py-4 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-2 shadow-sm focus-within:border-zinc-300 focus-within:ring-2 focus-within:ring-zinc-100"
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="请输入您的问题…"
            rows={1}
            disabled={isSubmitting}
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSubmitting}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            发送
          </button>
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-zinc-400">
          按 Enter 发送，Shift + Enter 换行
        </p>
      </div>
    </div>
  );
}
