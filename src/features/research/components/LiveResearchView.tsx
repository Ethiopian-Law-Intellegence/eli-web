"use client";

import React, { useMemo } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import type {
  LegalAnswer,
  RetrievedPassage,
  SavedResearchDetail,
  StreamPlanPayload,
  StreamStatusPayload,
  VerifiedCitation,
} from "@/lib/eli-api";
import { AnswerFeedbackBar } from "./AnswerFeedbackBar";
import {
  EvidenceSplitPanel,
  type SelectedEvidence,
} from "./EvidenceSplitPanel";
import { LegalMarkdown } from "./LegalMarkdown";
import {
  PromptMessageBubble,
  type PromptVersionInfo,
} from "./PromptMessageBubble";
import { ResearchProgressRail } from "./ResearchProgressRail";
import {
  formatCitationSubtitle,
  VerifiedCitationsList,
  type GroupedCitation,
} from "./VerifiedCitationsList";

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

function formatRelativeTime(raw: string | null): string {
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
}

export function LiveResearchView({
  query,
  attachedDocCodes,
  isStreaming,
  statusStep,
  plan,
  streamedAuthorities,
  streamedText,
  answer,
  error,
  onSelectEvidence,
  versionInfo,
  onRetry,
  onEditSubmit,
  resolvedTheme = "light",
}: LiveResearchViewProps) {
  const isLight = resolvedTheme === "light";

  const effectiveDocCodes =
    attachedDocCodes && attachedDocCodes.length > 0
      ? attachedDocCodes
      : answer?.attached_doc_codes ?? [];

  const promptTimeLabel = formatRelativeTime(
    answer && "created_at" in answer && answer.created_at
      ? answer.created_at
      : null
  );

  const persistedRating =
    answer && "feedback_rating" in answer ? answer.feedback_rating ?? null : null;
  const persistedReason =
    answer && "feedback_reason" in answer ? answer.feedback_reason ?? null : null;

  const passages: RetrievedPassage[] =
    answer && "retrieved_passages" in answer && answer.retrieved_passages.length > 0
      ? answer.retrieved_passages
      : streamedAuthorities;

  const citations: VerifiedCitation[] = answer?.citations ?? [];

  const groupedCitations = useMemo<GroupedCitation[]>(() => {
    const groups: GroupedCitation[] = [];
    const byKey = new Map<string, GroupedCitation>();
    for (const cit of citations) {
      const key = `${cit.citation_index}::${cit.passage_id}`;
      const existing = byKey.get(key);
      const quote = (cit.quoted_excerpt || "").trim();
      if (existing) {
        if (quote && !existing.quotes.includes(quote)) {
          existing.quotes.push(quote);
        }
      } else {
        const entry: GroupedCitation = {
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

      {!(error && !isStreaming && !answer && passages.length === 0) && (
        <ResearchProgressRail
          isStreaming={isStreaming}
          statusStep={statusStep}
          plan={plan}
          passages={passages}
          citationCount={groupedCitations.length}
          streamedText={streamedText}
          hasFinalAnswer={Boolean(answer?.answer_markdown)}
          hasError={Boolean(error)}
          onSelectPassage={openPassageEvidence}
          isLight={isLight}
        />
      )}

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

          {!isStreaming && (
            <AnswerFeedbackBar
              queryId={answer.query_id}
              answerMarkdown={answer.answer_markdown}
              persistedRating={persistedRating}
              persistedReason={persistedReason}
              isLight={isLight}
            />
          )}
        </div>
      )}

      <VerifiedCitationsList
        groupedCitations={groupedCitations}
        onSelectCitation={openCitationEvidence}
        isLight={isLight}
      />
    </div>
  );
}
