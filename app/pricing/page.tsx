import Link from "next/link";

export const metadata = {
  title: "心灯 · Product Details & Pricing",
  description:
    "Xindeng is an AI conversation and thought-organizing digital service for personal reference before making decisions.",
};

const plans = [
  {
    name: "Monthly Digital Access — Standard",
    price: "US$6.99",
    period: "About 30 days of digital access",
    desc: "Includes approx. 300 AI conversation credits, personal thought records, 30-day history review, and structured thinking reports. One-time payment, online automatic unlock.",
  },
  {
    name: "Monthly Digital Access — Plus",
    price: "US$7.99",
    period: "About 30 days of digital access",
    desc: "Includes AI conversation credits, personal thought records, and 30-day history review. One-time payment, online automatic unlock.",
  },
  {
    name: "Quarterly Digital Access — Standard",
    price: "US$19.99",
    period: "About 90 days of digital access",
    desc: "Includes quarterly AI conversation credits, personal reflection archive, and 90-day history review. One-time payment, online automatic unlock.",
  },
  {
    name: "Quarterly Digital Access — Plus",
    price: "US$24.99",
    period: "About 90 days of digital access",
    desc: "Includes quarterly AI conversation credits, personal thought records, and 90-day history review. One-time payment, online automatic unlock.",
  },
  {
    name: "Extended Digital Access Pack",
    price: "US$29.99",
    period: "Digital access pack",
    desc: "Includes additional AI conversation credits and personal reflection records. Digital delivery only. One-time payment.",
  },
  {
    name: "Long-term Digital Access Pack",
    price: "US$149.00",
    period: "Long-term digital access",
    desc: "Includes long-term AI conversation credits, personal reflection archive, history review, and structured report generation. Digital delivery only. One-time payment.",
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-zinc-800">
      <div className="mb-8 flex items-center justify-between text-sm">
        <Link
          href="/"
          className="text-zinc-500 transition-colors hover:text-[#0f766e]"
        >
          ← Back to home
        </Link>
        <Link
          href="/login?next=/chat"
          className="font-medium text-[#0f766e] hover:underline"
        >
          Log in / Enter Xindeng
        </Link>
      </div>

      <h1 className="text-3xl font-bold">
        心灯 · Product Details &amp; Pricing
      </h1>

      <section className="mt-6 space-y-4 text-base leading-7">
        <p>
          Xindeng (心灯) is an AI conversation and thought-organizing digital
          service. It helps users sort through their thoughts, save structured
          notes, review a personal journey timeline, and generate structured
          thinking reports as a reference before making decisions.
        </p>
        <p>
          <strong>How it works:</strong> Register and log in to use the free
          starter quota. After the free quota is used, you can select a digital
          access pack. After payment, the corresponding AI conversation credits,
          access period, thought records, journey timeline, and structured report
          permissions are automatically unlocked for the current account.
        </p>
        <p>
          <strong>Digital service only:</strong> All products are digital
          services delivered online automatically after payment. There are no
          physical goods, no shipping, and no human coaching or offline services.
          All purchases are one-time payments, not recurring subscriptions.
        </p>
      </section>

      <section className="mt-10 grid gap-5 sm:grid-cols-2">
        {plans.map((p) => (
          <div key={p.name} className="rounded-2xl border p-5">
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <div className="mt-2 text-2xl font-bold">{p.price}</div>
            <div className="mt-1 text-sm text-zinc-500">{p.period}</div>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{p.desc}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 rounded-2xl bg-zinc-50 p-6 text-sm leading-7">
        <h2 className="text-base font-semibold">Policies &amp; Contact</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>All payments are processed by Paddle as Merchant of Record.</li>
          <li>Prices are shown in USD and match checkout amounts.</li>
          <li>
            <Link className="underline" href="/terms">
              Terms of Service
            </Link>{" "}
            ·{" "}
            <Link className="underline" href="/privacy">
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link className="underline" href="/refund">
              Refund Policy
            </Link>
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