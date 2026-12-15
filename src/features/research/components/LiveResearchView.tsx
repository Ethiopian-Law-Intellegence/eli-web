"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  RotateCcw,
  Search,
  ThumbsDown,
  ThumbsUp,
  Undo2,
} from "lucide-react";
import { SeberLoader, SeberLogo } from "@/components/SeberLogo";
import {
  submitQueryFeedback,
  type CorpusDocumentItem,
  type FeedbackReason,
  type LegalAnswer,
  type RetrievedPassage,
  type SavedResearchDetail,
  type StreamPlanPayload,
  type StreamStatusPayload,
  type VerifiedCitation,
} from "@/lib/eli-api";
import { LegalMarkdown } from "./LegalMarkdown";
import {
  EvidenceSplitPanel,
  keyciteBadgeClass,
  type SelectedEvidence,
} from "./EvidenceSplitPanel";
import {
  PromptMessageBubble,
  type PromptVersionInfo,
} from "./PromptMessageBubble";

export { EvidenceSplitPanel, type SelectedEvidence };

interface LiveResearchViewProps {
  query: string;
  attachedDocCodes?: string[];
  isStreaming: boolean;
  statusStep: StreamStatusPayload | null;
  plan?: StreamPlanPayload | null;
  streamedAuthorities: RetrievedPassage[];
  retrievalMs: number | null;
  streamedText?: string;
  answer: LegalAnswer | SavedResearchDetail | null;
  error: string | null;
  onNewResearch: () => void;
  onSelectEvidence: (evidence: SelectedEvidence) => void;
  versionInfo?: PromptVersionInfo;
  onRetry?: () => void;
  onEditSubmit?: (newQuery: string, newDocCodes: string[]) => void;
  resolvedTheme?: "dark" | "light";
}

function formatPassageRefBadge(p: RetrievedPassage): string | null {
  const fn =
    p.extra_metadata && typeof p.extra_metadata.file_number === "string"
      ? p.extra_metadata.file_number
      : null;
  if (fn) return `File ${fn}`;
  if (!p.article_number) return null;
  if (p.article_number.trim().toUpperCase() === "PREAMBLE") return "Preamble";
  return `Art. ${p.article_number}`;
}

function getHumanStatusLabel(
  statusStep: StreamStatusPayload | null,
  hasPassages: boolean,
  subQuestionCount = 0,
  passageCount = 0,
  hasStreamedText = false
): string {
  const phase = statusStep?.phase;
  if (hasStreamedText) {
    return passageCount > 0
      ? `Writing from ${passageCount} verified Ethiopian ${passageCount === 1 ? "source" : "sources"}...`
      : "Writing verified answer...";
  }
  if (hasPassages) {
    if (phase === "auditing") return "Verifying amendments & repealed laws...";
    if (phase === "verifying") return "Finalizing verified citations...";
    return `Synthesizing ${passageCount} Ethiopian legal ${passageCount === 1 ? "source" : "sources"}...`;
  }
  if (phase === "auditing") return "Verifying amendments & repealed laws...";
  if (phase === "retrieving" && subQuestionCount > 1) {
    return `Searching ${subQuestionCount} legal angles across Ethiopian law...`;
  }
  if (phase === "planning") return "Mapping legal issues & applicable Ethiopian laws...";
  if (phase === "drafting") return "Drafting cited analysis...";
  return "Searching proclamations, codes & Cassation precedents...";
}

