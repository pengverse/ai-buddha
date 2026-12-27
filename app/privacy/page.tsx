import Link from "next/link";

export const metadata = {
  title: "Privacy Policy · 心灯",
  description:
    "Privacy Policy for Xindeng, an AI conversation and thought-organizing digital service.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-800">
      <h1 className="text-3xl font-bold tracking-[0.04em]">
        Privacy Policy · 心灯
      </h1>
      <p className="mt-4 text-sm text-zinc-400">
        Last updated: December 26, 2026
      </p>

      <section className="mt-10 space-y-8 text-[15px] leading-8 text-zinc-700">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            To provide the AI conversation and thought-organizing digital service
            of 心灯, we collect only the information necessary for the service,
            such as: 1. your login email address; 2. personal information you
            voluntarily enter; 3. text and records you enter during conversations.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            2. How We Use Information
          </h2>
          <p className="mt-2">
            <strong>Core service:</strong> Your information is used to provide AI
            conversations, generate personal thought records, journey timelines,
            and structured thinking reports as a personal reference before making
            decisions. It does not constitute medical, psychological, legal,
            financial, or professional advice. Chat records are used to maintain
            continuous conversations with 心灯.
          </p>
          <p className="mt-2">
            <strong>De-identification and improvement:</strong> To improve the
            quality of 心灯, we may analyze text after removing personal identifiers
            such as email addresses and real names. Such analysis will not be
            linked back to any specific individual.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            3. Data Storage and Security
          </h2>
          <p className="mt-2">
            Your data is stored on cloud infrastructure that meets industry
            security standards (Supabase). We apply strict access controls and do
            not sell, rent, or share your personal data with third parties, except
            where disclosure is required by law.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            4. Payments and Third-Party Services
          </h2>
          <p className="mt-2">
            When you make a payment, your payment information (such as card
            details) is processed and encrypted directly by our global payment
            provider, Paddle, acting as Merchant of Record. We do not store your
            full card number or payment credentials on our servers.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            5. Your Rights and Deletion
          </h2>
          <p className="mt-2">
            You have control over your data. You may delete individual history
            records at any time. If you wish to leave permanently, you may request
            account deletion in System Settings. After deletion, your chat records,
            personal information, and journey timeline will be permanently removed.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            6. Disclaimer
          </h2>
          <p className="mt-2">
            Please do not disclose highly sensitive information such as ID
            numbers, bank card numbers, or passwords in conversations. 心灯 is an
            AI conversation and thought-organizing tool. It does not provide
            financial-grade asset custody services, medical advice, psychological
            treatment, legal advice, or investment advice.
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