"use client";

import React, { useState } from "react";
import { FileText, ExternalLink } from "lucide-react";
import { LegalScenario } from "../types";

interface StatutoryExcerptCardProps {
  scenario: LegalScenario;
  onOpenPdf: (url: string, page: number, title: string) => void;
  isPdfViewerOpen: boolean;
}

export function StatutoryExcerptCard({
  scenario,
  onOpenPdf,
  isPdfViewerOpen,
}: StatutoryExcerptCardProps) {
  const [activeLang, setActiveLang] = useState<"am" | "en">("am");

  return (
    <div className="rounded-2xl border border-[#232731] bg-[#14161c] p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#21252f] pb-3.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center rounded-md border border-[#2563eb]/40 bg-[#1e3a8a]/20 px-2.5 py-0.5 text-xs font-semibold text-[#93c5fd]">
            {scenario.practiceArea}
          </span>
          <span className="inline-flex items-center rounded-md border border-[#2b313d] bg-[#1a1d24] px-2.5 py-0.5 text-xs font-mono text-[#cbd5e1]">
            {scenario.article}
          </span>
          <span className="text-xs text-[#8b949e] font-medium truncate max-w-xs">
            {scenario.proclamation}
          </span>
        </div>

        {/* Tab switch between Amharic and English */}
        <div className="inline-flex rounded-lg border border-[#2b313d] p-0.5 bg-[#12141a]">
          <button
            onClick={() => setActiveLang("am")}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-all ${
              activeLang === "am"
                ? "bg-[#232732] text-white shadow-xs"
                : "text-[#8b949e] hover:text-white"
            }`}
          >
            አማርኛ (Primary Text)
          </button>
          <button
            onClick={() => setActiveLang("en")}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-all ${
              activeLang === "en"
                ? "bg-[#232732] text-white shadow-xs"
                : "text-[#8b949e] hover:text-white"
            }`}
          >
            English Translation
          </button>
        </div>
      </div>

      {/* Heading */}
      <div className="pt-4">
        <h4 className="text-base font-bold text-white font-serif">
          {activeLang === "am" ? scenario.headingAm : scenario.headingEn}
        </h4>
        <p className="mt-1 text-xs text-[#8b949e]">
          {activeLang === "am"
            ? "በኢፌዲሪ ሕገ-መንግሥት አንቀጽ 106 መሠረት የአማርኛው ቅጅ የመጨረሻው የሕግ የበላይነት አለው።"
            : "Official English translation as published in the Federal Negarit Gazette."}
        </p>
      </div>

      {/* Verbatim Statutory Excerpt */}
      <div className="mt-4 rounded-xl border border-[#21252f] bg-[#0e1014] p-4">
        <p
          className={`text-sm text-[#d1d5db] whitespace-pre-line leading-relaxed ${
            activeLang === "am" ? "font-serif" : "font-sans"
          }`}
        >
          {activeLang === "am" ? scenario.amharicExcerpt : scenario.englishExcerpt}
        </p>
      </div>

      {/* Card Footer: Open PDF Trigger (Only opens if user explicitly clicks it!) */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#21252f] pt-3.5">
        <div className="flex items-center gap-2 text-xs text-[#8b949e]">
          <FileText className="size-4 text-[#6e7681]" />
          <span>Official Negarit Gazette {scenario.pdfPageLabel}</span>
        </div>

        <button
          onClick={() =>
            onOpenPdf(
              scenario.pdfUrl,
              scenario.pdfPage,
              `${scenario.proclamation} · ${scenario.article}`
            )
          }
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#2b313d] bg-[#1a1e27] hover:bg-[#232834] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors"
        >
          <FileText className="size-3.5 text-[#60a5fa]" />
          <span>
            {isPdfViewerOpen ? "Focus Document Viewer" : `View in Gazette PDF (${scenario.pdfPageLabel})`}
          </span>
          <ExternalLink className="size-3 text-[#6e7681]" />
        </button>
      </div>
    </div>
  );
}
