"use client";

import React from "react";

interface HeroSectionProps {
  onOpenBetaModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenBetaModal }) => {
  return (
    <section className="bg-grid relative overflow-hidden border-b">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:gap-14 px-4 sm:px-6 py-12 sm:py-16 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col items-start text-left">
          <span className="text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium bg-background shadow-xs">
            <span className="bg-brand size-1.5 rounded-full" />
            Legal AI for Ethiopia · Early Access
          </span>

          <h1 className="font-serif mt-4 sm:mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl leading-[1.15] sm:leading-[1.1] tracking-tight text-foreground">
            The legal intelligence platform for Ethiopia.
          </h1>

          <p className="text-muted-foreground mt-4 sm:mt-5 max-w-xl text-pretty text-sm sm:text-base md:text-lg leading-relaxed">
            Find the exact law in seconds. Search the 2021 Commercial Code, Civil Code, and modern proclamations with verified Negarit Gazetta citations you can trust.
          </p>

          <ul className="space-y-3 mt-6 sm:mt-7 max-w-xl w-full">
            <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                <strong className="text-foreground font-semibold">17 primary enactments indexed:</strong> 1,782+ structured articles ready to search
              </span>
            </li>
            <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                <strong className="text-foreground font-semibold">Bilingual by default:</strong> Amharic controlling text alongside official English
              </span>
            </li>
            <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm">
              <span className="bg-brand mt-1.5 size-1.5 shrink-0 rounded-full" />
              <span className="text-foreground/80 leading-relaxed">
                <strong className="text-foreground font-semibold">Zero made-up citations:</strong> every answer links directly to the official Negarit Gazetta
              </span>
            </li>
          </ul>

          {/* Fully Responsive Buttons Container */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onOpenBetaModal}
              className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-semibold bg-brand text-brand-foreground hover:bg-brand/90 min-h-[44px] h-11 px-7 rounded-full shadow-sm transition-all text-center"
            >
              Request Early Access
            </button>
            <a
              href="#statutes"
              className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-medium border border-border bg-background hover:bg-muted text-foreground min-h-[44px] h-11 px-6 rounded-full transition-all text-center"
            >
              View Covered Laws
            </a>
          </div>

          <div className="mt-4 sm:mt-5 flex items-center gap-2">
            <p className="text-muted-foreground text-xs leading-normal">
              Early preview for advocates, corporate counsel, and legal consultants
            </p>
          </div>
        </div>

        {/* Hero Interactive Showcase Card */}
        <div className="relative w-full max-w-xl mx-auto lg:max-w-none">
          <div className="bg-brand-gradient rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-sm border border-brand/20">
            <div className="bg-background rounded-xl sm:rounded-2xl border shadow-sm overflow-hidden">
              {/* Question Header */}
              <div className="border-b px-4 py-3 sm:px-5 sm:py-4 bg-muted/20">
                <p className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
                  Live Statutory Query
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-foreground leading-snug">
                  Can a PLC shareholder transfer shares to a non-shareholder without majority approval?
                </p>
              </div>

              {/* Engine Answer */}
              <div className="px-4 py-3.5 sm:px-5 sm:py-4">
                <p className="text-xs leading-relaxed text-foreground/90">
                  <span className="font-semibold text-foreground">Under Article 523</span> of the 2021 Commercial Code (Proc. No. 1243/2021), transferring shares to an outsider requires approval from shareholders holding at least 75% of the capital.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-foreground/80">
                  If approval is refused, the company or remaining partners must purchase the shares at fair value under Article 524.
                </p>

                {/* Pinpoint Citations */}
                <div className="mt-3.5 pt-3 border-t space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Verified Negarit Gazetta Citations
                  </p>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 p-2.5 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground">
                        Commercial Code (Proc. No. 1243/2021)
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground">
                        Article 523: Share Transfers to Outsiders
                      </p>
                    </div>
                    <span className="self-start sm:self-center shrink-0 text-[10px] font-medium bg-brand/10 text-brand px-2 py-0.5 rounded-full">
                      Controlling Law
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 p-2.5 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground">
                        Commercial Code (Proc. No. 1243/2021)
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground">
                        Article 524: Share Valuation & Purchase
                      </p>
                    </div>
                    <span className="self-start sm:self-center shrink-0 text-[10px] font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                      Remedy
                    </span>
                  </div>
                </div>

                {/* Bilingual Notice */}
                <div className="mt-3 flex items-center justify-between text-[10px] sm:text-[11px] text-muted-foreground pt-1.5">
                  <span>Amharic & English verified</span>
                  <span className="text-brand font-medium">100% cited</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
