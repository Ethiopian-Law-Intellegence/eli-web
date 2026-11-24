"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Loader2,
  RotateCcw,
  Scale,
  ThumbsDown,
  ThumbsUp,
  Undo2,
  X,
} from "lucide-react";
import {
  fetchPassageDetail,
  getPassagePdfUrl,
  submitQueryFeedback,
  type FeedbackReason,
  type LegalAnswer,
  type PassageDetail,
  type RetrievedPassage,
  type SavedResearchDetail,
  type StreamStatusPayload,
  type VerifiedCitation,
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
  onUndo?: () => void;
  onRetry?: () => void;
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
  onUndo,
  onRetry,
  resolvedTheme = "light",
}: LiveResearchViewProps) {
  const [isStepsOpen, setIsStepsOpen] = useState(true);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [feedbackReason, setFeedbackReason] = useState<FeedbackReason | null>(null);
  const isLight = resolvedTheme === "light";

  const DISLIKE_REASONS: Array<{ code: FeedbackReason; label: string }> = [
    { code: "WRONG_CITATION", label: "Wrong citation" },
    { code: "OUTDATED_LAW", label: "Outdated / repealed law" },
    { code: "MISSING_CASSATION", label: "Missing Cassation" },
    { code: "POOR_TRANSLATION", label: "Poor Amharic" },
  ];

  const handleCopyPrompt = async () => {
    if (!query) return;
    try {
      await navigator.clipboard.writeText(query);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const promptTimeLabel = (() => {
    const raw =
      answer && "created_at" in answer && answer.created_at
        ? answer.created_at
        : null;
    if (!raw) return "just now";
    const diffSec = Math.max(
      0,
      Math.floor((Date.now() - new Date(raw).getTime()) / 1000)
    );
    if (diffSec < 60) return "just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(raw).toLocaleDateString();
  })();

  const persistedRating =
    answer && "feedback_rating" in answer ? answer.feedback_rating ?? null : null;
  const persistedReason =
    answer && "feedback_reason" in answer ? answer.feedback_reason ?? null : null;

  useEffect(() => {
    if (persistedRating === 1) {
      setFeedback("up");
      setFeedbackReason(null);
    } else if (persistedRating === -1) {
      setFeedback("down");
      setFeedbackReason(persistedReason);
    } else {
      setFeedback(null);
      setFeedbackReason(null);
    }
  }, [answer?.query_id, persistedRating, persistedReason]);

  const handleCopyAnswer = async () => {
    if (!answer?.answer_markdown) return;
    try {
      await navigator.clipboard.writeText(answer.answer_markdown);
      setCopiedAnswer(true);
      setTimeout(() => setCopiedAnswer(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleToggleFeedback = async (val: "up" | "down") => {
    const next = feedback === val ? null : val;
    const nextReason = next === "down" ? feedbackReason : null;
    setFeedback(next);
    setFeedbackReason(nextReason);
    if (answer?.query_id) {
      try {
        await submitQueryFeedback(
          answer.query_id,
          next === "up" ? 1 : next === "down" ? -1 : null,
          nextReason
        );
      } catch {
        // fail soft in UI
      }
    }
  };

  const handleSelectDislikeReason = async (reason: FeedbackReason) => {
    const nextReason = feedbackReason === reason ? null : reason;
    setFeedback("down");
    setFeedbackReason(nextReason);
    if (answer?.query_id) {
      try {
        await submitQueryFeedback(answer.query_id, -1, nextReason);
      } catch {
        // fail soft in UI
      }
    }
  };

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
      <div className="group flex flex-col items-end">
        <div
          className={`max-w-[540px] rounded-2xl border px-5 py-3.5 text-[15.5px] leading-relaxed ${
            isLight
              ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#111827]"
              : "border-[#232528] bg-[#1c1e20] text-[#e6edf3]"
          }`}
        >
          {query}
        </div>
        <div
          className={`mt-1.5 pr-1 flex items-center gap-2 text-[12px] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 ${
            isLight ? "text-[#64748b]" : "text-[#8b949e]"
          }`}
        >
          <span className="select-none">{promptTimeLabel}</span>
          <button
            type="button"
            onClick={handleCopyPrompt}
            title={copiedPrompt ? "Copied" : "Copy prompt"}
            aria-label="Copy prompt"
            className={`inline-flex items-center justify-center p-1 rounded-md transition-colors cursor-pointer ${
              copiedPrompt
                ? "text-[#10b981]"
                : isLight
                ? "hover:bg-[#f1f5f9] hover:text-[#111827]"
                : "hover:bg-[#1e2227] hover:text-white"
            }`}
          >
            {copiedPrompt ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </button>
          {onUndo && !isStreaming && (
            <button
              type="button"
              onClick={onUndo}
              title="Undo to this prompt"
              aria-label="Undo to this prompt"
              className={`inline-flex items-center justify-center p-1 rounded-md transition-colors cursor-pointer ${
                isLight
                  ? "hover:bg-[#f1f5f9] hover:text-[#111827]"
                  : "hover:bg-[#1e2227] hover:text-white"
              }`}
            >
              <Undo2 className="size-3.5" />
            </button>
          )}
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

      {/* Error Banner (Clean Lawyer-Facing Message + Retry Button) */}
      {error && (
        <div
          className={`ml-9 rounded-xl border px-4 py-3 text-sm flex items-start justify-between gap-3 ${
            isLight
              ? "border-amber-200 bg-amber-50/80 text-amber-950"
              : "border-amber-900/70 bg-amber-950/30 text-amber-200"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <p className="font-semibold">Temporarily unavailable</p>
              <p className="text-xs mt-0.5 opacity-90">
                {/503|UNAVAILABLE|All chat models failed|RESOURCE_EXHAUSTED|429|timeout/i.test(
                  error
                )
                  ? "ELI is experiencing high demand right now. Please try again in a few seconds."
                  : error}
              </p>
            </div>
          </div>
          {onRetry && !isStreaming && (
            <button
              type="button"
              onClick={onRetry}
              className={`inline-flex items-center gap-1.5 shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                isLight
                  ? "bg-white border-amber-300 text-amber-900 hover:bg-amber-100"
                  : "bg-[#1c1e20] border-amber-800 text-amber-200 hover:bg-amber-950/60"
              }`}
            >
              <RotateCcw className="size-3.5" />
              <span>Retry</span>
            </button>
          )}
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

          {/* Action Bar: Copy, Like, Dislike, Undo (Antigravity Agent Manager style) */}
          {!isStreaming && (
            <div className="mt-3 flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopyAnswer}
                title={copiedAnswer ? "Copied" : "Copy response"}
                aria-label="Copy response"
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[12px] transition-colors cursor-pointer ${
                  copiedAnswer
                    ? "text-[#10b981]"
                    : isLight
                    ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                    : "text-[#8b949e] hover:bg-[#1e2227] hover:text-white"
                }`}
              >
                {copiedAnswer ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleToggleFeedback("up")}
                title="Good response"
                aria-label="Good response"
                aria-pressed={feedback === "up"}
                className={`inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                  feedback === "up"
                    ? isLight
                      ? "bg-teal-50 text-[#0d9488]"
                      : "bg-teal-950/60 text-[#2dd4bf]"
                    : isLight
                    ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                    : "text-[#8b949e] hover:bg-[#1e2227] hover:text-white"
                }`}
              >
                <ThumbsUp className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleToggleFeedback("down")}
                title="Needs improvement"
                aria-label="Needs improvement"
                aria-pressed={feedback === "down"}
                className={`inline-flex items-center justify-center p-1.5 rounded-lg transition-colors cursor-pointer ${
                  feedback === "down"
                    ? isLight
                      ? "bg-red-50 text-red-600"
                      : "bg-red-950/50 text-red-400"
                    : isLight
                    ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                    : "text-[#8b949e] hover:bg-[#1e2227] hover:text-white"
                }`}
              >
                <ThumbsDown className="size-3.5" />
              </button>
            </div>
          )}

          {!isStreaming && feedback === "down" && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[11.5px] mr-0.5 ${
                  isLight ? "text-[#64748b]" : "text-[#8b949e]"
                }`}
              >
                What went wrong?
              </span>
              {DISLIKE_REASONS.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => handleSelectDislikeReason(r.code)}
                  className={`px-2.5 py-0.5 rounded-full text-[11.5px] border transition-colors cursor-pointer ${
                    feedbackReason === r.code
                      ? isLight
                        ? "bg-red-50 text-red-700 border-red-300 font-medium"
                        : "bg-red-950/60 text-red-300 border-red-800 font-medium"
                      : isLight
                      ? "bg-white text-[#475569] border-[#e2e8f0] hover:border-red-300"
                      : "bg-[#16181a] text-[#9ca3af] border-[#272a2e] hover:border-red-800"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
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
            {citations.map((cit, idx) => (
              <button
                key={`${cit.citation_index}-${cit.passage_id}-${idx}`}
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
        className={`flex items-center justify-between px-5 py-3 border-b shrink-0 ${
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
            {evidence.pageStart != null
              ? ` · Pages ${evidence.pageStart}${
                  evidence.pageEnd && evidence.pageEnd !== evidence.pageStart
                    ? `–${evidence.pageEnd}`
                    : ""
                }`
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

      {/* Dual-Tab Bar: Official PDF (Default) | Clean Text (Copy) */}
      <div
        className={`flex items-center justify-between px-4 py-2 border-b shrink-0 ${
          isLight ? "bg-[#f8f9fa] border-[#eaecf0]" : "bg-[#14171a] border-[#232528]"
        }`}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("pdf")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
              activeTab === "pdf"
                ? isLight
                  ? "bg-white text-[#111827] shadow-xs border border-[#e2e8f0]"
                  : "bg-[#22262c] text-white border border-[#30363d]"
                : isLight
                ? "text-[#64748b] hover:text-[#111827]"
                : "text-[#8b949e] hover:text-white"
            }`}
          >
            <FileText className="size-3.5 text-[#0d9488]" />
            <span>Official PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("text")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
              activeTab === "text"
                ? isLight
                  ? "bg-white text-[#111827] shadow-xs border border-[#e2e8f0]"
                  : "bg-[#22262c] text-white border border-[#30363d]"
                : isLight
                ? "text-[#64748b] hover:text-[#111827]"
                : "text-[#8b949e] hover:text-white"
            }`}
          >
            <BookOpen className="size-3.5 text-[#0d9488]" />
            <span>Clean Text (Copy)</span>
          </button>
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
