"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  FileText,
  Sparkles,
  X,
} from "lucide-react";
import {
  getDocumentPdfUrl,
  getPassagePdfUrl,
  type CorpusDocumentItem,
  type PassageDetail,
} from "@/lib/eli-api";
import { PdfViewer } from "@/features/pdf-viewer/components/PdfViewer";
import { PassageReaderSkeleton } from "./LibrarySkeletons";
import {
  buildDocResearchPrompt,
  buildPassageResearchPrompt,
  categoryLabel,
  formatLegalStatus,
  formatOfficialNumber,
  keyciteBadgeClass,
} from "../lib/libraryFormatters";

interface LibrarySplitViewerProps {
  activeDocument: CorpusDocumentItem | null;
  activePassage: PassageDetail | null;
  loadingPassage: boolean;
  onClose: () => void;
  onAskEli: (prompt: string, docCodes?: string[]) => void;
  isLight: boolean;
}

export function LibrarySplitViewer({
  activeDocument,
  activePassage,
  loadingPassage,
  onClose,
  onAskEli,
  isLight,
}: LibrarySplitViewerProps) {
  const [activeTab, setActiveTab] = useState<"pdf" | "text">("pdf");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (activePassage) {
      setActiveTab(activePassage.source_pdf_relpath ? "pdf" : "text");
    } else if (activeDocument) {
      setActiveTab("pdf");
    }
  }, [activePassage?.passage_id, activeDocument?.id]);

  // Escape closes the right split pane
  useEffect(() => {
    if (!activeDocument && !activePassage && !loadingPassage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDocument, activePassage, loadingPassage, onClose]);

  if (!activeDocument && !activePassage && !loadingPassage) return null;

  const title = activePassage
    ? activePassage.doc_title_en ||
      activePassage.doc_title_am ||
      activePassage.doc_code
    : activeDocument
    ? activeDocument.title_en ||
      activeDocument.title_am ||
      activeDocument.doc_code
    : "Loading authority...";

  const subtitle = loadingPassage
    ? "Loading official document..."
    : activePassage
    ? [
        activePassage.cassation_file_number
          ? `Cassation File No. ${activePassage.cassation_file_number}`
          : activePassage.article_number
          ? `Article ${activePassage.article_number}`
          : categoryLabel(activePassage.hierarchy_level),
        activePassage.pdf_page_start != null
          ? `Pages ${activePassage.pdf_page_start}${
              activePassage.pdf_page_end &&
              activePassage.pdf_page_end !== activePassage.pdf_page_start
                ? `–${activePassage.pdf_page_end}`
                : ""
            }`
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : activeDocument
    ? [
        categoryLabel(activeDocument.hierarchy_level),
        formatOfficialNumber(activeDocument.official_number),
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const legalStatus = activePassage?.legal_status ?? activeDocument?.legal_status;
  const keyciteSignal =
    activePassage?.keycite_signal ?? activeDocument?.keycite_signal ?? "GREEN";

  const pdfUrl = activePassage?.source_pdf_relpath
    ? getPassagePdfUrl(activePassage.passage_id, 0)
    : activeDocument
    ? getDocumentPdfUrl(activeDocument.id)
    : null;

  const handleCopyText = async () => {
    if (!activePassage) return;
    const copyBlock = [
      activePassage.legal_holding_am
        ? `Binding Holding:\n${activePassage.legal_holding_am}`
        : "",
      activePassage.text_am ? `Amharic:\n${activePassage.text_am}` : "",
      activePassage.text_en ? `English:\n${activePassage.text_en}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
    if (!copyBlock) return;
    try {
      await navigator.clipboard.writeText(copyBlock);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const tabButtonClass = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
      isActive
        ? isLight
          ? "bg-white text-[#111827] shadow-xs border border-[#e2e8f0]"
          : "bg-[#22262c] text-white border border-[#30363d]"
        : isLight
        ? "text-[#64748b] hover:text-[#111827]"
        : "text-[#8b949e] hover:text-white"
    }`;

  return (
    <aside
      aria-label={title}
      className={`w-full lg:w-1/2 flex flex-col h-full border-l overflow-hidden shrink-0 ${
        isLight
          ? "bg-[#f8f9fa] border-[#eaecf0] text-[#111827]"
          : "bg-[#131518] border-[#232528] text-[#e6edf3]"
      }`}
    >
      {/* Top Header */}
      <div
        className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 sm:py-3 border-b shrink-0 ${
          isLight ? "bg-white border-[#eaecf0]" : "bg-[#16181a] border-[#232528]"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to library"
            className={`lg:hidden inline-flex items-center justify-center size-8 -ml-1 rounded-lg shrink-0 cursor-pointer transition-colors ${
              isLight
                ? "text-[#374151] hover:bg-[#f1f5f9]"
                : "text-[#cbd5e1] hover:bg-[#232528]"
            }`}
          >
            <ArrowLeft className="size-4.5" />
          </button>

          <div className="min-w-0 flex-1">
            <h3 className="text-[13.5px] sm:text-[14px] font-semibold truncate">
              {title}
            </h3>
            <p
              className={`text-[11.5px] sm:text-[12px] font-mono mt-0.5 truncate ${
                isLight ? "text-[#64748b]" : "text-[#8b949e]"
              }`}
            >
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(activePassage || activeDocument) && (
            <button
              type="button"
              onClick={() => {
                if (activePassage) {
                  onAskEli(
                    buildPassageResearchPrompt(activePassage),
                    activePassage.doc_code
                      ? [activePassage.doc_code]
                      : undefined
                  );
                } else if (activeDocument) {
                  onAskEli(buildDocResearchPrompt(activeDocument), [
                    activeDocument.doc_code,
                  ]);
                }
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#0d9488] hover:bg-[#0d9488]/10 cursor-pointer transition-colors"
            >
              <Sparkles className="size-3.5" />
              <span>Ask ELI</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PDF panel"
            className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer ${
              isLight
                ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                : "text-[#8b949e] hover:bg-[#232528] hover:text-white"
            }`}
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Dual-Tab Bar */}
      <div
        className={`flex items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b shrink-0 ${
          isLight
            ? "bg-[#f8f9fa] border-[#eaecf0]"
            : "bg-[#14171a] border-[#232528]"
        }`}
      >
        <div className="flex items-center gap-1">
          {pdfUrl && (
            <button
              type="button"
              onClick={() => setActiveTab("pdf")}
              className={tabButtonClass(activeTab === "pdf")}
            >
              <FileText className="size-3.5 text-[#0d9488]" />
              <span>Official PDF</span>
            </button>
          )}
          {activePassage && (
            <button
              type="button"
              onClick={() => setActiveTab("text")}
              className={tabButtonClass(activeTab === "text")}
            >
              <BookOpen className="size-3.5 text-[#0d9488]" />
              <span>Clean Text (Copy)</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {legalStatus && (
            <span
              className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
                keyciteSignal
              )}`}
            >
              {formatLegalStatus(legalStatus)}
            </span>
          )}
          {activePassage && activeTab === "text" && (
            <button
              type="button"
              onClick={handleCopyText}
              className={`inline-flex items-center gap-1 text-[12px] font-medium px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                isLight
                  ? "text-[#475569] hover:bg-[#e2e8f0]/60 hover:text-[#111827]"
                  : "text-[#9ca3af] hover:bg-[#23262b] hover:text-white"
              }`}
            >
              {copied ? (
                <Check className="size-3.5 text-[#10b981]" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Body — passes isLight to PdfViewer just like Research */}
      {loadingPassage ? (
        <div className="flex-1 overflow-y-auto">
          <PassageReaderSkeleton isLight={isLight} />
        </div>
      ) : activeTab === "pdf" && pdfUrl ? (
        <div className="flex-1 w-full min-h-0 flex flex-col">
          <PdfViewer
            key={pdfUrl}
            url={pdfUrl}
            initialPage={1}
            highlightTexts={
              activePassage
                ? [
                    activePassage.legal_holding_am,
                    activePassage.heading_en,
                    activePassage.heading_am,
                    activePassage.text_en,
                    activePassage.text_am,
                  ]
                : undefined
            }
            isLight={isLight}
          />
        </div>
      ) : activePassage ? (
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-[14px] leading-relaxed">
          {(activePassage.petitioner ||
            activePassage.respondent ||
            activePassage.decision_date_ethiopian) && (
            <div
              className={`rounded-xl border p-3.5 text-[13px] space-y-1 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181c] border-[#23262b]"
              }`}
            >
              {activePassage.petitioner && (
                <p>
                  <span className="font-medium text-[#64748b]">
                    Petitioner:{" "}
                  </span>
                  {activePassage.petitioner}
                </p>
              )}
              {activePassage.respondent && (
                <p>
                  <span className="font-medium text-[#64748b]">
                    Respondent:{" "}
                  </span>
                  {activePassage.respondent}
                </p>
              )}
              {activePassage.decision_date_ethiopian && (
                <p>
                  <span className="font-medium text-[#64748b]">
                    Decision Date:{" "}
                  </span>
                  {activePassage.decision_date_ethiopian}
                </p>
              )}
            </div>
          )}

          {activePassage.legal_holding_am && (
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
              <p className="whitespace-pre-line">
                {activePassage.legal_holding_am}
              </p>
            </div>
          )}

          {activePassage.text_en && (
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748b] mb-1.5">
                English Text
              </p>
              <p className="whitespace-pre-line">{activePassage.text_en}</p>
            </div>
          )}

          {activePassage.text_am && (
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#64748b] mb-1.5">
                Amharic Text (አማርኛ)
              </p>
              <p className="whitespace-pre-line">{activePassage.text_am}</p>
            </div>
          )}
        </div>
      ) : null}
    </aside>
  );
}
