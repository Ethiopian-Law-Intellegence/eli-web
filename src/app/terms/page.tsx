import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PublicPageShell } from "@/components/PublicPageShell";
import { TELEGRAM_BOT_HANDLE } from "@/lib/api/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing use of Seber AI on the web and Telegram.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms of Service | Seber AI",
    description:
      "Terms and conditions governing use of Seber AI on the web and Telegram.",
    url: "/terms",
  },
};

export default function TermsOfServicePage() {
  return (
    <PublicPageShell activePath="/terms">
      <article className="max-w-[700px] space-y-9 text-[15px] leading-[1.75] text-[#374151]">
        <header className="border-b border-[#e5e7eb] pb-7">
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-[#111827]">
            Terms of Service
          </h1>
          <p className="mt-2 text-[13.5px] text-[#6b7280]">
            Last updated: December 8, 2026
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            1. Agreement to Terms
          </h2>
          <p>
            By using Seber AI at{" "}
            <strong className="font-medium text-[#111827]">seberai.com</strong> or
            through{" "}
            <strong className="font-medium text-[#111827]">{TELEGRAM_BOT_HANDLE}</strong>{" "}
            on Telegram, you agree to these Terms of Service and our{" "}
            <Link
              href="/privacy"
              className="text-[#0f766e] hover:text-[#0d9488] underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            2. Legal Research Tool Only
          </h2>
          <p>
            Seber AI is a legal research tool designed to help users search and
            read official Ethiopian statutes, regulations, directives, and
            Supreme Court Cassation decisions. Seber AI is not a law firm, does
            not provide formal legal advice, and does not create an
            advocate-client relationship.
          </p>
          <p>
            Automated summaries can occasionally omit context or contain errors.
            You are responsible for verifying every citation, amendment, repeal,
            and court ruling against official Negarit Gazeta texts and
            consulting a licensed Ethiopian advocate before acting on any legal
            matter.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            3. Accounts and Verification
          </h2>
          <p>
            Use beyond guest trial limits requires signing in with a valid
            Telegram account and providing a verified phone number. You are
            responsible for safeguarding access to your Telegram account and all
            activity conducted under your Seber AI session.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            4. Acceptable Use
          </h2>
          <p>When using Seber AI, you agree not to:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Scrape, crawl, or harvest the legal database in bulk or circumvent
              rate limits.
            </li>
            <li>
              Attempt to bypass authentication, access other users&apos; private
              sessions, or disrupt service availability.
            </li>
            <li>Use the platform for unlawful or fraudulent purposes.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            5. Shared Research Links
          </h2>
          <p>
            If you publish a share link for a research thread, you confirm that
            the shared text does not contain confidential client details you are
            obligated to keep private. You can revoke any share link at any time
            from Settings.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            6. Intellectual Property
          </h2>
          <p>
            Official Ethiopian laws, proclamations, regulations, directives, and
            published Cassation decisions are public legal texts. The Seber AI
            software, design, indexing, and brand remain the property of Seber
            AI.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            7. Limitation of Liability
          </h2>
          <p>
            Seber AI is provided on an &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; basis. To the fullest extent permitted by law,
            Seber AI is not liable for indirect, incidental, or consequential
            damages arising from reliance on research outputs or temporary
            downtime.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#111827]">
            8. Governing Law and Contact
          </h2>
          <p>
            These Terms are governed by the laws of the Federal Democratic
            Republic of Ethiopia. Questions may be directed to{" "}
            <a
              href="mailto:contact@seberai.com"
              className="text-[#0f766e] hover:text-[#0d9488] underline underline-offset-4"
            >
              contact@seberai.com
            </a>{" "}
            or via our{" "}
            <Link
              href="/contact"
              className="text-[#0f766e] hover:text-[#0d9488] underline underline-offset-4"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
