import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full py-6 mt-auto border-t border-zinc-200/30 bg-transparent flex flex-col items-center justify-center text-[11px] text-zinc-400 font-zen tracking-wider gap-2">
      <div className="flex items-center gap-4">
        {/* 指向独立的隐私页 */}
        <Link href="/privacy" className="hover:text-[#0f766e] transition-colors">
          隐私政策
        </Link>
        <span className="text-zinc-300">|</span>
        {/* 指向原有的条款页 */}
        <Link href="/terms" className="hover:text-[#0f766e] transition-colors">
          服务条款
        </Link>
        <span className="text-zinc-300">|</span>
        {/* 指向独立的退款页 */}
        <Link href="/refund" className="hover:text-[#0f766e] transition-colors">
          退款政策
        </Link>
        <span className="text-zinc-300">|</span>
        {/* 产品说明与定价 */}
        <Link href="/pricing" className="hover:text-[#0f766e] transition-colors">
          产品说明与定价
        </Link>
        <span className="text-zinc-300">|</span>
        {/* 刚才开通的企业邮箱 */}
        <a href="mailto:xindeng@aifoxue.org" className="hover:text-[#0f766e] transition-colors">
          联系我们
        </a>
      </div>
      <p>© {new Date().getFullYear()} 心灯 · 一灯能照千年暗</p>
    </footer>
  );
}