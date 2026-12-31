import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen w-full  bg-[#ebe5d6] p-4 sm:p-8 md:p-10">
      <div className="relative mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1600px] flex-col overflow-hidden rounded-[18px] bg-[#f7f4ec] sm:min-h-[calc(100vh-4rem)] sm:rounded-[24px] md:min-h-[calc(100vh-5rem)]">
        {/* 顶部导航 */}
        <header className="relative z-10 flex w-full items-center justify-between px-3 pt-3 sm:px-4 sm:pt-4">
          <span className="text-lg font-semibold text-[#1f2a24]/85">
            XINDENG
          </span>

          <nav className="flex items-center gap-4 text-sm text-[#1f2a24]/75 sm:gap-6">
            <Link href="/pricing" className="transition hover:text-[#0f766e]">
              Pricing
            </Link>

            <Link
              href="/login?next=/chat"
              className="rounded-full border border-[#1f2a24]/15 bg-white/60 px-4 py-1.5 text-[#1f2a24] backdrop-blur-sm transition hover:bg-white/90"
            >
              Log in
            </Link>
          </nav>
        </header>

        {/* 中部主视觉 */}
        <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <h1
            className="text-5xl font-bold text-[#1f2a24] sm:text-6xl md:text-7xl"
            style={{
              fontFamily: "var(--font-serif-sc)",
              letterSpacing: "0.18em",
            }}
          >
            心灯
          </h1>

          <p className="mt-3 text-xs font-medium tracking-[0.3em] text-[#1f2a24]/65 sm:text-sm">
            XinDeng
          </p>

           <div className="mt-3 max-w-2xl space-y-3">
            <p className="text-lg font-semibold leading-snug text-[#1f2a24] sm:text-xl md:text-2xl">
             A self-serve web AI thinking-organizing tool
              <br />
              <span className="italic text-[#0f766e]">
                Turning conversations into a timeline-based structured thinking report.
              </span>
            
            </p>
          </div>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-full border border-[#1f2a24]/10 bg-white/80 px-6 py-3 text-sm font-medium text-[#1f2a24] shadow-sm backdrop-blur transition hover:bg-white"
            >
              <span>Product demo</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1f2a24] text-[11px] text-white">
                ↗
              </span>
            </Link>

            <Link
              href="/login?next=/chat"
              className="inline-flex items-center gap-2 rounded-full border border-[#1f2a24]/10 bg-white/80 px-6 py-3 text-sm font-medium text-[#1f2a24] shadow-sm backdrop-blur transition hover:bg-white"
            >
              <span>Start organizing</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1f2a24] text-[11px] text-white">
                ↗
              </span>
            </Link>
          </div>
        </section>

        {/* 底部区域 */}
        <footer className="relative z-10 mt-auto w-full px-4 py-6 text-center sm:px-8">
          <p className="mb-3 text-base tracking-[0.22em] text-[#1f2a24]/60 sm:text-lg">
            灯照千年暗 · 心见本来人
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <Link
              href="/privacy"
              className="rounded-full border border-[#1f2a24]/15 bg-white/55 px-4 py-1.5 text-xs text-[#1f2a24]/80 backdrop-blur-sm transition hover:border-[#0f766e]/50 hover:bg-white/80 hover:text-[#0f766e]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="rounded-full border border-[#1f2a24]/15 bg-white/55 px-4 py-1.5 text-xs text-[#1f2a24]/80 backdrop-blur-sm transition hover:border-[#0f766e]/50 hover:bg-white/80 hover:text-[#0f766e]"
            >
              Terms of Service
            </Link>
            <Link
              href="/refund"
              className="rounded-full border border-[#1f2a24]/15 bg-white/55 px-4 py-1.5 text-xs text-[#1f2a24]/80 backdrop-blur-sm transition hover:border-[#0f766e]/50 hover:bg-white/80 hover:text-[#0f766e]"
            >
              Refund Policy
            </Link>
            <a
              href="mailto:xindeng@aifoxue.org"
              className="rounded-full border border-[#1f2a24]/15 bg-white/55 px-4 py-1.5 text-xs text-[#1f2a24]/80 backdrop-blur-sm transition hover:border-[#0f766e]/50 hover:bg-white/80 hover:text-[#0f766e]"
            >
              Contact
            </a>
          </div>

          <p className="mt-4 text-[11px] leading-5 text-[#1f2a24]/55">
            © 2026 Huanggang Xindeng Artificial Intelligence Technology Co., Ltd.
          </p>
          <p className="mt-1 text-[11px] leading-5 text-[#1f2a24]/50">
           Disclaimer: AI-generated content is for reference only and does not constitute professional advice. Xindeng is a self-serve digital software service.
          </p>
        </footer>
      </div>
    </main>
  );
}