import Link from "next/link";

const sections = [
  {
    title: "佛学经典",
    description: "收录《金刚经》《心经》《法华经》等核心典籍，便于查阅与学习。",
    badge: "即将上线",
  },
  {
    title: "核心概念",
    description: "四谛、八正道、缘起、空性等基础概念，帮助建立正信正见。",
    badge: "即将上线",
  },
  {
    title: "学习文章",
    description: "精选通俗易懂的佛学文章，适合初学者系统入门。",
    badge: "即将上线",
  },
];

export default function KnowledgePage() {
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
            汇集佛学经典、核心概念与学习资料，助您循序渐进地理解正法。
          </p>
        </header>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <article
              key={section.title}
              className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <span className="inline-flex w-fit rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-500">
                {section.badge}
              </span>
              <h2 className="mt-4 text-xl font-semibold text-zinc-900">
                {section.title}
              </h2>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-zinc-500">
                {section.description}
              </p>
              <div className="mt-6 h-10 rounded-xl border border-dashed border-zinc-200 bg-zinc-50" />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
