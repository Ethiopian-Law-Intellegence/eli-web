import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PublicPageShell } from "@/components/PublicPageShell";
import { TELEGRAM_BOT_HANDLE, TELEGRAM_BOT_URL } from "@/lib/api/config";

export const metadata: Metadata = {
  title: "About | Seber AI",
  description:
    "Seber AI makes official Ethiopian laws, directives, and Supreme Court Cassation decisions searchable and verifiable in Amharic and English.",
};

export default function AboutPage() {
  return (
    <PublicPageShell activePath="/about">
      <article className="max-w-[700px] space-y-14">
        <section>
          <h1 className="text-[32px] sm:text-[40px] font-semibold tracking-tight text-[#111827] leading-[1.18]">
            Making Ethiopian law clear, searchable, and verifiable.
          </h1>
          <p className="mt-6 text-[16.5px] leading-[1.75] text-[#374151]">
            Ethiopian law spans thousands of Federal Negarit Gazeta
            proclamations, Council of Ministers regulations, National Bank and
            ministry directives, and dozens of volumes of binding Federal
            Supreme Court Cassation decisions. Finding the rule that actually
            applies today, and confirming whether it has been amended or
            overruled, still takes hours of manual work.
          </p>
          <p className="mt-4 text-[16.5px] leading-[1.75] text-[#374151]">
            We built Seber AI to change that. Our goal is straightforward: give
            advocates, judges, businesses, students, and everyday citizens fast,
            reliable access to primary Ethiopian legal texts in both Amharic and
            English.
          </p>
        </section>

        <section className="border-t border-[#e5e7eb] pt-10 space-y-6">
          <h2 className="text-[20px] font-semibold text-[#111827] tracking-tight">
            How we approach legal research
          </h2>

          <div className="divide-y divide-[#e5e7eb] border-t border-b border-[#e5e7eb]">
            <div className="py-5 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6">
              <h3 className="text-[14.5px] font-semibold text-[#111827]">
                Primary sources only
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-[#4b5563]">
                Every answer is grounded in official Ethiopian statutes,
                directives, and published Cassation decisions. When a law is not
                in our library yet, Seber AI states that clearly instead of
                guessing.
              </p>
            </div>

            <div className="py-5 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6">
              <h3 className="text-[14.5px] font-semibold text-[#111827]">
                Direct PDF citations
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-[#4b5563]">
                Every citation links back to the exact article and page of the
                source document so practitioners can verify the verbatim wording
                before relying on it.
              </p>
            </div>

            <div className="py-5 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6">
              <h3 className="text-[14.5px] font-semibold text-[#111827]">
                Built for Ethiopia
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-[#4b5563]">
                Native Amharic and English search, Ethiopian and Gregorian
                proclamation year matching, legal hierarchy awareness, and
                Amharic statutory primacy under Proclamation No. 3/1995.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-[20px] font-semibold text-[#111827] tracking-tight">
            Where we are headed
          </h2>
          <p className="text-[15.5px] leading-[1.75] text-[#4b5563]">
            We are building Seber AI for the long term. Over the coming releases,
            our focus is on four areas:
          </p>
          <ol className="list-decimal pl-5 space-y-4 text-[15px] leading-[1.7] text-[#374151]">
            <li>
              <strong className="font-semibold text-[#111827]">
                Federal and Regional coverage:
              </strong>{" "}
              expanding from Federal laws to Regional State legislation (Addis
              Ababa, Oromia, Amhara, Tigray, Dire Dawa, and all regional states)
              alongside complete Cassation volumes.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Live legal status tracking:
              </strong>{" "}
              keeping amendments, repeals, new NBE directives, and 7-Judge
              Cassation rulings current as soon as they are published.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Tools for legal teams:
              </strong>{" "}
              bilingual drafting, contract review, and shared firm workspaces
              grounded in Ethiopian law.
            </li>
            <li>
              <strong className="font-semibold text-[#111827]">
                Access on web and Telegram:
              </strong>{" "}
              one synced account across seberai.com and {TELEGRAM_BOT_HANDLE} so legal
              research works reliably on both desktop and mobile networks.
            </li>
          </ol>
        </section>

        <section className="border-t border-[#e5e7eb] pt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-[16px] font-semibold text-[#111827]">
              Try Seber AI now
            </p>
            <p className="mt-1 text-[14px] text-[#6b7280]">
              Start researching Ethiopian law on the web or in Telegram.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="rounded-md bg-[#111827] text-white hover:bg-[#1f2937] px-4 py-2 text-[14px] font-medium transition-colors"
            >
              Open Seber AI
            </Link>
            <a
              href={TELEGRAM_BOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[#d1d5db] text-[#111827] hover:bg-[#f9fafb] px-4 py-2 text-[14px] font-medium transition-colors"
            >
              Open in Telegram
            </a>
          </div>
        </section>
      </article>
    </PublicPageShell>
  );
}
