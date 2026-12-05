"use client";

import React, { useEffect, useState } from "react";
import { BookText, FileSearch, Sparkles, X } from "lucide-react";
import { getPassagePdfUrl, type PassageDetail } from "@/lib/eli-api";
import { PdfViewer } from "@/features/pdf-viewer/components/PdfViewer";
import { PassageReaderSkeleton } from "./LibrarySkeletons";
import {
  buildPassageResearchPrompt,
  categoryLabel,
} from "../lib/libraryFormatters";

interface PassageReaderDrawerProps {
  passage: PassageDetail | null;
  loading: boolean;
  onClose: () => void;
  onAskEli: (prompt: string, docCodes?: string[]) => void;
  isLight: boolean;
}

export function PassageReaderDrawer({
  passage,
  loading,
  onClose,
  onAskEli,
  isLight,
}: PassageReaderDrawerProps) {
  const [showPdf, setShowPdf] = useState(false);

  // Reset to Legal Text view whenever a new passage is opened
  useEffect(() => {
    setShowPdf(false);
  }, [passage?.passage_id]);

  // Escape key closes drawer
  useEffect(() => {
    if (!loading && !passage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loading, passage, onClose]);

  if (!loading && !passage) return null;

  const headerSubtitle = passage
    ? passage.cassation_file_number
      ? `Federal Supreme Court Cassation · File No. ${passage.cassation_file_number}`
      : passage.article_number
      ? `Article ${passage.article_number}`
      : categoryLabel(passage.hierarchy_level)
    : "Loading authority...";

  const headerTitle = passage
    ? passage.doc_title_en || passage.doc_title_am || passage.doc_code
    : "";

  const viewToggleClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
      active
        ? "bg-[#0d9488] text-white"
        : isLight
        ? "text-[#475569] hover:bg-white"
        : "text-[#9ca3af] hover:bg-[#1f2228]"
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle || "Legal authority reader"}
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl h-full flex flex-col shadow-2xl border-l ${
          isLight
            ? "bg-white border-[#e2e8f0] text-[#111827]"
            : "bg-[#121417] border-[#23262b] text-[#e6edf3]"
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-start justify-between gap-3 shrink-0 ${
            isLight ? "border-[#e2e8f0]" : "border-[#23262b]"
          }`}
        >
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#0d9488]">
              {headerSubtitle}
            </p>
            <h2 className="text-[16px] font-semibold leading-snug mt-0.5 truncate">
              {headerTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className={`p-1.5 rounded-lg cursor-pointer ${
              isLight
                ? "text-[#64748b] hover:bg-[#f1f5f9]"
                : "text-[#8b949e] hover:bg-[#1e2126]"
            }`}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Action Bar */}
        {passage && (
          <div
            className={`px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${
              isLight
                ? "bg-[#f8fafc] border-[#e2e8f0]"
                : "bg-[#16181c] border-[#23262b]"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPdf(false)}
                className={viewToggleClass(!showPdf)}
              >
                <BookText className="size-3.5" />
                <span>Legal Text</span>
              </button>
              {passage.source_pdf_relpath && (
                <button
                  type="button"
                  onClick={() => setShowPdf(true)}
                  className={viewToggleClass(showPdf)}
                >
                  <FileSearch className="size-3.5" />
                  <span>Official PDF</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const prompt = buildPassageResearchPrompt(passage);
                const docCode = passage.doc_code;
                onClose();
                onAskEli(prompt, docCode ? [docCode] : undefined);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-[#0d9488] hover:bg-[#0d9488]/10 cursor-pointer"
            >
              <Sparkles className="size-3.5" />
              <span>Ask Seber AI about this</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {loading ? (
            <PassageReaderSkeleton isLight={isLight} />
          ) : passage && showPdf && passage.source_pdf_relpath ? (
            <div className="h-full min-h-[500px] flex flex-col bg-[#101216]">
              <PdfViewer
                url={getPassagePdfUrl(passage.passage_id, 0)}
                initialPage={1}
                highlightTexts={[
                  passage.legal_holding_am,
                  passage.heading_en,
                  passage.heading_am,
                  passage.text_en?.slice(0, 160),
                  passage.text_am?.slice(0, 160),
                ]}
              />
            </div>
          ) : passage ? (
            <div className="p-5 space-y-4">
              {(passage.petitioner ||
                passage.respondent ||
                passage.decision_date_ethiopian) && (
                <div
                  className={`rounded-xl border p-3.5 text-[13px] space-y-1 ${
                    isLight
                      ? "bg-[#f8fafc] border-[#e2e8f0]"
                      : "bg-[#16181c] border-[#23262b]"
                  }`}
                >
                  {passage.petitioner && (
                    <p>
                      <span className="font-medium text-[#64748b]">
                        Petitioner:{" "}
                      </span>
                      {passage.petitioner}
                    </p>
                  )}
                  {passage.respondent && (
                    <p>
                      <span className="font-medium text-[#64748b]">
                        Respondent:{" "}
                      </span>
                      {passage.respondent}
                    </p>
                  )}
                  {passage.decision_date_ethiopian && (
                    <p>
                      <span className="font-medium text-[#64748b]">
                        Decision Date:{" "}
                      </span>
                      {passage.decision_date_ethiopian}
                    </p>
                  )}
                </div>
              )}

              {passage.legal_holding_am && (
                <div
                  className={`rounded-xl border p-4 ${
                    isLight
                      ? "bg-teal-50/50 border-teal-200/70"
                      : "bg-teal-950/20 border-teal-900/50"
                  }`}
                >
                  <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#0d9488] mb-1.5">
                    Binding Legal Holding
                  </p>
                  <p className="text-[14px] leading-relaxed whitespace-pre-line">
                    {passage.legal_holding_am}
                  </p>
                </div>
              )}

              {passage.text_en && (
                <div>
                  <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748b] mb-1.5">
                    English Text
                  </p>
                  <p className="text-[14px] leading-relaxed whitespace-pre-line">
                    {passage.text_en}
                  </p>
                </div>
              )}

              {passage.text_am && (
                <div>
                  <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748b] mb-1.5">
                    Amharic Text (አማርኛ)
                  </p>
                  <p className="text-[14px] leading-relaxed whitespace-pre-line">
                    {passage.text_am}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
