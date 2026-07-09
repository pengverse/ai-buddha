import Link from "next/link";
import { listKnowledgeItems } from "@/lib/knowledge";

export default async function KnowledgePage() {
  const items = await listKnowledgeItems();

  return (
    <div className="min-h-full flex-1 bg-white px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          ← 返回首页
        </Link>

        <header className="mt-6">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            知识库
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-zinc-500">
            汇集佛学经典、核心概念与学习资料，助您循序渐进地理解正法。AI
            导师将优先依据此处资料回答您的问题。
          </p>
        </header>

        {items.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
            <p className="text-[15px] text-zinc-500">
              知识库暂无文档，请在 <code className="text-zinc-700">knowledge/</code>{" "}
              目录下添加 Markdown 文件。
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.filename}
                className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  已收录
                </span>
                <h2 className="mt-4 text-xl font-semibold text-zinc-900">
                  {item.title}
                </h2>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-zinc-500">
                  {item.content
                    .match(/\*\*核心要义：\*\*(.+)/)?.[1]
                    ?.trim()
                    .slice(0, 120) ?? "暂无摘要"}
                </p>
                <p className="mt-4 text-xs text-zinc-400">
                  文件：{item.filename}
                </p>
              </article>
            ))}
          </div>
        )}

        <section className="mt-12 rounded-2xl border border-zinc-100 bg-zinc-50 p-6">
          <h2 className="text-base font-medium text-zinc-900">文档规范</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-500">
            所有知识库文档须遵循 PRD 规定的 Markdown
            模板，包含核心要义、经典依据、要点解析等字段。详见项目根目录{" "}
            <code className="text-zinc-700">PRD.md</code>。
          </p>
        </section>
      </div>
    </div>
  );
}
