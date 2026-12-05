"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, FileText, X } from "lucide-react";
import { SeberLoader } from "@/components/SeberLogo";
import {
  fetchPassageDetail,
  getPassagePdfUrl,
  type PassageDetail,
} from "@/lib/eli-api";
import { PdfViewer } from "@/features/pdf-viewer/components/PdfViewer";

export interface SelectedEvidence {
  passageId: string;
  citationIndex: number;
  title: string;
  subtitle: string;
  legalStatus: string;
  keyciteSignal: string;
  pdfRelpath: string | null;
  pdfFilename: string | null;
  pageStart: number | null;
  pageEnd: number | null;
  cassationFileNumber: string | null;
  quotedExcerpt: string;
  fullTextAm?: string | null;
  fullTextEn?: string | null;
}

export function keyciteBadgeClass(signal: string, isLight: boolean): string {
  if (signal === "RED") {
    return isLight
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-red-950/50 text-red-300 border-red-900";
  }
  if (signal === "YELLOW") {
    return isLight
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-amber-950/50 text-amber-300 border-amber-900";
  }
  return isLight
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-emerald-950/50 text-emerald-300 border-emerald-900";
}

function renderHighlightedText(
  fullText: string,
  excerpt: string,
  isLight: boolean
): React.ReactNode {
  const probe = excerpt.trim().replace(/\.\.\.|…/g, "").trim();
  if (probe.length < 18) return fullText;
  const anchor = probe.slice(0, Math.min(80, probe.length));
  const idx = fullText.indexOf(anchor);
  if (idx === -1) return fullText;

  const endIdx = Math.min(fullText.length, idx + Math.max(anchor.length, probe.length));
  return (
    <>
      {fullText.slice(0, idx)}
      <mark
        className={`rounded px-0.5 ${
          isLight
            ? "bg-teal-100 text-[#0f172a]"
            : "bg-teal-900/70 text-teal-100"
        }`}
      >
        {fullText.slice(idx, endIdx)}
      </mark>
      {fullText.slice(endIdx)}
    </>
  );
}

