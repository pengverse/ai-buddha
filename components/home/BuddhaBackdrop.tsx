import Image from "next/image";

export default function BuddhaBackdrop() {
  return (
    <div
      aria-hidden
      className="relative flex h-auto w-full max-h-[450px] items-center justify-center"
    >
      {/* 纯装饰性背景光 — 唯一允许 absolute 的部分 */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_75%_at_50%_48%,rgba(255,252,246,0.18)_0%,rgba(247,245,240,0.08)_38%,transparent_72%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(480px,80%)] w-[min(480px,90%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,181,131,0.55)_0%,rgba(200,169,107,0.28)_32%,rgba(212,181,131,0.12)_52%,transparent_74%)] blur-[1px]" />
      <div className="pointer-events-none absolute left-1/2 top-[46%] h-[min(360px,65%)] w-[min(360px,75%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,169,107,0.35)_0%,rgba(200,169,107,0.12)_42%,transparent_72%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[50%] h-[min(280px,55%)] w-[min(280px,65%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.65)_0%,rgba(255,252,245,0.22)_48%,transparent_76%)]" />

      <Image
        src="/images/image-home.png"
        alt=""
        width={720}
        height={864}
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="relative z-10 w-full max-h-[450px] object-contain object-center drop-shadow-[0_0_28px_rgba(255,250,240,0.65)] drop-shadow-[0_0_52px_rgba(212,181,131,0.42)] drop-shadow-[0_0_96px_rgba(200,169,107,0.28)]"
      />
    </div>
  );
}
