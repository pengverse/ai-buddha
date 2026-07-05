import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-white px-6">
      <main className="flex max-w-lg flex-col items-center text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
          鹏界 AI 佛学导师
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-zinc-500 sm:text-xl">
          愿以 AI 弘扬正法，
          <br />
          让更多人正确理解佛法。
        </p>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/chat"
            className="inline-flex h-12 min-w-[140px] items-center justify-center rounded-full bg-zinc-900 px-8 text-base font-medium text-white transition-colors hover:bg-zinc-700"
          >
            开始提问
          </Link>
          <Link
            href="/knowledge"
            className="inline-flex h-12 min-w-[140px] items-center justify-center rounded-full border border-zinc-200 bg-white px-8 text-base font-medium text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
          >
            进入知识库
          </Link>
        </div>
      </main>
    </div>
  );
}
