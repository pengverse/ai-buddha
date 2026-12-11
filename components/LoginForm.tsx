"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email"); // 控制当前是填邮箱还是填验证码
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const router = useRouter();
  const supabase = createClient();

  // 第一步：发送验证码
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isLoading) return;
    
    setIsLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        // 如果你在 Supabase 后台设置了模板发送 Token，这里其实不需要 redirectTo
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setStep("code"); // 切换为输入验证码状态
      setMessage("信已寄出，请查看邮箱获取 8 位验证码。");
    }
    setIsLoading(false);
  };

  // 第二步：验证验证码并登录
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || isLoading) return;

    setIsLoading(true);
    setMessage("");

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });

    if (error) {
      setMessage("验证码错误或已过期，请重新输入。");
      setIsLoading(false);
    } else {
      // 验证成功，跳转回聊天页
      router.push("/chat");
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col w-full mt-8 animate-in fade-in duration-500">
      {step === "email" ? (
        <form onSubmit={handleSendCode} className="flex flex-col gap-6">
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="你的邮箱地址…"
              required
              className="w-full bg-transparent border-b border-zinc-300 py-3 text-[16px] text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-800 focus:outline-none transition-colors text-center font-zen"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !email}
            className="mt-2 w-full rounded-xl bg-zinc-900 py-3.5 text-[15px] font-medium tracking-widest text-white transition-all hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "正在寄信…" : "点亮心灯"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="flex flex-col gap-6">
          <div className="relative">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="输入 8 位验证码"
              required
              maxLength={8}
              className="w-full bg-transparent border-b border-zinc-300 py-3 text-[24px] tracking-[0.5em] text-center text-zinc-800 placeholder:text-zinc-400 placeholder:text-[16px] placeholder:tracking-normal focus:border-zinc-800 focus:outline-none transition-colors font-sans"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || code.length < 8}
            className="mt-2 w-full rounded-xl bg-zinc-900 py-3.5 text-[15px] font-medium tracking-widest text-white transition-all hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "正在点亮…" : "确认入灯"}
          </button>
          
          <button
            type="button"
            onClick={() => setStep("email")}
            className="text-[13px] text-zinc-400 hover:text-zinc-700 transition-colors mt-2"
          >
            邮箱若填错了？返回上一步
          </button>
        </form>
      )}

      {message && (
        <p className={`mt-6 text-center text-sm font-zen ${message.includes("信已") ? "text-teal-700" : "text-red-500"}`}>
          {message}
        </p>
      )}
    </div>
  );
}