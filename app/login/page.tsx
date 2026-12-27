import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata = {
  title: "Log in · 心灯",
  description:
    "Log in to 心灯, an AI conversation and thought-organizing digital service.",
};

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col bg-[#f8f7f4] text-[#1f2a24]">
      {/* 左上角返回首页 */}
      <div className="absolute left-6 top-6 z-10 sm:left-8 sm:top-8">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-[#0f766e]"
        >
          ← Back to home
        </Link>
      </div>

      {/* 居中主体 */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        {/* 品牌区 */}
        <div className="mb-10 flex flex-col items-center text-center">
          <img
            src="/logo.png"
            alt="心灯"
            className="mb-3 h-11 w-11 object-contain opacity-90"
          />
          <h1 className="text-3xl font-semibold tracking-[0.18em] text-[#1f2a24]">
            心灯
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Sign in with your email to continue.
          </p>
        </div>

        {/* 登录表单 */}
        <div className="w-full max-w-sm">
          <Suspense
            fallback={
              <div className="text-center text-sm text-zinc-400">
                Loading...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        {/* 简短法律提示，不放整排页脚 */}
        <div className="mt-8 max-w-sm text-center text-xs leading-5 text-zinc-400">
          By continuing, you agree to our{" "}
          <Link
            href="/terms"
            className="text-zinc-600 underline hover:text-[#0f766e]"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-zinc-600 underline hover:text-[#0f766e]"
          >
            Privacy Policy
          </Link>
          . See{" "}
          <Link
            href="/pricing"
            className="text-zinc-600 underline hover:text-[#0f766e]"
          >
            Product Details &amp; Pricing
          </Link>{" "}
          for digital access options.
        </div>
      </div>
    </main>
  );
}