import HomeHeader from "@/components/home/HomeHeader";
import HomeHeroSearch from "@/components/home/HomeHeroSearch";
import BuddhaBackdrop from "@/components/home/BuddhaBackdrop";
import { getServerUser } from "@/lib/auth-server";

const FEATURE_CARDS = [
  {
    title: "AI 佛学导师",
    description: "理解你的问题，结合佛法给予个性化的建议与陪伴。",
  },
  {
    title: "标准佛学知识",
    description: "系统、权威、不断更新的佛学知识，助你深入学习佛法。",
  },
  {
    title: "长期修行陪伴",
    description: "记录你的修行历程，陪伴你在佛法中不断成长。",
  },
];

const FOOTER_QUOTES = [
  { text: "诸恶莫作，众善奉行，自净其意，是诸佛教。", source: "——《七佛通诫偈》" },
  { text: "一切有为法，如梦幻泡影，如露亦如电，应作如是观。", source: "——《金刚经》" },
  { text: "色即是空，空即是色，受想行识，亦复如是。", source: "——《心经》" },
  { text: "菩提本无树，明镜亦非台，本来无一物，何处惹尘埃。", source: "——《六祖坛经》" },
  { text: "心生种种法生，心灭种种法灭。", source: "——《大乘起信论》" },
  { text: "一花一世界，一叶一菩提。", source: "——《华严经》" },
  { text: "随缘不变，不变随缘。", source: "——佛家偈语" },
];

export default async function Home() {
  const user = await getServerUser();
  const chatHref = user ? "/chat" : "/login?next=/chat";
  // 随机选取一条经文
  const randomQuote = FOOTER_QUOTES[Math.floor(Math.random() * FOOTER_QUOTES.length)];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F9F6F0] text-slate-800">
      {/* 背景水印和渐变 */}
      <BuddhaBackdrop />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-64 bg-gradient-to-t from-slate-200/50 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6 lg:px-8">
        {/* 顶部导航栏 */}
        <HomeHeader
          isLoggedIn={Boolean(user)}
          userEmail={user?.email ?? ""}
          chatHref={chatHref}
        />

        <main className="flex flex-1 flex-col">
          {/* 标题与搜索区域 */}
          <section className="flex flex-1 flex-col items-center px-2 pt-16 pb-12 text-center sm:pt-20 sm:pb-16">
            <h1 className="text-5xl font-bold tracking-tight text-slate-800 sm:text-6xl">
              AI 佛学导师
            </h1>
            <p className="mt-4 max-w-lg  text-xl leading-relaxed text-stone-600  sm:text-2xl">
              用现代科技，解答千年困惑
            </p>

            <div className="mt-6 w-full max-w-xl sm:mt-8">
              <HomeHeroSearch chatRef={chatHref} />
            </div>
          </section>

          {/* 底部三个功能卡片 */}
          <section id="about" className="pb-10 sm:pb-14">
          <div className="grid grid-cols-1 justify-center gap-6 md:grid-cols-[320px_320px_320px] md:gap-12">
              {FEATURE_CARDS.map((card) => (
                                                   <article
                                                   key={card.title}
                                                          className="flex h-[180px] w-[320px] items-center gap-4 rounded-2xl border border-white/60 bg-white/70 p-6 text-left shadow-[0_4px_20px_rgb(0,0,0,0.03)] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:bg-white"
                                                 >         
                                                                                 {/* 左侧：真实的莲花图片图标 */}
                                                                                 <div className="flex h-14 w-14 shrink-0 items-center justify-center">
                  <img 
                    src="/莲花.svg" 
                    alt="莲花" 
                    className="h-12 w-12 grayscale opacity-60" 
                  />
                </div>

                {/* 右侧文字区域（左对齐） */}
                <div className="flex flex-col pt-1">
                  <h3 className="mb-1.5 text-xl font-bold text-slate-800">{card.title}</h3>
                  <p className="text-base leading-relaxed text-slate-500">{card.description}</p>
                </div>
                                                 </article>
              ))}
            </div>
          </section>

          {/* 底部引言 */}
          <section className="mt-auto pb-10 pt-2 sm:pb-12">
          <p className="mx-auto max-w-4xl px-4 text-center text-xl tracking-wide text-black">
          {randomQuote.text}
          <span className="ml-2 text-base text-slate-400">{randomQuote.source}</span>
        </p>
          </section>
        </main>
      </div>
    </div>
  );
}