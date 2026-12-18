"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import type { VerifiedCitation } from "@/lib/eli-api";
import { keyciteBadgeClass } from "./EvidenceSplitPanel";

export interface GroupedCitation {
  key: string;
  primary: VerifiedCitation;
  quotes: string[];
}

export function formatCitationSubtitle(
  cit: VerifiedCitation,
  short = false
): string {
  if (cit.cassation_file_number) {
    return short
      ? `ሰ/መ/ቁ ${cit.cassation_file_number}`
      : `Cassation File No. ${cit.cassation_file_number}`;
  }
  if (cit.article_number) {
    if (cit.article_number.trim().toUpperCase() === "PREAMBLE") {
      return "Preamble";
    }
    return short ? `Art. ${cit.article_number}` : `Article ${cit.article_number}`;
  }
  if (cit.canonical_passage_key?.toUpperCase().includes(":PREAMBLE")) {
    return "Preamble";
  }
  return "General Provision";
}

interface VerifiedCitationsListProps {
  groupedCitations: GroupedCitation[];
  onSelectCitation: (cit: VerifiedCitation) => void;
  isLight: boolean;
}

export function VerifiedCitationsList({
  groupedCitations,
  onSelectCitation,
  isLight,
}: VerifiedCitationsListProps) {
  if (groupedCitations.length === 0) return null;

  return (
    <div className="ml-0 sm:ml-9 pt-4 space-y-2.5">
      <div className="flex items-center gap-2">
        <BookOpen className="size-4 text-[#0d9488]" />
        <h4
          className={`text-[13px] font-semibold uppercase tracking-wider ${
            isLight ? "text-[#475569]" : "text-[#9ca3af]"
          }`}
        >
          Verified Legal Citations ({groupedCitations.length})
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {groupedCitations.map(({ key, primary: cit, quotes }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectCitation(cit)}
            className={`w-full min-w-0 overflow-hidden text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
              isLight
                ? "border-[#e2e8f0] bg-[#f8f9fa] hover:border-[#0d9488] hover:bg-white"
                : "border-[#232528] bg-[#16181a] hover:border-[#2dd4bf]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="inline-flex items-center justify-center size-5 rounded-md bg-[#0d9488] text-white text-[11px] font-bold shrink-0">
                  {cit.citation_index}
                </span>
                <span
                  className={`text-[13.5px] font-semibold truncate ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  {cit.doc_title_en || cit.doc_title_am || cit.doc_code}
                </span>
              </div>
              <span
                className={`shrink-0 text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
                  cit.keycite_signal,
                  isLight
                )}`}
              >
                {cit.legal_status}
              </span>
            </div>

            <div
              className={`mt-1.5 text-[12px] font-mono flex items-center gap-x-2 min-w-0 max-w-full ${
                isLight ? "text-[#64748b]" : "text-[#8b949e]"
              }`}
            >
              <span className="shrink-0">{formatCitationSubtitle(cit, true)}</span>
              {cit.source_pdf_filename && (
                <span className="truncate min-w-0" title={cit.source_pdf_filename}>
                  {cit.source_pdf_filename}
                </span>
              )}
              {cit.pdf_page_start != null && (
                <span className="shrink-0">
                  · p. {cit.pdf_page_start}
                  {cit.pdf_page_end && cit.pdf_page_end !== cit.pdf_page_start
                    ? `-${cit.pdf_page_end}`
                    : ""}
                </span>
              )}
            </div>

            {quotes.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {quotes.map((q, qIdx) => (
                  <p
                    key={qIdx}
                    className={`text-[12.5px] line-clamp-2 italic ${
                      isLight ? "text-[#475569]" : "text-[#9ca3af]"
                    }`}
                  >
                    &ldquo;{q}&rdquo;
                  </p>
                ))}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
