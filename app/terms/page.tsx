import Link from "next/link";

export const metadata = {
  title: "Terms of Service · 心灯",
  description:
    "Terms of Service for Xindeng, an AI conversation and thought-organizing digital service.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-800">
      <h1 className="text-3xl font-bold tracking-[0.04em]">
        Terms of Service · 心灯
      </h1>
      <p className="mt-4 text-sm text-zinc-400">
        Effective date: December 26, 2026
      </p>

      <section className="mt-10 space-y-8 text-[15px] leading-8 text-zinc-700">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            1. Service Description
          </h2>
          <p className="mt-2">
            Welcome to 心灯 (Xindeng). 心灯 is an AI conversation and
            thought-organizing digital service provided by Huanggang Xindeng
            Artificial Intelligence Technology Co., Ltd. The service helps users
            sort through their thoughts, save structured records, review a personal
            journey timeline, and generate structured thinking reports as a
            personal reference before making decisions.
          </p>
          <p className="mt-2">
            心灯 is a software tool only. It does not provide medical,
            psychological, legal, financial, investment, or professional advice,
            and does not provide fortune-telling, divination, or any supernatural
            services. All AI-generated content is for personal reference only. Any
            decision you make remains your own responsibility.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            2. Digital Service and Payment
          </h2>
          <p className="mt-2">
            All products offered by 心灯 are online digital services and digital
            access rights delivered automatically after payment. There are no
            physical goods, no shipping, no human consultation, and no offline
            services.
          </p>
          <p className="mt-2">
            Payments are processed by Creem, acting as Merchant of Record. Prices
            are shown in USD and match the checkout amounts. All purchases are
            one-time payments unless explicitly stated otherwise, and no recurring
            subscription is created by default.
          </p>
          <p className="mt-2">
            After successful payment, the corresponding AI conversation credits,
            access period, thought records, journey timeline, and structured report
            permissions will be unlocked for the current account automatically.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            3. Refund Policy
          </h2>
          <p className="mt-2">
            Refund requests are handled according to our Refund Policy. Please see
            the Refund Policy page for details. Nothing in this section limits any
            mandatory rights you may have under applicable consumer law.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            4. User Conduct and Safety
          </h2>
          <p className="mt-2">
           You agree to comply with the laws and regulations applicable in your
            jurisdiction. You may not use the service or its AI generator to
            create, copy, publish, or distribute content that is illegal,
            abusive, harassing, hateful, sexually explicit, pornographic, or
            NSFW (Not Safe For Work), or that promotes violence, incites
            self-harm, or otherwise violates applicable law. If a safety
            threshold is triggered, the system may interrupt the conversation
            and take appropriate action, including suspending or terminating
            access.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            5. Product Iteration and Feedback
          </h2>
          <p className="mt-2">
            心灯 is a continuously evolving software service. Some features may be
            added, changed, limited, or optimized over time. We make reasonable
            efforts to provide a stable experience but cannot guarantee that all
            features will be available at all times without interruption. Your
            feedback is valuable and helps us improve the product.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            6. Intellectual Property
          </h2>
          <p className="mt-2">
            The product architecture, algorithms, UI design, prompts, and the
            structure and presentation of generated reports belong to 心灯 /
            Huanggang Xindeng Artificial Intelligence Technology Co., Ltd., unless
            otherwise stated. You may not reverse engineer, scrape, copy, or
            commercially exploit the service without authorization.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            7. Privacy
          </h2>
          <p className="mt-2">
            Our handling of personal information is described in the Privacy
            Policy. Please read it carefully.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            8. Disclaimer
          </h2>
          <p className="mt-2">
            心灯 is an AI conversation and thought-organizing tool. It does not
            provide medical diagnosis or treatment, psychological therapy, legal
            advice, investment advice, or financial asset custody services. AI
            output may be inaccurate, incomplete, or unsuitable for your specific
            situation. You are responsible for verifying important information and
            for any decision you make.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            9. Changes and Termination
          </h2>
          <p className="mt-2">
            We may revise these Terms as the business develops or as required by
            law. If you continue to use 心灯 after revised terms take effect, you
            accept the revised terms. If you do not agree, you may stop using the
            service at any time.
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