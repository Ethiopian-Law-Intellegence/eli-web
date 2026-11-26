"use client";

import React from "react";
import type { CorpusDocumentItem, ResearchMode } from "@/lib/eli-api";
import { ResearchInputBox } from "./ResearchInputBox";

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
  mode = "auto",
  onModeChange,
  attachedDocs = [],
  onAttachedDocsChange,
  resolvedTheme = "light",
}: ResearchEmptyStateProps) {
  const isLight = resolvedTheme === "light";

  return (
    <div className="w-full max-w-[740px] mx-auto flex flex-col items-center text-center py-4">
      <h1
        className={`text-[26px] sm:text-[36px] md:text-[38px] font-semibold tracking-tight font-sans leading-tight ${
          isLight ? "text-[#111827]" : "text-white"
        }`}
      >
        Ethiopian Legal Intelligence
      </h1>
      <p
        className={`mt-2 text-[14.5px] sm:text-[16px] font-sans ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        Search Ethiopian statutes and binding Cassation precedents in English or
        Amharic.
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
          placeholder="Ask about a Civil Code article, Proclamation, or type @ to attach a law..."
          resolvedTheme={resolvedTheme}
        />
      </div>
    </div>
  );
}
