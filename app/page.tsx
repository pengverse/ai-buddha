import BuddhaBackdrop from "@/components/home/BuddhaBackdrop";
import HomeHeader from "@/components/home/HomeHeader";
import HomeHeroActions from "@/components/home/HomeHeroActions";
import { FeatureIcon } from "@/components/home/HomeIcons";
import PageTextureBackdrop from "@/components/home/PageTextureBackdrop";
import { getServerUser } from "@/lib/auth-server";
import { HOME_PAGE_CONTAINER } from "@/lib/home-layout";

const FEATURE_CARDS = [
  {
    icon: "mentor" as const,
    title: "AI 佛学导师",
    description: "理解你的问题，结合佛法给予个性化的建议与陪伴。",
  },
  {
    icon: "library" as const,
    title: "标准佛学知识库",
    description: "系统、权威、不断更新的佛学知识，助你深入学习佛法。",
  },
  {
    icon: "companion" as const,
    title: "长期修行陪伴",
    description: "记录你的修行历程，陪伴你在佛法中不断成长。",
  },
];

const AUX_TAGS = [
  { icon: "♡", label: "理解你的问题" },
  { icon: "☼", label: "结合佛法智慧" },
  { icon: "☘", label: "给予温暖陪伴" },
];

const AUX_SEPARATORS = ["♡", "⚘", "✦"];

const HERO_QUOTE = {
  text: "色不异空，空不异色，色即是空，空即是色。",
  source: "心经",
};

export default async function Home() {
  const user = await getServerUser();
  const chatHref = user ? "/chat" : "/login?next=/chat";

  return (
    <div className="relative flex flex-col overflow-x-hidden bg-[#FBF9F6] text-stone-800">
      <PageTextureBackdrop />
      <div className={`relative z-10 ${HOME_PAGE_CONTAINER} flex flex-col gap-1`}>
        <HomeHeader
          isLoggedIn={Boolean(user)}
          userEmail={user?.email ?? ""}
          chatHref={chatHref}
        />

        {/* Hero — 文档流 Flex，无 absolute 布局 */}
        <section className="flex h-auto flex-col gap-12 pt-6 lg:flex-row lg:items-center lg:gap-20 lg:pt-8">
          <div className="hero-text-content -mt-8 ml-10 flex w-full min-w-0 flex-col justify-start lg:w-1/2 lg:max-w-2xl lg:justify-center lg:pr-16">
            <span className="inline-flex w-fit rounded-full border border-[#D4B583]/35 bg-[#F5EDDB]/80 px-3.5 py-1 text-base tracking-wide text-black">
              愿以 AI 弘扬正法
            </span>

            <h1 className="mt-4 font-sans text-6xl font-black leading-[1.05] tracking-tight text-stone-800 lg:text-7xl">
              AI 佛学导师
            </h1>

            <p className="mt-3 max-w-md text-xl font-semibold leading-[1.6] text-stone-600">
              AI 不只是回答佛法，
              <br />
              更陪伴每一次人生的困惑。
            </p>

            <div className="mt-5 [&>div]:!mt-0">
              <HomeHeroActions chatHref={chatHref} />
            </div>

            <div className="mt-5 flex flex-nowrap items-center gap-x-2 gap-y-2 text-base text-black">
              {AUX_TAGS.map((tag, index) => (
                <span
                  key={tag.label}
                  className="inline-flex items-center gap-2"
                >
                  {index > 0 ? (
                    <span className="text-[10px] text-[#D4B583]/70">
                      {AUX_SEPARATORS[index - 1]}
                    </span>
                  ) : null}
                  <span className="text-[#D4B583]/80">{tag.icon}</span>
                  {tag.label}
                </span>
              ))}
            </div>
          </div>

          <div className="hero-image-container flex w-full min-w-0 items-center justify-center lg:w-1/2">
            <BuddhaBackdrop />
          </div>
        </section>

        <div className="flex flex-col gap-1">
        {/* 功能卡片 */}
        <section id="about" className="py-2">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {FEATURE_CARDS.map((card) => (
              <article
                key={card.title}
                className="flex min-w-0 flex-row items-start gap-4 rounded-2xl bg-white p-6 shadow-[0_10px_40px_rgba(42,42,42,0.06)] transition-shadow hover:shadow-[0_16px_48px_rgba(42,42,42,0.08)]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5EDDB]">
                  <FeatureIcon
                    type={card.icon}
                    className="h-8 w-8 shrink-0 text-[#D4B583]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-sans text-xl font-bold text-stone-800">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-base font-medium leading-relaxed text-stone-500">
                    {card.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 金句 */}
        <section>
          <div className="relative h-auto overflow-hidden rounded-2xl bg-[#F4EFE6] px-8 pt-2 pb-2 sm:px-10">
            <svg
              aria-hidden
              className="pointer-events-none absolute bottom-0 right-0 z-0 h-32 w-56 text-[#D4B583] opacity-20 sm:h-36 sm:w-64"
              viewBox="0 0 280 120"
              fill="none"
              preserveAspectRatio="xMaxYMax meet"
            >
              <path
                d="M0 92 C48 76 96 86 148 78 C196 71 236 62 280 54 V120 H0 Z"
                fill="currentColor"
              />
              <path
                d="M0 98 C56 84 108 92 160 84 C208 77 248 68 280 62"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M20 82 C64 68 108 76 152 70 C188 65 228 58 260 50"
                stroke="currentColor"
                strokeWidth="1.1"
                opacity="0.85"
              />
              <path
                d="M150 46 L168 32 L186 42 L204 28 L224 38 L248 24"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />
              <path
                d="M176 52 C188 44 200 48 212 40"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.75"
              />
            </svg>

            <div className="relative z-10 mx-auto w-full min-w-0 max-w-3xl text-center">
              <div className="flex flex-row flex-nowrap items-center justify-center gap-2">
                <blockquote className="whitespace-nowrap">
                  <p className="whitespace-nowrap font-[family-name:var(--font-serif-sc)] font-serif text-lg leading-none tracking-[0.08em] text-stone-800 sm:tracking-[0.1em]">
                    <span className="mr-1 inline font-serif text-3xl leading-none tracking-normal text-[#D4B583] sm:text-4xl">
                      「
                    </span>
                    {HERO_QUOTE.text}
                    <span className="ml-1 inline font-serif text-3xl leading-none tracking-normal text-[#D4B583] sm:text-4xl">
                      」
                    </span>
                  </p>
                </blockquote>
                <footer className="shrink-0 whitespace-nowrap font-[family-name:var(--font-serif-sc)] text-sm leading-none tracking-[0.14em] text-stone-500">
                  —— {HERO_QUOTE.source}
                </footer>
              </div>
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
