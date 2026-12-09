import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PublicPageShell } from "@/components/PublicPageShell";
import { TELEGRAM_BOT_HANDLE } from "@/lib/api/config";

export const metadata: Metadata = {
  title: "Privacy Policy | Seber AI",
  description:
    "How Seber AI collects, uses, and protects your account information and legal research history.",
};

export default function PrivacyPolicyPage() {
  return (
    <PublicPageShell activePath="/privacy">
      <article className="max-w-[700px] space-y-9 text-[15px] leading-[1.75] text-[#374151]">
        <header className="border-b border-[#e5e7eb] pb-7">
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-[#111827]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-[13.5px] text-[#6b7280]">
            Last updated: December 8, 2026
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            1. Overview
          </h2>
          <p>
            Seber AI provides an Ethiopian legal research service at{" "}
            <strong className="font-medium text-[#111827]">seberai.com</strong> and
            through our Telegram bot (
            <strong className="font-medium text-[#111827]">{TELEGRAM_BOT_HANDLE}</strong>
            ). This policy explains what information we collect, how we use it,
            and the choices you have. We process personal data in accordance
            with the Personal Data Protection Proclamation No. 1321/2024 of the
            Federal Democratic Republic of Ethiopia.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            2. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-2.5">
            <li>
              <strong className="font-semibold text-[#111827]">
                Account information:
              </strong>{" "}
              When you sign in with Telegram, we store your Telegram user ID,
              display name, username (if available), profile picture, and
              verified phone number to identify your account and sync your work
              across web and Telegram.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Research history and preferences:
              </strong>{" "}
              We store your legal queries, generated answers, attached statutes,
              and language or jurisdiction settings so you can return to past
              research threads.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Session cookies:
              </strong>{" "}
              Before sign-in, a temporary cookie isolates your guest sessions.
              After sign-in, an HttpOnly session cookie keeps you logged in
              securely.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Technical logs:
              </strong>{" "}
              We process basic request metadata (IP address, browser type, and
              timestamps) to prevent abuse, enforce rate limits, and keep the
              service reliable.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            3. How We Use Information
          </h2>
          <p>
            We use your information strictly to deliver and maintain Seber AI:
            providing cited legal research, syncing your sessions across web and
            Telegram, protecting accounts from unauthorized access, and
            improving search accuracy.
          </p>
          <p>
            We do not sell your personal information, phone number, or research
            history to third parties or advertisers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            4. Confidentiality and Shared Links
          </h2>
          <p>
            Your research conversations are private to your account by default.
            If you choose to create a public share link, only a read-only
            snapshot of the selected turns is visible to people who open that
            link. Your name, phone number, email, and Telegram handle are not
            shown on public share pages. You can revoke any shared link at any
            time in Settings.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            5. Cloud Processing
          </h2>
          <p>
            To generate answers, your legal questions and the matching Ethiopian
            statutory provisions are processed through enterprise cloud AI
            services. Your phone number and account identifiers are not sent to
            language model providers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            6. Retention and Your Rights
          </h2>
          <p>
            You can delete individual research threads directly in the app at
            any time. To request access to, correction of, or permanent deletion
            of your account data, email{" "}
            <a
              href="mailto:legal@seberai.com"
              className="text-[#111827] underline underline-offset-4"
            >
              legal@seberai.com
            </a>{" "}
            or visit our{" "}
            <Link
              href="/contact"
              className="text-[#111827] underline underline-offset-4"
            >
              Contact page
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            7. Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. When we do, we
            will update the date at the top of this page.
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
