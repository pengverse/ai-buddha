import Link from "next/link";

export const metadata = {
  title: "Product Demo · 心灯",
  description:
    "Product interface preview for Xindeng, a self-serve AI thinking-organizing web application.",
};

const demos = [
  {
    src: "/demo-chat.png",
    title: "AI Conversation",
    desc: "Users enter thoughts and receive structured AI responses. The software helps organize facts, concerns, and next steps.",
  },
  {
    src: "/demo-journey.png",
    title: "Personal Journey Timeline",
    desc: "Records are automatically organized into a personal journey timeline, so users can review recurring themes and changes over time.",
  },
  {
    src: "/demo-report.png",
    title: "Structured Thinking Report",
    desc: "Generate a structured thinking report as a reference for organizing thoughts before making decisions.",
  },
  {
    src: "/demo-plans.png",
    title: "Digital Access Plans",
    desc: "One-time digital access plans unlock AI conversation credits, history review, and report features instantly online.",
  },
];

export default function DemoPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 text-zinc-800">
      <div className="mb-8 flex items-center justify-between text-sm">
        <Link
          href="/"
          className="text-zinc-500 transition-colors hover:text-[#0f766e]"
        >
          ← Back to Home
        </Link>
        <Link
          href="/login?next=/chat"
          className="font-medium text-[#0f766e] hover:underline"
        >
          Log in / Try Xindeng
        </Link>
      </div>

      <h1 className="text-3xl font-bold">心灯 · Product Demo</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">
        Xindeng is a self-serve web-based AI thinking-organizing tool. The
        screenshots below show the actual software interface: AI conversation,
        personal journey timeline, structured thinking reports, and digital
        access plans.
      </p>
      <p className="mt-2 text-sm text-zinc-500">
        Fully automated digital delivery. Unlocked online after payment. No
        physical goods or human services.
      </p>

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        {demos.map((item) => (
          <div
            key={item.src}
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white"
          >
            <div className="border-b border-zinc-100 bg-zinc-50 p-3">
              <img
                src={item.src}
                alt={item.title}
                className="w-full rounded-xl object-cover"
              />
            </div>
            <div className="p-5">
              <h2 className="text-lg font-semibold text-zinc-900">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12 rounded-2xl bg-zinc-50 p-6 text-sm leading-7 text-zinc-600">
        <h2 className="text-base font-semibold text-zinc-900">
          How the digital service works
        </h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>User logs in and enters thoughts in the AI chat interface.</li>
          <li>AI guides the conversation and extracts structured notes.</li>
          <li>Records are organized into a personal journey timeline.</li>
          <li>User can generate structured thinking reports for personal reference.</li>
          <li>One-time payment unlocks the selected digital access plan instantly online.</li>
        </ol>
        <p className="mt-4">
          Contact:{" "}
          <a
            href="mailto:xindeng@aifoxue.org"
            className="text-[#0f766e] underline"
          >
            xindeng@aifoxue.org
          </a>
        </p>
      </section>

      <div className="mt-12 border-t border-zinc-200 pt-6 text-sm">
        <Link
          href="/"
          className="text-zinc-500 transition-colors hover:text-[#0f766e]"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}