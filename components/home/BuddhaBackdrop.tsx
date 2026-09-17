import Image from "next/image";

export default function BuddhaBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
      {/* 桌面端底图：放大+偏移隐藏水印，透明度极低 */}
      <div className="absolute inset-0 hidden opacity-[0.18] md:block">
        <Image
          src="/buddha-bg.png"
          alt="佛像水墨背景"
          fill
          priority
          sizes="100vw"
          className="scale-110 -translate-y-6 translate-x-4 object-cover object-right"
        />
      </div>
      
      {/* 移动端底图：稍微放大并靠右下，防止挡住左侧的标题文字 */}
      <div className="absolute inset-0 opacity-[0.08] md:hidden">
        <Image
          src="/buddha-bg.png"
          alt="佛像水墨背景"
          fill
          sizes="100vw"
          className="scale-125 -translate-y-6 translate-x-8 object-cover object-[80%_center]"
        />
      </div>
    </div>
  );
}