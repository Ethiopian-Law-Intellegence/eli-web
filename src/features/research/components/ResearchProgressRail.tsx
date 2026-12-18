"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Search,
} from "lucide-react";
import { SeberLoader, SeberLogo } from "@/components/SeberLogo";
import type {
  RetrievedPassage,
  StreamPlanPayload,
  StreamStatusPayload,
} from "@/lib/eli-api";

interface ResearchProgressRailProps {
  isStreaming: boolean;
  statusStep: StreamStatusPayload | null;
  plan?: StreamPlanPayload | null;
  passages: RetrievedPassage[];
  citationCount: number;
  streamedText?: string;
  hasFinalAnswer: boolean;
  hasError: boolean;
  onSelectPassage: (passage: RetrievedPassage, idx: number) => void;
  isLight: boolean;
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

export function ResearchProgressRail({
  isStreaming,
  statusStep,
  plan,
  passages,
  citationCount,
  streamedText,
  hasFinalAnswer,
  hasError,
  onSelectPassage,
  isLight,
}: ResearchProgressRailProps) {
  const [isStepsOpen, setIsStepsOpen] = useState(isStreaming);

  // Auto-open while researching; auto-collapse as soon as live answer tokens begin streaming
  useEffect(() => {
    if (streamedText && streamedText.length > 0) {
      setIsStepsOpen(false);
    } else if (hasFinalAnswer) {
      setIsStepsOpen(false);
    } else if (isStreaming) {
      setIsStepsOpen(true);
    }
  }, [isStreaming, streamedText, hasFinalAnswer]);

  const sourceCount = passages.length || citationCount;

  return (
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

        {isStreaming || sourceCount > 0 ? (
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
                : `Based on ${sourceCount} verified ${
                    sourceCount === 1 ? "source" : "sources"
                  }`}
            </span>
            {isStepsOpen ? (
              <ChevronUp className="size-3.5 opacity-70" />
            ) : (
              <ChevronDown className="size-3.5 opacity-70" />
            )}
          </button>
        ) : (
          <span
            className={`text-[13px] font-medium ${
              isLight ? "text-[#475569]" : "text-[#9ca3af]"
            }`}
          >
            Seber AI
          </span>
        )}
      </div>

      {isStepsOpen && (passages.length > 0 || isStreaming) && (
        <div
          className={`rounded-2xl border p-3.5 sm:p-4 text-xs ml-0 sm:ml-9 space-y-3 ${
            isLight
              ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#334155]"
              : "border-[#232528] bg-[#16181a] text-[#cbd5e1]"
          }`}
        >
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
                  const docTitle = p.doc_title_en || p.doc_title_am || "Statute";
                  return (
                    <button
                      key={p.passage_id}
                      type="button"
                      onClick={() => onSelectPassage(p, idx)}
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

              {isStreaming && !hasFinalAnswer && (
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
        !hasFinalAnswer &&
        !hasError && (
          <div
            className="ml-0 sm:ml-9 pt-2 space-y-2.5 animate-pulse"
            aria-busy="true"
          >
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
  );
}
