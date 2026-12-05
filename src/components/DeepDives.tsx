"use client";

import React from "react";

export const DeepDives: React.FC = () => {
  return (
    <section className="mx-auto max-w-6xl space-y-12 sm:space-y-16 md:space-y-20 px-4 sm:px-6 py-12 sm:py-16 md:py-24 border-b">
      {/* Deep Dive 1: Statutory Search */}
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div>
          <p className="text-brand text-xs font-semibold uppercase tracking-wider">
            Primary Law Search
          </p>
          <h3 className="font-serif mt-2 text-2xl tracking-tight sm:text-3xl text-foreground">
            Answers grounded in Ethiopian law, every one cited
          </h3>
          <p className="text-muted-foreground mt-3 sm:mt-4 text-pretty leading-relaxed text-sm">
            Ask a legal question in plain language. Seber AI scans the relevant proclamations and delivers direct, structured answers with the exact article numbers and statutory text relied upon.
          </p>
          <ul className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
            <li className="flex items-start gap-3 text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                Covers commercial law, contracts, labor, arbitration, and tax administration
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                Pinpoints the exact article instead of leaving you to read through hundred-page PDFs
              </span>
            </li>
          </ul>
        </div>

        {/* Card Mockup 1 */}
        <div className="bg-brand-gradient rounded-3xl p-4 sm:p-6 md:p-8 border border-brand/20 shadow-sm">
          <div className="bg-background rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3 sm:space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <span className="text-xs font-semibold text-foreground">
                Query: Extra-contractual damage limitation period
              </span>
              <span className="text-[10px] text-brand bg-brand/10 font-medium px-2 py-0.5 rounded-full shrink-0">
                Civil Code
              </span>
            </div>
            <p className="text-xs text-foreground/90 leading-relaxed">
              Under Article 2143 of the Civil Code of Ethiopia (Proc. No. 165/1960), actions for damages resulting from an offense must be brought within two years from when the injured party knew of the damage and who caused it. In all cases, the action is barred after ten years from the date the damage occurred.
            </p>
            <div className="rounded-lg border bg-muted/30 p-2.5 text-[11px] text-muted-foreground break-words">
              <span className="font-semibold text-foreground">Citation:</span> Civil Code (Proc. No. 165/1960) · Article 2143 (Period of Limitation).
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive 2: Bilingual Parity */}
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="md:order-2">
          <p className="text-brand text-xs font-semibold uppercase tracking-wider">
            Bilingual Parity
          </p>
          <h3 className="font-serif mt-2 text-2xl tracking-tight sm:text-3xl text-foreground">
            Side-by-side Amharic and English text
          </h3>
          <p className="text-muted-foreground mt-3 sm:mt-4 text-pretty leading-relaxed text-sm">
            In Ethiopian courts, the Amharic text controls in case of conflict. Seber AI displays both languages side-by-side so you can verify the authoritative Amharic wording while reviewing the official English translation.
          </p>
          <ul className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
            <li className="flex items-start gap-3 text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                Full Amharic Ge&apos;ez script with verified article and numeral mappings
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                Eliminates the danger of relying on flawed or unofficial English translations
              </span>
            </li>
          </ul>
        </div>

        {/* Card Mockup 2: Bilingual View */}
        <div className="md:order-1 bg-brand-gradient rounded-3xl p-4 sm:p-6 md:p-8 border border-brand/20 shadow-sm">
          <div className="bg-background rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
              <span className="text-xs font-bold text-foreground">
                Arbitration Proclamation No. 1237/2021 · Art. 6
              </span>
              <span className="text-[10px] text-brand bg-brand/10 font-medium px-2 py-0.5 rounded-full shrink-0">
                Form of Agreement
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] leading-relaxed pt-1">
              <div className="border-b sm:border-b-0 sm:border-r pb-2.5 sm:pb-0 sm:pr-3">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">🇪🇹 Controlling Amharic</p>
                <p className="mt-1 text-foreground font-serif text-xs">
                  የግልግል ስምምነት በጽሑፍ ካልተደረገ በስተቀር ሕጋዊ ውጤት አይኖረውም፡፡
                </p>
              </div>
              <div className="sm:pl-1">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase">🇬🇧 Official Negarit English</p>
                <p className="mt-1 text-foreground">
                  An arbitration agreement shall not have legal effect unless it is made in writing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
