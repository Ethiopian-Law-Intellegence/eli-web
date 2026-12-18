"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import { submitQueryFeedback, type FeedbackReason } from "@/lib/eli-api";

interface AnswerFeedbackBarProps {
  queryId?: string | null;
  answerMarkdown: string;
  persistedRating: number | null;
  persistedReason: FeedbackReason | null;
  isLight: boolean;
}

const DISLIKE_REASONS: Array<{ code: FeedbackReason; label: string }> = [
  { code: "WRONG_CITATION", label: "Wrong citation" },
  { code: "OUTDATED_LAW", label: "Outdated / repealed law" },
  { code: "MISSING_CASSATION", label: "Missing Cassation" },
  { code: "POOR_TRANSLATION", label: "Poor Amharic" },
];

export function AnswerFeedbackBar({
  queryId,
  answerMarkdown,
  persistedRating,
  persistedReason,
  isLight,
}: AnswerFeedbackBarProps) {
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [feedbackReason, setFeedbackReason] = useState<FeedbackReason | null>(
    null
  );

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
  }, [queryId, persistedRating, persistedReason]);

  const handleCopyAnswer = async () => {
    if (!answerMarkdown) return;
    try {
      await navigator.clipboard.writeText(answerMarkdown);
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
    if (queryId) {
      try {
        await submitQueryFeedback(
          queryId,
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
    if (queryId) {
      try {
        await submitQueryFeedback(queryId, -1, nextReason);
      } catch {
        // fail soft in UI
      }
    }
  };

  return (
    <>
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

      {feedback === "down" && (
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
    </>
  );
}
