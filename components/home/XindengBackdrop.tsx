import Image from "next/image";

export default function XindengBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
      {/* 桌面端底图：放大+偏移隐藏水印，透明度极低 */}
      <div className="absolute inset-0 hidden opacity-10 md:block">
        <Image
          src="/xindeng-bg.png"
          alt="心灯水墨背景"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center contrast-150"


        />
      </div>
      
      {/* 移动端底图：稍微放大并靠右下，防止挡住左侧的标题文字 */}
      <div className="absolute inset-0 opacity-10 md:hidden">
        <Image
          src="/xindeng-bg.png"
          alt="心灯水墨背景"
          fill
          sizes="100vw"
          className="object-cover object-center contrast-125"
        />
      </div>
    </div>
  );
}