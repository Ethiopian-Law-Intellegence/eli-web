"use client";

import React from "react";
import type { CorpusDocumentItem, ResearchMode } from "@/lib/eli-api";
import { CreditLimitCard } from "./CreditLimitCard";
import { ResearchInputBox } from "./ResearchInputBox";
import { SuggestionChips } from "./SuggestionChips";

interface ResearchEmptyStateProps {
  inputQuery: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  onSelectQuery?: (query: string) => void;
  mode?: ResearchMode;
  onModeChange?: (mode: ResearchMode) => void;
  attachedDocs?: CorpusDocumentItem[];
  onAttachedDocsChange?: (docs: CorpusDocumentItem[]) => void;
  creditBlockVariant?: "out_of_credits" | "deep_needs_more" | null;
  creditResetDateIso?: string | null;
  onSwitchToFast?: () => void;
  resolvedTheme?: "dark" | "light";
}

export function ResearchEmptyState({
  inputQuery,
  onInputChange,
  onSubmit,
  onSelectQuery,
  mode = "auto",
  onModeChange,
  attachedDocs = [],
  onAttachedDocsChange,
  creditBlockVariant = null,
  creditResetDateIso = null,
  onSwitchToFast,
  resolvedTheme = "light",
}: ResearchEmptyStateProps) {
  const isLight = resolvedTheme === "light";

  return (
    <div className="w-full max-w-[740px] mx-auto flex flex-col items-center text-center py-4 sm:py-6">
      <h1
        className={`text-[28px] sm:text-[36px] md:text-[38px] font-bold tracking-tight font-sans leading-tight ${
          isLight ? "text-[#111827]" : "text-white"
        }`}
      >
        Research Ethiopian Law
      </h1>

      <p
        className={`mt-2 text-[14.5px] sm:text-[15.5px] font-sans ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        Verified answers from official Ethiopian laws and Cassation decisions.
      </p>

      <div className="mt-6 sm:mt-8 w-full text-left">
        {creditBlockVariant ? (
          <CreditLimitCard
            variant={creditBlockVariant}
            resetDateIso={creditResetDateIso}
            onSwitchToFast={onSwitchToFast}
            resolvedTheme={resolvedTheme}
          />
        ) : (
          <ResearchInputBox
            value={inputQuery}
            onChange={onInputChange}
            onSubmit={onSubmit}
            mode={mode}
            onModeChange={onModeChange}
            attachedDocs={attachedDocs}
            onAttachedDocsChange={onAttachedDocsChange}
            placeholder="Ask in Amharic or English, or type @ to cite a law..."
            resolvedTheme={resolvedTheme}
          />
        )}
      </div>

      {onSelectQuery && !creditBlockVariant && (
        <div className="mt-5 sm:mt-6 w-full">
          <SuggestionChips
            onSelectQuery={onSelectQuery}
            resolvedTheme={resolvedTheme}
          />
        </div>
      )}
    </div>
  );
}
