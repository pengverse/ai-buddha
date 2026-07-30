import Link from "next/link";
import { BookIcon, ChatBubbleIcon } from "@/components/home/HomeIcons";

type HomeHeroActionsProps = {
  chatHref: string;
};

const BUTTON_BASE =
  "inline-flex h-12 min-w-[156px] items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium leading-none whitespace-nowrap";

export default function HomeHeroActions({ chatHref }: HomeHeroActionsProps) {
  return (
    <div className="mt-0 flex flex-col items-center gap-2.5 sm:flex-row sm:items-center sm:justify-start">
      <Link
        href={chatHref}
        className={`${BUTTON_BASE} bg-[#1A1A1A] text-white shadow-[0_8px_24px_rgba(26,26,26,0.18)] transition-opacity hover:opacity-90`}
      >
        <ChatBubbleIcon className="block h-5 w-5 shrink-0" />
        <span>开始对话</span>
      </Link>

      <Link
        href="/knowledge"
        className={`${BUTTON_BASE} border border-stone-200 bg-white text-stone-800 transition-colors hover:border-stone-300 hover:bg-[#FDFCFA]`}
      >
        <BookIcon className="block h-5 w-5 shrink-0 text-[#D4B583]" />
        <span>进入知识库</span>
      </Link>
    </div>
  );
}
