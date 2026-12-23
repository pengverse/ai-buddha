import Link from "next/link";

export const metadata = {
  title: "心灯 · 产品说明、使用方式与定价",
  description:
    "AI-powered Eastern cultural wisdom content and personal reflection digital service.",
};

const plans = [
  {
    name: "月度添油 · 拼团版",
    en: "Monthly Access - Group",
    price: "US$6.99",
    period: "约30天数字服务访问",
    desc: "约300次 AI 对话额度、约30天个人历史记录回溯与成长回顾。数字内容，在线自动开通。",
  },
  {
    name: "月度添油 · 单独购买",
    en: "Monthly Access - Single",
    price: "US$7.99",
    period: "约30天数字服务访问",
    desc: "AI 对话额度、个人反思记录与约30天历史记录回溯，在线自动开通。",
  },
  {
    name: "季度添油 · 拼团版",
    en: "Quarterly Access - Group",
    price: "US$19.99",
    period: "约90天数字服务访问",
    desc: "季度 AI 对话额度、个人成长档案与季度心路历程回顾，数字内容，在线交付。",
  },
  {
    name: "季度添油 · 单独购买",
    en: "Quarterly Access - Single",
    price: "US$24.99",
    period: "约90天数字服务访问",
    desc: "季度 AI 对话额度、个人反思记录与历史回溯，在线自动开通。",
  },
  {
    name: "传灯支持包",
    en: "Referral Access Pack",
    price: "US$29.99",
    period: "数字访问包",
    desc: "AI 对话服务额度与个人成长记录功能，纯数字内容，在线交付。",
  },
  {
    name: "护灯长期访问包",
    en: "Guardian Long-term Access",
    price: "US$149.00",
    period: "长期数字访问包",
    desc: "长期 AI 对话服务额度、个人成长记录与报告生成权限，数字内容，在线交付。",
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-zinc-800">
          <div className="mb-8 flex items-center justify-between text-sm">
        <Link href="/" className="text-zinc-500 hover:text-[#0f766e] transition-colors">
          ← 返回首页
        </Link>
        <Link href="/login" className="font-medium text-[#0f766e] hover:underline">
          登录 / 进入心灯
        </Link>
      </div>
      <h1 className="text-3xl font-bold">心灯 · 产品说明、使用方式与定价</h1>

      <section className="mt-6 space-y-4 text-base leading-7">
        <p>
          心灯（Xindeng）是一款 AI 驱动的东方文化内容与个人反思数字服务（SaaS）。
          用户通过网页端与 AI 进行对话，记录个人反思，并生成认知决策参考报告。
        </p>
        <p>
          <strong>使用方式：</strong>注册并登录后，在对话页使用免费额度体验；
          免费额度用完后，可在站内选择对应数字访问包购买。
          付款成功后，系统会自动为当前账号解锁对应的 AI 对话额度、访问期限、
          个人成长记录及报告生成权限，无需人工发货或线下交付。
        </p>
        <p>
          <strong>Digital service only:</strong> All products are digital services
          delivered online automatically after payment. There are no physical goods,
          no shipping, and no human coaching or offline services.
        </p>
      </section>

      <section className="mt-10 grid gap-5 sm:grid-cols-2">
        {plans.map((p) => (
          <div key={p.name} className="rounded-2xl border p-5">
            <div className="text-xs text-zinc-500">{p.en}</div>
            <h2 className="mt-1 text-lg font-semibold">{p.name}</h2>
            <div className="mt-2 text-2xl font-bold">{p.price}</div>
            <div className="mt-1 text-sm text-zinc-500">{p.period}</div>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{p.desc}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 rounded-2xl bg-zinc-50 p-6 text-sm leading-7">
        <h2 className="text-base font-semibold">Policies & Contact</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>All payments are processed by Paddle as Merchant of Record.</li>
          <li>Prices are shown in USD and match checkout amounts.</li>
          <li>
            <Link className="underline" href="/terms">Terms of Service</Link> ·{" "}
            <Link className="underline" href="/privacy">Privacy Policy</Link> ·{" "}
            <Link className="underline" href="/refund">Refund Policy</Link>
          </li>
          <li>
            Contact:{" "}
            <a className="underline" href="mailto:xindeng@aifoxue.org">
              xindeng@aifoxue.org
            </a>
          </li>
        </ul>
      </section>
    </main>
  );
}