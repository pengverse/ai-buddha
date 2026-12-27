"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  // Step 1: send verification code
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isLoading) return;

    setIsLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (!error) {
      setStep("code");
    }

    setIsLoading(false);
  };

  // Step 2: verify code and sign in
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || isLoading) return;

    setIsLoading(true);

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });

    if (!error) {
      router.push("/chat");
      router.refresh();
    } else {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500 flex w-full flex-col mt-8">
      {step === "email" ? (
        <form onSubmit={handleSendCode} className="flex flex-col gap-6">
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full bg-transparent border-b border-zinc-300 py-3 text-[16px] text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-800 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !email}
            className="mt-2 w-full rounded-xl bg-zinc-900 py-3.5 text-[15px] font-medium tracking-widest text-white transition-all hover:bg-zinc-800 disabled:opacity-40"
          >
            {isLoading ? "Sending..." : "Continue"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="flex flex-col gap-6">
          <div className="relative">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter 8-digit code"
              required
              maxLength={8}
              className="w-full bg-transparent border-b border-zinc-300 py-3 text-[24px] tracking-[0.5em] text-center text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-800 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || code.length < 8}
            className="mt-2 w-full rounded-xl bg-zinc-900 py-3.5 text-[15px] font-medium tracking-widest text-white transition-all hover:bg-zinc-800 disabled:opacity-40"
          >
            {isLoading ? "Verifying..." : "Sign in"}
          </button>
        </form>
      )}
    </div>
  );
}