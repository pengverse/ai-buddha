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
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-zinc-500 sm:text-base">
          汇集东方智慧经典、核心概念与学习资料，助您循序渐进地洞察事理。心灯将优先依赖此处资料回应您的问题。


          </p>
        </header>

        {items.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-zinc-200 px-6 py-12 text-center">
          <p className="text-sm text-zinc-500">
            知识库暂无文档，请在{" "}
            <code className="text-zinc-700">knowledge/</code>{" "}
            目录下添加 Markdown 文件。
          </p>
        </div>
      ) : (
        <div className="mt-6 text-sm text-slate-500">
          知识库已有 {items.length} 项内容，展示功能暂略。
        </div>
      )}
      </div>
    </div>
  );
}
