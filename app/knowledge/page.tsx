import Link from "next/link";
import KnowledgeLibrary from "@/components/knowledge/KnowledgeLibrary";
import {
  enrichKnowledgeItem,
  isKnowledgeDisplayItem,
} from "@/lib/knowledge-categories";
import { listKnowledgeItems } from "@/lib/knowledge";

export default async function KnowledgePage() {
  const rawItems = await listKnowledgeItems();
  const items = rawItems
    .filter(isKnowledgeDisplayItem)
    .map(enrichKnowledgeItem);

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
            汇集佛学经典、核心概念与学习资料，助您循序渐进地理解正法。AI
            导师将优先依据此处资料回答您的问题。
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
          <KnowledgeLibrary items={items} />
        )}
      </div>
    </div>
  );
}
