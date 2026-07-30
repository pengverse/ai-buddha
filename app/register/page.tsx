import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export default function RegisterPage() {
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
            注册账户
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-500">
            使用邮箱注册，开启您的佛学学习之旅
          </p>
        </header>

        <div className="mt-8">
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
