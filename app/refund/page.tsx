import Link from "next/link";

export const metadata = {
  title: "Refund Policy · 心灯",
  description:
    "Refund Policy for Xindeng, an AI conversation and thought-organizing digital service.",
};

export default function RefundPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-800">
      <h1 className="text-3xl font-bold tracking-[0.04em]">
        Refund Policy · 心灯
      </h1>
      <p className="mt-4 text-sm text-zinc-400">
        Effective date: December 26, 2026
      </p>

      <section className="mt-10 space-y-8 text-[15px] leading-8 text-zinc-700">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            1. Digital Services
          </h2>
          <p className="mt-2">
            心灯 (Xindeng) provides AI conversation and thought-organizing
            digital services, including AI conversation credits, structured
            thought records, personal journey timelines, history review, and
            structured thinking reports. All products are pure online digital
            services delivered automatically after payment. There are no physical
            goods, no shipping, and no human consultation or offline services.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            2. Refund Eligibility
          </h2>
          <p className="mt-2">
            You may request a refund within 14 days of purchase. If the digital
            service was not delivered, failed to activate, or experienced a
            significant technical issue that prevents normal use, we will verify
            the issue and provide a replacement or a full refund.
          </p>
          <p className="mt-2">
            If you are not satisfied with the purchased digital access within 14
            days of purchase, you may also contact us at xindeng@aifoxue.org to
            request a refund. Where a digital allowance has already been
            substantially consumed, we may deduct the value of the used portion or
            handle the request according to applicable consumer protection laws.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            3. How to Request a Refund
          </h2>
          <p className="mt-2">
            To request a refund or ask about a billing issue, please email{" "}
            <a
              href="mailto:xindeng@aifoxue.org"
              className="text-[#0f766e] underline"
            >
              xindeng@aifoxue.org
            </a>
            . Please include your order ID, payment email, and a brief description
            of the issue. We usually respond and process requests within 3–5
            business days.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            4. Payments and Merchant of Record
          </h2>
          <p className="mt-2">
            All payments are processed by Paddle as Merchant of Record. Approved
            refunds will be returned to the original payment method through
            Paddle. The time for the refund to appear depends on your bank or card
            issuer, typically 5–10 business days after processing.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            5. Service Availability and Changes
          </h2>
          <p className="mt-2">
            心灯 is a continuously evolving software service. Features,
            allowances, and report formats may be updated, adjusted, or optimized
            over time. Material changes will not remove access rights that have
            already been paid for within their stated access period.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            6. Contact
          </h2>
          <p className="mt-2">
            For any refund, billing, or service questions, please contact{" "}
            <a
              href="mailto:xindeng@aifoxue.org"
              className="text-[#0f766e] underline"
            >
              xindeng@aifoxue.org
            </a>
            .
          </p>
        </div>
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