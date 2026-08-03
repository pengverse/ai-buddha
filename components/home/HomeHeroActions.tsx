import Link from "next/link";
import { BookIcon, ChatBubbleIcon } from "@/components/home/HomeIcons";

type HomeHeroActionsProps = {
  chatHref: string;
};

const BUTTON_BASE =
  "inline-flex min-w-[200px] items-center gap-2 rounded-full px-6 py-3 text-left transition-colors sm:min-w-[220px] sm:py-4";

export default function HomeHeroActions({ chatHref }: HomeHeroActionsProps) {
  return (
    <div className="mt-0 flex flex-col items-center gap-2.5 sm:flex-row sm:items-center sm:justify-start">
      <Link
        href={chatHref}
        className={`${BUTTON_BASE} bg-[#1A1A1A] text-white shadow-[0_8px_24px_rgba(26,26,26,0.18)] transition-opacity hover:opacity-90`}
      >
        <ChatBubbleIcon className="block h-6 w-6 shrink-0" />
        <span className="flex flex-col items-start gap-0.5">
          <span className="text-lg font-bold leading-tight">
            开始对话
          </span>
          <span className="text-[12px] font-medium leading-snug text-stone-400">
            与 AI 导师开始对话
          </span>
        </span>
      </Link>

      <Link
        href="/knowledge"
        className={`${BUTTON_BASE} border border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-[#FDFCFA]`}
      >
        <BookIcon className="block h-6 w-6 shrink-0 text-[#D4B583]" />
        <span className="flex flex-col items-start gap-0.5">
          <span className="text-lg font-bold leading-tight">
            进入知识库
          </span>
          <span className="text-[12px] font-medium leading-snug text-stone-500">
            系统学习佛学知识
          </span>
        </span>
      </Link>
    </div>
  );
}