export function EvidenceSplitPanel({
  evidence,
  onClose,
  resolvedTheme = "light",
}: {
  evidence: SelectedEvidence;
  onClose: () => void;
  resolvedTheme?: "dark" | "light";
}) {
  const isLight = resolvedTheme === "light";
  const [activeTab, setActiveTab] = useState<"pdf" | "text">("pdf");
  const [detail, setDetail] = useState<PassageDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [copied, setCopied] = useState(false);

  const pdfUrl = getPassagePdfUrl(evidence.passageId);

  useEffect(() => {
    let cancelled = false;
    setActiveTab("pdf");
    setDetail(null);
    setLoadingDetail(true);
    fetchPassageDetail(evidence.passageId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoadingDetail(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [evidence.passageId]);

  const fullTextAm = detail?.text_am ?? evidence.fullTextAm ?? null;
  const fullTextEn = detail?.text_en ?? evidence.fullTextEn ?? null;
  const holdingAm = detail?.legal_holding_am ?? null;

  const handleCopyText = async () => {
    const copyBlock = [
      holdingAm ? `Binding Holding:\n${holdingAm}` : "",
      fullTextAm ? `Amharic:\n${fullTextAm}` : "",
      fullTextEn ? `English:\n${fullTextEn}` : "",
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

  return (
    <div
      className={`w-full lg:w-1/2 flex flex-col h-full border-l overflow-hidden ${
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
            aria-label="Back to research"
            className={`lg:hidden inline-flex items-center justify-center size-8 -ml-1 rounded-lg shrink-0 cursor-pointer transition-colors ${
              isLight
                ? "text-[#374151] hover:bg-[#f1f5f9]"
                : "text-[#cbd5e1] hover:bg-[#232528]"
            }`}
          >
            <ArrowLeft className="size-4.5" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#0d9488] text-white text-[11px] font-bold shrink-0">
                [{evidence.citationIndex}]
              </span>
              <h3 className="text-[13.5px] sm:text-[14px] font-semibold truncate">
                {evidence.title}
              </h3>
            </div>
            <p
              className={`text-[11.5px] sm:text-[12px] font-mono mt-0.5 truncate ${
                isLight ? "text-[#64748b]" : "text-[#8b949e]"
              }`}
            >
              {evidence.subtitle}
              {evidence.pageStart != null
                ? ` · Pages ${evidence.pageStart}${
                    evidence.pageEnd && evidence.pageEnd !== evidence.pageStart
                      ? `–${evidence.pageEnd}`
                      : ""
                  }`
                : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close evidence panel"
          className={`hidden lg:inline-flex p-1.5 rounded-lg cursor-pointer shrink-0 ${
            isLight
              ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
              : "text-[#8b949e] hover:bg-[#232528] hover:text-white"
          }`}
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Status Bar: Official PDF + Legal Status */}
      <div
        className={`flex items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b shrink-0 ${
          isLight ? "bg-[#f8f9fa] border-[#eaecf0]" : "bg-[#14171a] border-[#232528]"
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-1 text-[12.5px] font-medium">
          <FileText className="size-3.5 text-[#0d9488]" />
          <span>Official PDF</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
              evidence.keyciteSignal,
              isLight
            )}`}
          >
            {evidence.legalStatus}
          </span>
          {activeTab === "text" && (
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

      {/* Tab Body */}
      {activeTab === "pdf" ? (
        <div className="flex-1 w-full min-h-0 flex flex-col">
          <PdfViewer
            key={pdfUrl}
            url={pdfUrl}
            initialPage={1}
            highlightTexts={[evidence.quotedExcerpt, fullTextEn, fullTextAm]}
            isLight={isLight}
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-[14px] leading-relaxed">
          <div className="flex items-center gap-2 flex-wrap">
            {detail?.verification_status && (
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  detail.verification_status === "VERIFIED"
                    ? isLight
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-emerald-950/50 text-emerald-300 border-emerald-900"
                    : isLight
                    ? "bg-slate-100 text-slate-700 border-slate-200"
                    : "bg-[#1c1e20] text-[#9ca3af] border-[#272a2e]"
                }`}
              >
                {detail.verification_status === "VERIFIED"
                  ? "Editor Verified"
                  : "Unverified (AI-Parsed)"}
              </span>
            )}
            {detail?.topics &&
              detail.topics.slice(0, 3).map((tCode) => (
                <span
                  key={tCode}
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                    isLight
                      ? "bg-teal-50/70 text-teal-800 border-teal-200"
                      : "bg-teal-950/40 text-teal-300 border-teal-900"
                  }`}
                >
                  {tCode}
                </span>
              ))}
            {detail?.bench_judge_count && (
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  detail.bench_judge_count >= 7
                    ? isLight
                      ? "bg-purple-50 text-purple-800 border-purple-200"
                      : "bg-purple-950/50 text-purple-300 border-purple-900"
                    : isLight
                    ? "bg-slate-100 text-slate-700 border-slate-200"
                    : "bg-slate-900 text-slate-300 border-slate-700"
                }`}
              >
                {detail.bench_judge_count}-Judge Cassation Bench
              </span>
            )}
            {evidence.pdfFilename && (
              <span
                className={`text-[11.5px] font-mono px-2.5 py-0.5 rounded-full border ${
                  isLight
                    ? "bg-white border-[#e2e8f0] text-[#475569]"
                    : "bg-[#1c1e20] border-[#272a2e] text-[#9ca3af]"
                }`}
              >
                {evidence.pdfFilename}
                {evidence.pageStart != null
                  ? ` · pp. ${evidence.pageStart}-${evidence.pageEnd ?? evidence.pageStart}`
                  : ""}
              </span>
            )}
          </div>

          {(detail?.petitioner ||
            detail?.respondent ||
            detail?.decision_date_ethiopian) && (
            <div
              className={`rounded-xl border p-3.5 text-[13px] space-y-1 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              {detail.petitioner && (
                <p>
                  <span className="font-semibold">አመልካች (Petitioner):</span>{" "}
                  {detail.petitioner}
                </p>
              )}
              {detail.respondent && (
                <p>
                  <span className="font-semibold">ተጠሪ (Respondent):</span>{" "}
                  {detail.respondent}
                </p>
              )}
              {detail.decision_date_ethiopian && (
                <p>
                  <span className="font-semibold">ውሳኔ ቀን (Date):</span>{" "}
                  {detail.decision_date_ethiopian}
                </p>
              )}
            </div>
          )}

          {holdingAm && (
            <div
              className={`rounded-xl border p-4 ${
                isLight
                  ? "bg-teal-50/50 border-teal-200"
                  : "bg-teal-950/30 border-teal-900"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0d9488] mb-2">
                Binding Cassation Holding (የሕግ ትርጉም / ጭብጥ)
              </p>
              <p className="whitespace-pre-wrap">{holdingAm}</p>
            </div>
          )}

          {evidence.quotedExcerpt && (
            <div
              className={`rounded-xl border p-4 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0d9488] mb-2">
                Cited Verbatim Excerpt
              </p>
              <p className="whitespace-pre-wrap">{evidence.quotedExcerpt}</p>
            </div>
          )}

          {loadingDetail && !fullTextAm && !fullTextEn && (
            <div className="flex items-center gap-2 py-4 text-xs text-[#64748b]">
              <SeberLoader size={14} className={isLight ? "text-[#1C2429]" : "text-white"} />
              <span>Loading full parent authority text...</span>
            </div>
          )}

          {fullTextAm && (
            <div
              className={`rounded-xl border p-4 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0d9488] mb-2">
                Full Controlling Amharic Text (Proc. 3/1995 Art. 2(4))
              </p>
              <p className="whitespace-pre-wrap text-[14px]">
                {renderHighlightedText(
                  fullTextAm,
                  evidence.quotedExcerpt,
                  isLight
                )}
              </p>
            </div>
          )}

          {fullTextEn && (
            <div
              className={`rounded-xl border p-4 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b] mb-2">
                Full Official English Text
              </p>
              <p className="whitespace-pre-wrap text-[14px]">
                {renderHighlightedText(
                  fullTextEn,
                  evidence.quotedExcerpt,
                  isLight
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
