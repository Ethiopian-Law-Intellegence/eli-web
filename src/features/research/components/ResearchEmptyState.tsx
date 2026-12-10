"use client";

import React from "react";
import { BookOpen, FileText, Globe2, Scale } from "lucide-react";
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
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium mb-4 ${
          isLight
            ? "bg-[#f0fdfa] border-[#ccfbf1] text-[#0f766e]"
            : "bg-[#132221] border-[#1f3b38] text-[#2dd4bf]"
        }`}
      >
        <Scale className="size-3.5 shrink-0" />
        <span>Ethiopian Legal Research</span>
      </div>

      <h1
        className={`text-[28px] sm:text-[36px] md:text-[38px] font-bold tracking-tight font-sans leading-tight ${
          isLight ? "text-[#111827]" : "text-white"
        }`}
      >
        Research Ethiopian Law
      </h1>

      <p
        className={`mt-2.5 max-w-[600px] text-[14px] sm:text-[15.5px] leading-relaxed font-sans ${
          isLight ? "text-[#4b5563]" : "text-[#9ca3af]"
        }`}
      >
        Ask legal questions in Amharic or English and get answers grounded in
        official Proclamations, Regulations, Directives, and Federal Supreme
        Court Cassation decisions.
      </p>

      <div className="mt-6 sm:mt-7 w-full text-left">
        <ResearchInputBox
          value={inputQuery}
          onChange={onInputChange}
          onSubmit={onSubmit}
          mode={mode}
          onModeChange={onModeChange}
          attachedDocs={attachedDocs}
          onAttachedDocsChange={onAttachedDocsChange}
          placeholder="Ask an Ethiopian legal question in Amharic or English, or type @ to attach a law..."
          resolvedTheme={resolvedTheme}
        />
      </div>

      <div
        className={`mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] ${
          isLight ? "text-[#6b7280]" : "text-[#8b949e]"
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="size-3.5 text-[#0d9488]" />
          <span>Official Ethiopian Laws &amp; Cassation</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FileText className="size-3.5 text-[#0d9488]" />
          <span>Direct Verifiable PDF Citations</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Globe2 className="size-3.5 text-[#0d9488]" />
          <span>Amharic &amp; English</span>
        </span>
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
