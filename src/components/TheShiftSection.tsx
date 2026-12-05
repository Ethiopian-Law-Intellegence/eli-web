"use client";

import React from "react";

export const TheShiftSection: React.FC = () => {
  return (
    <section id="the-shift" className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-brand text-xs font-semibold uppercase tracking-wider">
          The Shift
        </p>
        <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
          From hours of manual searching to the answer in seconds
        </h2>
        <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
          Research Ethiopian law without the guesswork, endless PDF scrolling, or doubts about what is in force.
        </p>
      </div>

      <div className="mt-8 sm:mt-12 grid gap-6 md:grid-cols-2">
        {/* Without Seber AI Card */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 md:p-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b">
            <span className="text-sm font-semibold text-muted-foreground">
              Without Seber AI
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-medium">
              Current Reality
            </span>
          </div>

          <ul className="mt-5 sm:mt-6 space-y-3 sm:space-y-4">
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="text-destructive font-bold text-base leading-none mt-0.5">✕</span>
              <span>
                Hunting through unindexed Telegram PDFs, Google Drives, and paper gazettes
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="text-destructive font-bold text-base leading-none mt-0.5">✕</span>
              <span>
                Wondering whether an older article was quietly amended or repealed by newer legislation
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="text-destructive font-bold text-base leading-none mt-0.5">✕</span>
              <span>
                Relying on informal English translations that contradict the controlling Amharic text
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="text-destructive font-bold text-base leading-none mt-0.5">✕</span>
              <span>
                Risk of generic AI hallucinating non-existent proclamation numbers before a judge
              </span>
            </li>
          </ul>
        </div>

        {/* With Seber AI Card */}
        <div className="bg-brand-gradient rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm border border-brand/20">
          <div className="flex items-center justify-between pb-4 border-b border-brand/20">
            <span className="text-sm font-semibold text-brand">
              With Seber AI
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-brand/10 text-brand font-medium">
              Statutory Intelligence
            </span>
          </div>

          <ul className="mt-5 sm:mt-6 space-y-3 sm:space-y-4">
            <li className="flex items-start gap-3 text-sm text-foreground/90 font-medium">
              <span className="text-brand font-bold text-base leading-none mt-0.5">✓</span>
              <span>
                Plain-language search across modern Ethiopian codes and proclamations in seconds
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-foreground/90 font-medium">
              <span className="text-brand font-bold text-base leading-none mt-0.5">✓</span>
              <span>
                Instant verification: know immediately whether a statutory provision is currently in force
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-foreground/90 font-medium">
              <span className="text-brand font-bold text-base leading-none mt-0.5">✓</span>
              <span>
                Side-by-side view of the controlling Amharic text alongside the official English translation
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm text-foreground/90 font-medium">
              <span className="text-brand font-bold text-base leading-none mt-0.5">✓</span>
              <span>
                100% verified citations you can paste directly into court submissions and legal opinions
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
