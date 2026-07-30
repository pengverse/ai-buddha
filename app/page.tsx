import BuddhaBackdrop from "@/components/home/BuddhaBackdrop";
import HomeHeader from "@/components/home/HomeHeader";
import HomeHeroActions from "@/components/home/HomeHeroActions";
import { FeatureIcon } from "@/components/home/HomeIcons";
import { getServerUser } from "@/lib/auth-server";
import { HOME_PAGE_CONTAINER } from "@/lib/home-layout";

const WISDOM_QUOTES = [
  { text: "诸恶莫作，众善奉行，自净其意，是诸佛教。", source: "法句经" },
  { text: "色不异空，空不异色，色即是空，空即是色。", source: "心经" },
  { text: "一切有为法，如梦幻泡影，如露亦如电，应作如是观。", source: "金刚经" },
  { text: "菩提本无树，明镜亦非台，本来无一物，何处惹尘埃。", source: "六祖坛经" },
  { text: "迷闻经累劫，悟则刹那间。", source: "六祖坛经" },
  { text: "观自在菩萨，行深般若波罗蜜多时，照见五蕴皆空。", source: "心经" },
];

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

function pickRandomQuote() {
  return WISDOM_QUOTES[Math.floor(Math.random() * WISDOM_QUOTES.length)];
}

export default async function Home() {
  const user = await getServerUser();
  const chatHref = user ? "/chat" : "/login?next=/chat";
  const quote = pickRandomQuote();

  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-x-hidden bg-[#F9F8F4] text-stone-800">
      <HomeHeader
        isLoggedIn={Boolean(user)}
        userEmail={user?.email ?? ""}
        chatHref={chatHref}
      />

      <main className="relative z-10 flex-1 pb-0">
        <div className={`${HOME_PAGE_CONTAINER} flex flex-col gap-0`}>
          {/* Hero — 固定高度，首屏可见卡片与引用 */}
          <section className="relative mt-8 flex h-auto flex-col overflow-hidden lg:flex-row lg:items-start lg:justify-between">
            <div className="relative z-10 w-full min-w-0 shrink-0 lg:w-1/2">
              <span className="inline-flex rounded-full border border-[#D4B583]/35 bg-[#F5EDDB]/80 px-3.5 py-1 text-xs tracking-wide text-[#8A7348]">
                愿以 AI 弘扬正法
              </span>

              <h1 className="mt-2 font-[family-name:var(--font-serif-sc)] text-[36px] font-bold leading-[1.05] tracking-[-0.04em] text-stone-800 sm:text-[48px] lg:text-[60px]">
                AI 佛学导师
              </h1>

              <p className="mt-1.5 max-w-md text-[17px] font-medium leading-[1.6] text-stone-600 sm:text-[20px]">
                AI 不只是回答佛法，更陪伴每一次人生的困惑。
              </p>

              <div className="mt-2 [&>div]:!mt-0">
                <HomeHeroActions chatHref={chatHref} />
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] text-stone-400">
                {AUX_TAGS.map((tag, index) => (
                  <span
                    key={tag.label}
                    className="inline-flex items-center gap-2.5"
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

            <div className="relative hidden shrink-0 items-start justify-center lg:flex lg:h-[340px] lg:w-1/2 [&>*]:!ml-0 [&>*]:mx-auto [&>*]:!justify-center">
              <BuddhaBackdrop />
            </div>
          </section>

          {/* Feature cards */}
          <section id="about" className="mt-2">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {FEATURE_CARDS.map((card) => (
                <article
                  key={card.title}
                  className="flex h-[150px] min-w-0 flex-row items-start gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_40px_rgba(42,42,42,0.06)] transition-shadow hover:shadow-[0_16px_48px_rgba(42,42,42,0.08)]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5EDDB]">
                    <FeatureIcon
                      type={card.icon}
                      className="h-8 w-8 shrink-0 text-[#D4B583]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-stone-800">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 overflow-hidden text-sm font-medium leading-relaxed text-stone-500">
                      {card.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Quote banner */}
          <section className="mt-4 pb-0">
            <div className="relative w-full overflow-hidden rounded-2xl bg-[#F4EFE6] px-8 py-5 sm:px-10 sm:py-6">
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

              <div className="relative z-10 mx-auto flex w-full min-w-0 max-w-3xl flex-col items-center gap-1.5 text-center">
                <blockquote className="w-full text-center">
                  <p className="font-[family-name:var(--font-serif-sc)] text-base leading-relaxed text-stone-800 sm:text-lg">
                    <span className="mr-1 align-top font-serif text-6xl leading-none text-[#D4B583]">
                      「
                    </span>
                    {quote.text}
                    <span className="ml-1 align-bottom font-serif text-6xl leading-none text-[#D4B583]">
                      」
                    </span>
                  </p>
                </blockquote>
                <footer className="w-full text-center text-sm text-stone-500">
                  —— {quote.source}
                </footer>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
