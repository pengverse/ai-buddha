import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-white px-6 py-10">
      <main className="w-full max-w-md">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          ← 返回首页
        </Link>

        <header className="mt-6 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            登录账户
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-500">
            登录后可保存您的学习记录与对话进度
          </p>
        </header>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-[15px] text-zinc-500">
                正在加载登录表单…
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
