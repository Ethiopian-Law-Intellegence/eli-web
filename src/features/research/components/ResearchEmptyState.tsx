"use client";

import React from "react";
import type { ResearchMode } from "@/lib/eli-api";
import { ResearchInputBox } from "./ResearchInputBox";
import { SuggestionChips } from "./SuggestionChips";

interface ResearchEmptyStateProps {
  inputQuery: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  onSelectQuery: (query: string) => void;
  mode?: ResearchMode;
  onModeChange?: (mode: ResearchMode) => void;
  resolvedTheme?: "dark" | "light";
}

export function ResearchEmptyState({
  inputQuery,
  onInputChange,
  onSubmit,
  onSelectQuery,
  mode = "auto",
  onModeChange,
  resolvedTheme = "light",
}: ResearchEmptyStateProps) {
  const isLight = resolvedTheme === "light";

  return (
    <div className="w-full max-w-[740px] mx-auto flex flex-col items-center text-center py-4">
      <h1
        className={`text-[36px] sm:text-[38px] font-semibold tracking-tight font-sans leading-tight ${
          isLight ? "text-[#111827]" : "text-white"
        }`}
      >
        Ethiopian Legal Intelligence
      </h1>
      <p
        className={`mt-2 text-[16px] sm:text-[16.5px] font-sans ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        Ask any Ethiopian legal question in English or Amharic — grounded in
        statutes and binding Cassation precedents.
      </p>

      <div className="mt-8 w-full text-left">
        <ResearchInputBox
          value={inputQuery}
          onChange={onInputChange}
          onSubmit={onSubmit}
          mode={mode}
          onModeChange={onModeChange}
          placeholder="Ask about a Civil Code article, Proclamation, or Cassation File No. (e.g. ሰ/መ/ቁ 29181)..."
          resolvedTheme={resolvedTheme}
        />
      </div>

      <div className="mt-7 w-full">
        <SuggestionChips
          onSelectQuery={onSelectQuery}
          resolvedTheme={resolvedTheme}
        />
      </div>
    </div>
  );
}
