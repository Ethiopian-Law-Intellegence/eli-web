"use client";

import React from "react";

interface CtaBannerProps {
  onOpenBetaModal: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ onOpenBetaModal }) => {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20">
      <div className="bg-foreground text-background rounded-3xl px-5 sm:px-10 md:px-16 py-12 sm:py-16 text-center shadow-lg">
        <h2 className="font-serif mx-auto max-w-2xl text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-background">
          Try Seber AI in your legal practice.
        </h2>
        <p className="text-background/70 mx-auto mt-4 max-w-xl text-pretty text-xs sm:text-sm leading-relaxed">
          Join our early preview cohort. Research 17 primary modern codes and proclamations with verified Negarit Gazetta citations.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-sm sm:max-w-none mx-auto">
          <button
            onClick={onOpenBetaModal}
            className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-semibold bg-brand text-brand-foreground hover:bg-brand/90 min-h-[44px] h-11 px-8 rounded-full shadow-sm transition-all text-center"
          >
            Request Early Access
          </button>
        </div>
        <p className="mt-4 text-[10px] sm:text-[11px] text-background/60">
          For advocates, law firms, and corporate legal departments in Addis Ababa.
        </p>
      </div>
    </section>
  );
};
