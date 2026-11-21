"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  Scale,
  X,
} from "lucide-react";
import {
  fetchPassageDetail,
  type LegalAnswer,
  type PassageDetail,
  type RetrievedPassage,
  type SavedResearchDetail,
  type StreamStatusPayload,
  type VerifiedCitation,
} from "@/lib/eli-api";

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

interface LiveResearchViewProps {
  query: string;
  isStreaming: boolean;
  statusStep: StreamStatusPayload | null;
  streamedAuthorities: RetrievedPassage[];
  retrievalMs: number | null;
  answer: LegalAnswer | SavedResearchDetail | null;
  error: string | null;
  onNewResearch: () => void;
  onSelectEvidence: (evidence: SelectedEvidence) => void;
  resolvedTheme?: "dark" | "light";
}

function keyciteBadgeClass(signal: string, isLight: boolean): string {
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

function renderInlineWithCitations(
  text: string,
  citations: VerifiedCitation[],
  onClickCite: (cit: VerifiedCitation) => void,
  isLight: boolean
): React.ReactNode[] {
  // Split by **bold** and [n] citations
  const tokens = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong
          key={i}
          className={isLight ? "font-semibold text-[#111827]" : "font-semibold text-white"}
        >
          {tok.slice(2, -2)}
        </strong>
      );
    }
    const m = /^\[(\d+)\]$/.exec(tok);
    if (m) {
      const idx = Number(m[1]);
      const match = citations.find((c) => c.citation_index === idx);
      if (match) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => onClickCite(match)}
            title={`${match.doc_title_en || match.doc_code} · p. ${match.pdf_page_start ?? "N/A"}`}
            className={`inline-flex items-center justify-center mx-0.5 px-1.5 py-0.2 rounded-md text-[11.5px] font-semibold border align-baseline cursor-pointer transition-colors ${
              isLight
                ? "bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100"
                : "bg-teal-950/60 text-teal-300 border-teal-800 hover:bg-teal-900/70"
            }`}
          >
            {idx}
          </button>
        );
      }
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function renderLegalMarkdown(
  markdown: string,
  citations: VerifiedCitation[],
  onClickCite: (cit: VerifiedCitation) => void,
  isLight: boolean
) {
  const lines = markdown.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-2 my-2.5">
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineWithCitations(item, citations, onClickCite, isLight)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }
    if (line.startsWith("### ")) {
      flushList(`h3-${idx}`);
      const heading = line.slice(4).replace(/^\*\*|\*\*$/g, "");
      elements.push(
        <h3
          key={`h3-${idx}`}
          className={`text-[15.5px] font-semibold mt-5 mb-2 tracking-tight ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          {heading}
        </h3>
      );
      return;
    }
    if (line.startsWith("## ")) {
      flushList(`h2-${idx}`);
      const heading = line.slice(3).replace(/^\*\*|\*\*$/g, "");
      elements.push(
        <h2
          key={`h2-${idx}`}
          className={`text-[16.5px] font-semibold mt-5 mb-2 ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          {heading}
        </h2>
      );
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*]\s+/, ""));
      return;
    }
    flushList(`p-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed my-2">
        {renderInlineWithCitations(line, citations, onClickCite, isLight)}
      </p>
    );
  });

  flushList("end");
  return elements;
}

export function LiveResearchView({
  query,
  isStreaming,
  statusStep,
  streamedAuthorities,
  retrievalMs,
  answer,
  error,
  onNewResearch,
  onSelectEvidence,
  resolvedTheme = "light",
}: LiveResearchViewProps) {
  const [isStepsOpen, setIsStepsOpen] = useState(true);
  const isLight = resolvedTheme === "light";

  const passages: RetrievedPassage[] =
    answer && "retrieved_passages" in answer && answer.retrieved_passages.length > 0
      ? answer.retrieved_passages
      : streamedAuthorities;

  const citations: VerifiedCitation[] = answer?.citations ?? [];

  const openCitationEvidence = (cit: VerifiedCitation) => {
    const matchedPassage = passages.find((p) => p.passage_id === cit.passage_id);
    onSelectEvidence({
      passageId: cit.passage_id,
      citationIndex: cit.citation_index,
      title: cit.doc_title_en || cit.doc_title_am || cit.doc_code,
      subtitle: cit.cassation_file_number
        ? `Cassation File No. ${cit.cassation_file_number}`
        : cit.article_number
        ? `Article ${cit.article_number}`
        : cit.canonical_passage_key,
      legalStatus: cit.legal_status,
      keyciteSignal: cit.keycite_signal,
      pdfRelpath: cit.source_pdf_relpath,
      pdfFilename: cit.source_pdf_filename,
      pageStart: cit.pdf_page_start,
      pageEnd: cit.pdf_page_end,
      cassationFileNumber: cit.cassation_file_number,
      quotedExcerpt: cit.quoted_excerpt,
      fullTextAm: matchedPassage?.text_am,
      fullTextEn: matchedPassage?.text_en,
    });
  };

  const openPassageEvidence = (p: RetrievedPassage, idx: number) => {
    const fn =
      p.extra_metadata && typeof p.extra_metadata.file_number === "string"
        ? p.extra_metadata.file_number
        : null;
    onSelectEvidence({
      passageId: p.passage_id,
      citationIndex: idx + 1,
      title: p.doc_title_en || p.doc_title_am || "Ethiopian Legal Authority",
      subtitle: fn
        ? `Cassation File No. ${fn}`
        : p.article_number
        ? `Article ${p.article_number}`
        : "",
      legalStatus: p.legal_status,
      keyciteSignal: p.keycite_signal,
      pdfRelpath: p.source_pdf_relpath,
      pdfFilename: p.source_pdf_filename,
      pageStart: p.pdf_page_start,
      pageEnd: p.pdf_page_end,
      cassationFileNumber: fn,
      quotedExcerpt: p.clean_excerpt || "",
      fullTextAm: p.text_am,
      fullTextEn: p.text_en,
    });
  };

  return (
    <div className="w-full max-w-[760px] mx-auto space-y-5 pb-4 pt-2 relative">
      {/* User Query Bubble */}
      <div className="flex justify-end">
        <div
          className={`max-w-[540px] rounded-2xl border px-5 py-3.5 text-[15.5px] leading-relaxed ${
            isLight
              ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#111827]"
              : "border-[#232528] bg-[#1c1e20] text-[#e6edf3]"
          }`}
        >
          {query}
        </div>
      </div>

      {/* Live SSE Pipeline Progress */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`size-7 rounded-full border flex items-center justify-center shrink-0 ${
              isLight
                ? "bg-[#f0fdfa] text-[#0d9488] border-[#ccfbf1]"
                : "bg-[#132221] text-[#2dd4bf] border-[#1f3b38]"
            }`}
          >
            {isStreaming ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Scale className="size-3.5" />
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsStepsOpen((v) => !v)}
            className={`flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider cursor-pointer ${
              isLight
                ? "text-[#475569] hover:text-[#111827]"
                : "text-[#8b949e] hover:text-white"
            }`}
          >
            <span>
              {isStreaming
                ? statusStep?.message || "Searching Ethiopian legal corpus..."
                : `GROUNDED IN ${passages.length || citations.length} VERIFIED AUTHORITIES`}
            </span>
            {isStepsOpen ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        </div>

        {isStepsOpen && (passages.length > 0 || isStreaming) && (
          <div
            className={`rounded-2xl border p-4 text-xs ml-9 space-y-3 ${
              isLight
                ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#334155]"
                : "border-[#232528] bg-[#16181a] text-[#cbd5e1]"
            }`}
          >
            <div className="flex items-center gap-2">
              {passages.length > 0 ? (
                <Check className="size-3.5 text-[#10b981]" />
              ) : (
                <Loader2 className="size-3.5 animate-spin text-[#0d9488]" />
              )}
              <span className="font-medium">
                {passages.length > 0
                  ? `Reviewed ${passages.length} verified Ethiopian legal authorities`
                  : "Searching Ethiopian statutes and Cassation precedents..."}
              </span>
            </div>

            {passages.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pl-5">
                {passages.map((p, idx) => {
                  const fn =
                    p.extra_metadata &&
                    typeof p.extra_metadata.file_number === "string"
                      ? p.extra_metadata.file_number
                      : null;
                  const shortTitle = fn
                    ? `Cassation File No. ${fn}`
                    : `${p.doc_title_en || p.doc_title_am || "Statute"}${
                        p.article_number ? ` · Art. ${p.article_number}` : ""
                      }`;
                  return (
                    <button
                      key={p.passage_id}
                      type="button"
                      onClick={() => openPassageEvidence(p, idx)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] cursor-pointer transition-colors ${
                        isLight
                          ? "bg-white border-[#e2e8f0] text-[#334155] hover:border-[#0d9488]"
                          : "bg-[#1e2227] border-[#2a3038] text-[#cbd5e1] hover:border-[#2dd4bf]"
                      }`}
                    >
                      <FileText className="size-3 text-[#0d9488] shrink-0" />
                      <span className="font-mono text-[10.5px] opacity-70">
                        [{idx + 1}]
                      </span>
                      <span className="truncate max-w-[220px]">
                        {shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {isStreaming && statusStep && statusStep.phase !== "retrieving" && (
              <div className="flex items-center gap-2">
                <Loader2 className="size-3.5 animate-spin text-[#0d9488]" />
                <span className="font-medium">{statusStep.message}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="ml-9 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Research request failed</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Abstention Warning */}
      {answer?.abstained && (
        <div
          className={`ml-9 rounded-xl border px-4 py-3 text-sm flex items-start gap-2.5 ${
            isLight
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-amber-900 bg-amber-950/40 text-amber-200"
          }`}
        >
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Abstained — Insufficient Verified Ethiopian Legal Authority
            </p>
            {answer.abstention_reason && (
              <p className="text-xs mt-1 opacity-90">
                {answer.abstention_reason}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Grounded Legal Memo */}
      {answer && (
        <div
          className={`ml-9 text-[15px] ${
            isLight ? "text-[#1f2937]" : "text-[#d1d5db]"
          }`}
        >
          {renderLegalMarkdown(
            answer.answer_markdown,
            citations,
            openCitationEvidence,
            isLight
          )}
        </div>
      )}

      {/* Verified Citations Cards */}
      {citations.length > 0 && (
        <div className="ml-9 pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-[#0d9488]" />
            <h4
              className={`text-[13px] font-semibold uppercase tracking-wider ${
                isLight ? "text-[#475569]" : "text-[#9ca3af]"
              }`}
            >
              Verified Legal Citations ({citations.length})
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {citations.map((cit) => (
              <button
                key={`${cit.citation_index}-${cit.passage_id}`}
                type="button"
                onClick={() => openCitationEvidence(cit)}
                className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  isLight
                    ? "border-[#e2e8f0] bg-[#f8f9fa] hover:border-[#0d9488] hover:bg-white"
                    : "border-[#232528] bg-[#16181a] hover:border-[#2dd4bf]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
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
                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
                      cit.keycite_signal,
                      isLight
                    )}`}
                  >
                    {cit.legal_status}
                  </span>
                </div>

                <div
                  className={`mt-1 text-[12px] font-mono flex flex-wrap gap-x-3 gap-y-0.5 ${
                    isLight ? "text-[#64748b]" : "text-[#8b949e]"
                  }`}
                >
                  <span>
                    {cit.cassation_file_number
                      ? `ሰ/መ/ቁ ${cit.cassation_file_number}`
                      : cit.article_number
                      ? `Art. ${cit.article_number}`
                      : cit.canonical_passage_key}
                  </span>
                  {cit.source_pdf_filename && (
                    <span>
                      {cit.source_pdf_filename}
                      {cit.pdf_page_start != null
                        ? ` · p. ${cit.pdf_page_start}${
                            cit.pdf_page_end && cit.pdf_page_end !== cit.pdf_page_start
                              ? `-${cit.pdf_page_end}`
                              : ""
                          }`
                        : ""}
                    </span>
                  )}
                </div>

                {cit.quoted_excerpt && (
                  <p
                    className={`mt-2 text-[12.5px] line-clamp-2 italic ${
                      isLight ? "text-[#475569]" : "text-[#9ca3af]"
                    }`}
                  >
                    &ldquo;{cit.quoted_excerpt}&rdquo;
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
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
  const [detail, setDetail] = useState<PassageDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let cancelled = false;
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

  return (
    <div
      className={`w-full lg:w-1/2 flex flex-col h-full border-l overflow-hidden ${
        isLight
          ? "bg-[#f8f9fa] border-[#eaecf0] text-[#111827]"
          : "bg-[#131518] border-[#232528] text-[#e6edf3]"
      }`}
    >
      <div
        className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${
          isLight ? "bg-white border-[#eaecf0]" : "bg-[#16181a] border-[#232528]"
        }`}
      >
        <div className="min-w-0 pr-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#0d9488] text-white text-[11px] font-bold">
              [{evidence.citationIndex}]
            </span>
            <h3 className="text-[14px] font-semibold truncate">
              {evidence.title}
            </h3>
          </div>
          <p
            className={`text-[12px] font-mono mt-0.5 truncate ${
              isLight ? "text-[#64748b]" : "text-[#8b949e]"
            }`}
          >
            {evidence.subtitle}
            {evidence.pdfFilename
              ? ` · ${evidence.pdfFilename} (p. ${evidence.pageStart ?? "N/A"})`
              : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close evidence panel"
          className={`p-1.5 rounded-lg cursor-pointer ${
            isLight
              ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
              : "text-[#8b949e] hover:bg-[#232528] hover:text-white"
          }`}
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 text-[14px] leading-relaxed">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${keyciteBadgeClass(
              evidence.keyciteSignal,
              isLight
            )}`}
          >
            {evidence.legalStatus}
          </span>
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

        {(detail?.petitioner || detail?.respondent || detail?.decision_date_ethiopian) && (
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
            <Loader2 className="size-3.5 animate-spin text-[#0d9488]" />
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
              {renderHighlightedText(fullTextAm, evidence.quotedExcerpt, isLight)}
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
              {renderHighlightedText(fullTextEn, evidence.quotedExcerpt, isLight)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