function formatCitationSubtitle(cit: VerifiedCitation, short = false): string {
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

export function LiveResearchView({
  query,
  attachedDocCodes,
  isStreaming,
  statusStep,
  plan,
  streamedAuthorities,
  retrievalMs,
  streamedText,
  answer,
  error,
  onNewResearch,
  onSelectEvidence,
  versionInfo,
  onRetry,
  onEditSubmit,
  resolvedTheme = "light",
}: LiveResearchViewProps) {
  const [isStepsOpen, setIsStepsOpen] = useState(isStreaming);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  // Auto-open while researching; auto-collapse as soon as live answer tokens begin streaming
  useEffect(() => {
    if (streamedText && streamedText.length > 0) {
      setIsStepsOpen(false);
    } else if (answer?.answer_markdown) {
      setIsStepsOpen(false);
    } else if (isStreaming) {
      setIsStepsOpen(true);
    }
  }, [isStreaming, streamedText, answer?.answer_markdown]);

  const effectiveDocCodes =
    attachedDocCodes && attachedDocCodes.length > 0
      ? attachedDocCodes
      : answer?.attached_doc_codes ?? [];
  const [feedbackReason, setFeedbackReason] = useState<FeedbackReason | null>(null);
  const isLight = resolvedTheme === "light";

  const DISLIKE_REASONS: Array<{ code: FeedbackReason; label: string }> = [
    { code: "WRONG_CITATION", label: "Wrong citation" },
    { code: "OUTDATED_LAW", label: "Outdated / repealed law" },
    { code: "MISSING_CASSATION", label: "Missing Cassation" },
    { code: "POOR_TRANSLATION", label: "Poor Amharic" },
  ];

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

  const groupedCitations = useMemo(() => {
    const groups: Array<{
      key: string;
      primary: VerifiedCitation;
      quotes: string[];
    }> = [];
    const byKey = new Map<string, (typeof groups)[number]>();
    for (const cit of citations) {
      const key = `${cit.citation_index}::${cit.passage_id}`;
      const existing = byKey.get(key);
      const quote = (cit.quoted_excerpt || "").trim();
      if (existing) {
        if (quote && !existing.quotes.includes(quote)) {
          existing.quotes.push(quote);
        }
      } else {
        const entry = {
          key,
          primary: cit,
          quotes: quote ? [quote] : [],
        };
        byKey.set(key, entry);
        groups.push(entry);
      }
    }
    groups.sort((a, b) => a.primary.citation_index - b.primary.citation_index);
    return groups;
  }, [citations]);

  const openCitationEvidence = (cit: VerifiedCitation) => {
    const matchedPassage = passages.find((p) => p.passage_id === cit.passage_id);
    onSelectEvidence({
      passageId: cit.passage_id,
      citationIndex: cit.citation_index,
      title: cit.doc_title_en || cit.doc_title_am || cit.doc_code,
      subtitle: formatCitationSubtitle(cit, false),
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
      {/* User Query Bubble (Claude-style: timestamp, Retry, Edit, Copy, < 1 / 2 >) */}
      <PromptMessageBubble
        query={query}
        attachedDocCodes={effectiveDocCodes}
        timestampLabel={promptTimeLabel}
        isStreaming={isStreaming}
        versionInfo={versionInfo}
        onRetry={onRetry}
        onEditSubmit={onEditSubmit}
        resolvedTheme={resolvedTheme}
      />

      {/* Live SSE Pipeline Progress */}
      {/* Research Progress / Authority Status Header (hidden on pure request errors) */}
      {!(error && !isStreaming && !answer && passages.length === 0) && (
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`size-7 rounded-full border flex items-center justify-center shrink-0 ${
              isLight
                ? "bg-[#f0fdfa] text-[#0d9488] border-[#ccfbf1]"
                : "bg-[#132221] text-[#2dd4bf] border-[#1f3b38]"
            }`}
          >
            <SeberLogo size={14} theme={isLight ? "light" : "dark"} />
          </div>

          <button
            type="button"
            onClick={() => setIsStepsOpen((v) => !v)}
            className={`flex items-center gap-1.5 text-[13px] font-medium cursor-pointer transition-colors ${
              isLight
                ? "text-[#475569] hover:text-[#111827]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            <span>
              {isStreaming
                ? getHumanStatusLabel(
                    statusStep,
                    passages.length > 0,
                    plan?.sub_questions?.length ?? 0,
                    passages.length,
                    Boolean(streamedText && streamedText.length > 0)
                  )
                : `Based on ${passages.length || groupedCitations.length} verified ${
                    (passages.length || groupedCitations.length) === 1
                      ? "source"
                      : "sources"
                  }`}
            </span>
            {isStepsOpen ? (
              <ChevronUp className="size-3.5 opacity-70" />
            ) : (
              <ChevronDown className="size-3.5 opacity-70" />
            )}
          </button>
        </div>

        {isStepsOpen && (passages.length > 0 || isStreaming) && (
          <div
            className={`rounded-2xl border p-3.5 sm:p-4 text-xs ml-0 sm:ml-9 space-y-3 ${
              isLight
                ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#334155]"
                : "border-[#232528] bg-[#16181a] text-[#cbd5e1]"
            }`}
          >
            {/* Step 1: Research angles (shown immediately once planner finishes) */}
            {plan && plan.sub_questions && plan.sub_questions.length > 1 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#10b981] shrink-0" />
                  <span className="font-medium">
                    Researching {plan.sub_questions.length} legal angles
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pl-5">
                  {plan.sub_questions.map((sq, i) => (
                    <span
                      key={`${i}-${sq.slice(0, 20)}`}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] max-w-full ${
                        isLight
                          ? "bg-white/90 border-[#e2e8f0] text-[#475569]"
                          : "bg-[#1c1f24] border-[#2a3038] text-[#94a3b8]"
                      }`}
                    >
                      <Search className="size-3 text-[#0d9488] shrink-0" />
                      <span className="truncate max-w-[260px]">{sq}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Searching / Found Ethiopian legal sources */}
            {passages.length === 0 ? (
              <div className="flex items-center gap-2">
                <SeberLoader
                  size={14}
                  className={isLight ? "text-[#1C2429]" : "text-white"}
                />
                <span className="font-medium">
                  {getHumanStatusLabel(
                    statusStep,
                    false,
                    plan?.sub_questions?.length ?? 0,
                    0,
                    false
                  )}
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#10b981] shrink-0" />
                  <span className="font-medium">
                    Found {passages.length} relevant Ethiopian legal{" "}
                    {passages.length === 1 ? "source" : "sources"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pl-5">
                  {passages.map((p, idx) => {
                    const refBadge = formatPassageRefBadge(p);
                    const docTitle =
                      p.doc_title_en || p.doc_title_am || "Statute";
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
                        <span className="font-mono text-[10.5px] opacity-65 shrink-0">
                          [{idx + 1}]
                        </span>
                        {refBadge && (
                          <span
                            className={`font-medium shrink-0 ${
                              isLight ? "text-[#0f766e]" : "text-[#5eead4]"
                            }`}
                          >
                            {refBadge}
                          </span>
                        )}
                        <span className="truncate max-w-[170px] opacity-85">
                          {docTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {isStreaming && !answer?.answer_markdown && (
                  <div className="flex items-center gap-2 pt-1">
                    <SeberLoader
                      size={14}
                      className={isLight ? "text-[#1C2429]" : "text-white"}
                    />
                    <span className="font-medium">
                      {getHumanStatusLabel(
                        statusStep,
                        true,
                        plan?.sub_questions?.length ?? 0,
                        passages.length,
                        Boolean(streamedText && streamedText.length > 0)
                      )}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Active Answer Skeleton while AI is drafting before first token arrives */}
        {isStreaming &&
          passages.length > 0 &&
          !streamedText &&
          !answer?.answer_markdown &&
          !error && (
          <div className="ml-0 sm:ml-9 pt-2 space-y-2.5 animate-pulse" aria-busy="true">
            <div
              className={`h-3.5 rounded-md w-[88%] ${
                isLight ? "bg-[#e2e8f0]/80" : "bg-[#23262b]"
              }`}
            />
            <div
              className={`h-3.5 rounded-md w-[95%] ${
                isLight ? "bg-[#e2e8f0]/70" : "bg-[#23262b]/85"
              }`}
            />
            <div
              className={`h-3.5 rounded-md w-[64%] ${
                isLight ? "bg-[#e2e8f0]/60" : "bg-[#23262b]/70"
              }`}
            />
          </div>
        )}
      </div>
      )}

      {/* Error Banner (Clean User-Facing Message + Retry Button) */}
      {error && (
        <div
          className={`ml-0 sm:ml-9 rounded-xl border px-3.5 sm:px-4 py-3 text-sm flex items-start justify-between gap-3 ${
            isLight
              ? "border-amber-200 bg-amber-50/80 text-amber-950"
              : "border-amber-900/70 bg-amber-950/30 text-amber-200"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <p className="font-semibold">
                {/character limit|shorten|sign in|session/i.test(error)
                  ? "Could not complete request"
                  : "Temporarily unavailable"}
              </p>
              <p className="text-xs mt-0.5 opacity-90">
                {/503|UNAVAILABLE|All chat models failed|RESOURCE_EXHAUSTED|429|timeout|Failed to fetch|NetworkError/i.test(
                  error
                )
                  ? "Seber AI is experiencing high demand right now. Please try again in a few seconds."
                  : /ELI API error|\{"detail":/i.test(error)
                  ? "Something went wrong while processing your request. Please try again."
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
          className={`ml-0 sm:ml-9 rounded-xl border px-3.5 sm:px-4 py-2.5 text-sm flex items-start gap-2.5 ${
            isLight
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-amber-900 bg-amber-950/40 text-amber-200"
          }`}
        >
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[13.5px]">
              Limited Legal Sources Found
            </p>
            {answer.abstention_reason && !answer.answer_markdown?.trim() && (
              <p className="text-xs mt-1 opacity-90">
                {answer.abstention_reason}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Live Token-Streamed Draft (shows words immediately as AI generates them) */}
      {!answer && isStreaming && streamedText && !error && (
        <div
          className={`ml-0 sm:ml-9 text-[15px] ${
            isLight ? "text-[#1f2937]" : "text-[#d1d5db]"
          }`}
        >
          <LegalMarkdown
            markdown={streamedText}
            citations={[]}
            onClickCite={openCitationEvidence}
            isLight={isLight}
          />
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-4 align-middle ml-1 rounded-sm bg-[#0d9488] animate-pulse"
          />
        </div>
      )}

      {/* Grounded Legal Memo */}
      {answer && (
        <div
          className={`ml-0 sm:ml-9 text-[15px] ${
            isLight ? "text-[#1f2937]" : "text-[#d1d5db]"
          }`}
        >
          <LegalMarkdown
            markdown={answer.answer_markdown}
            citations={citations}
            onClickCite={openCitationEvidence}
            isLight={isLight}
          />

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
      {groupedCitations.length > 0 && (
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
                onClick={() => openCitationEvidence(cit)}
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
      )}
    </div>
  );
}
