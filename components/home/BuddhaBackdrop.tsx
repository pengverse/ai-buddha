import Image from "next/image";

export default function BuddhaBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none relative h-full w-full overflow-visible"
    >
      <style>{`
        @keyframes buddha-float {
          0%,
          100% {
            transform: translate(-60px, -40px) scale(1.15);
          }
          50% {
            transform: translate(-60px, -52px) scale(1.15);
          }
        }

        .buddha-image-mask {
          transform-origin: bottom center;
          -webkit-mask-image: radial-gradient(
            ellipse 94% 90% at 50% 74%,
            #000 40%,
            rgba(0, 0, 0, 0.88) 56%,
            rgba(0, 0, 0, 0.48) 68%,
            rgba(0, 0, 0, 0.15) 80%,
            transparent 92%
          );
          mask-image: radial-gradient(
            ellipse 94% 90% at 50% 74%,
            #000 40%,
            rgba(0, 0, 0, 0.88) 56%,
            rgba(0, 0, 0, 0.48) 68%,
            rgba(0, 0, 0, 0.15) 80%,
            transparent 92%
          );
        }
      `}</style>

      {/* 外围环境光 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_75%_at_50%_48%,rgba(255,252,246,0.18)_0%,rgba(247,245,240,0.08)_38%,transparent_72%)]" />

      {/* 佛像背后 — 金黄色径向发光 */}
      <div className="absolute left-1/2 top-[46%] h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,181,131,0.55)_0%,rgba(200,169,107,0.28)_32%,rgba(212,181,131,0.12)_52%,transparent_74%)] blur-[1px]" />

      {/* 金光 */}
      <div className="absolute left-1/2 top-[44%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,169,107,0.35)_0%,rgba(200,169,107,0.12)_42%,transparent_72%)]" />

      {/* 白光 */}
      <div className="absolute left-1/2 top-[50%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.65)_0%,rgba(255,252,245,0.22)_48%,transparent_76%)]" />

      <div className="absolute inset-0 flex items-end justify-center pb-2">
        <div
          className="buddha-image-mask relative h-[88%] w-full max-w-[720px] drop-shadow-[0_0_28px_rgba(255,250,240,0.65)] drop-shadow-[0_0_52px_rgba(212,181,131,0.42)] drop-shadow-[0_0_96px_rgba(200,169,107,0.28)]"
          style={{ animation: "buddha-float 6s ease-in-out infinite" }}
        >
          <div
            aria-hidden
            className="absolute bottom-[6%] left-1/2 z-0 h-[320px] w-[480px] -translate-x-1/2"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 50% 50%, #F3EBDB 0%, rgba(243, 235, 219, 0.55) 38%, transparent 72%)",
              filter: "blur(80px)",
            }}
          />
          <Image
            src="/images/image-home.png"
            alt=""
            fill
            priority
            sizes="50vw"
            className="absolute inset-0 z-[1] object-contain object-bottom"
          />
        </div>
      </div>
    </div>
  );
}
