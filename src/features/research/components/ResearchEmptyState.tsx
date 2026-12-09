"use client";

import React from "react";
import type { CorpusDocumentItem, ResearchMode } from "@/lib/eli-api";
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
        Welcome to Seber AI
      </h1>
      <p
        className={`mt-2 text-[14.5px] sm:text-[16px] font-sans ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        What would you like to research?
      </p>

      <div className="mt-6 sm:mt-8 w-full text-left">
        <ResearchInputBox
          value={inputQuery}
          onChange={onInputChange}
          onSubmit={onSubmit}
          mode={mode}
          onModeChange={onModeChange}
          attachedDocs={attachedDocs}
          onAttachedDocsChange={onAttachedDocsChange}
          placeholder="Write a message..."
          resolvedTheme={resolvedTheme}
        />
      </div>

      {onSelectQuery && (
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
