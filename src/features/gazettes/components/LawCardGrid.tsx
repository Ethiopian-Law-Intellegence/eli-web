"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sparkles } from "lucide-react";
import type { CorpusDocumentItem } from "@/lib/eli-api";
import type { CategoryCounts } from "../hooks/useLegalLibrary";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { LawCardGridSkeleton } from "./LibrarySkeletons";
import {
  buildDocResearchPrompt,
  categoryLabel,
  formatJurisdiction,
  formatLegalStatus,
  formatOfficialNumber,
  keyciteBadgeClass,
  type LevelFilter,
} from "../lib/libraryFormatters";

const LAWS_PAGE_SIZE = 16;

interface LawCardGridProps {
  documents: CorpusDocumentItem[];
  levelFilter: LevelFilter;
  onLevelFilterChange: (level: LevelFilter) => void;
  categoryCounts: CategoryCounts;
  searchTerm: string;
  activeDocumentId?: string | null;
  onSelectDocument: (doc: CorpusDocumentItem) => void;
  onAskEli: (prompt: string, docCodes?: string[]) => void;
  isCompact?: boolean;
  isLight: boolean;
}

export function LawCardGrid({
  documents,
  levelFilter,
  onLevelFilterChange,
  categoryCounts,
  searchTerm,
  activeDocumentId,
  onSelectDocument,
  onAskEli,
  isCompact = false,
  isLight,
}: LawCardGridProps) {
  const [visibleCount, setVisibleCount] = useState(LAWS_PAGE_SIZE);

  // Reset pagination window whenever filtered result set changes
  useEffect(() => {
    setVisibleCount(LAWS_PAGE_SIZE);
  }, [documents]);

  const hasMore = visibleCount < documents.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + LAWS_PAGE_SIZE, documents.length));
  }, [documents.length]);

  const sentinelRef = useInfiniteScroll({
    hasMore,
    isLoading: false,
    onLoadMore: loadMore,
  });

  const visibleDocs = documents.slice(0, visibleCount);

  const filterOptions: ReadonlyArray<readonly [LevelFilter, string]> = (
    [
      ["all", "All", categoryCounts.all],
      [1, "Constitution", categoryCounts.constitution],
      [2, "Codes & Proclamations", categoryCounts.statutes],
      [3, "Regulations", categoryCounts.regulations],
      [4, "Directives", categoryCounts.directives],
      [5, "Cassation Decisions", categoryCounts.cassation],
    ] as const
  )
    .filter(([val, , count]) => val === "all" || count > 0)
    .map(([val, label]) => [val, label] as const);

  return (
    <>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {filterOptions.map(([val, label]) => (
          <button
            key={String(val)}
            type="button"
            onClick={() => onLevelFilterChange(val)}
            className={`px-3 py-1 rounded-full text-[12.5px] font-medium border cursor-pointer transition-colors ${
              levelFilter === val
                ? "bg-[#0d9488] text-white border-[#0d9488]"
                : isLight
                ? "bg-white border-[#e2e8f0] text-[#475569] hover:border-[#0d9488]"
                : "bg-[#16181a] border-[#272a2e] text-[#9ca3af] hover:border-[#2dd4bf]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {documents.length === 0 ? (
        <div
          className={`rounded-xl border p-8 text-center ${
            isLight
              ? "bg-[#f8f9fa] border-[#e2e8f0] text-[#64748b]"
              : "bg-[#16181a] border-[#232528] text-[#8b949e]"
          }`}
        >
          <p className="text-[14px] font-medium">
            {searchTerm
              ? `No laws matched "${searchTerm}"`
              : "No laws found for the selected filter"}
          </p>
          <p className="text-[12.5px] mt-1">
            Try clearing your search or switching jurisdiction or category
            filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className={`grid grid-cols-1 gap-3 ${
              isCompact ? "" : "md:grid-cols-2"
            }`}
          >
            {visibleDocs.map((doc) => (
              <LawCard
                key={doc.id}
                doc={doc}
                isActive={activeDocumentId === doc.id}
                onSelect={onSelectDocument}
                onAskEli={onAskEli}
                isLight={isLight}
              />
            ))}
          </div>

          {hasMore && (
            <div ref={sentinelRef} className="pt-1">
              <LawCardGridSkeleton isLight={isLight} count={2} />
            </div>
          )}

          {documents.length > LAWS_PAGE_SIZE && !hasMore && (
            <p
              className={`text-center text-[12px] pt-2 ${
                isLight ? "text-[#94a3b8]" : "text-[#6e7681]"
              }`}
            >
              Showing all {documents.length.toLocaleString()} laws
            </p>
          )}
        </div>
      )}
    </>
  );
}

interface LawCardProps {
  doc: CorpusDocumentItem;
  isActive: boolean;
  onSelect: (doc: CorpusDocumentItem) => void;
  onAskEli: (prompt: string, docCodes?: string[]) => void;
  isLight: boolean;
}

function LawCard({ doc, isActive, onSelect, onAskEli, isLight }: LawCardProps) {
  const displayTitle = doc.title_en || doc.title_am || doc.doc_code;
  const unitLabel = doc.hierarchy_level === 5 ? "decisions" : "articles";
  const officialNumber = formatOfficialNumber(doc.official_number);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(doc)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(doc);
        }
      }}
      className={`group rounded-xl border p-4 flex flex-col justify-between transition-colors cursor-pointer text-left ${
        isActive
          ? isLight
            ? "bg-teal-50/40 border-[#0d9488] ring-1 ring-[#0d9488]/30"
            : "bg-teal-950/25 border-[#2dd4bf] ring-1 ring-[#2dd4bf]/30"
          : isLight
          ? "bg-white border-[#e2e8f0] hover:border-[#0d9488]"
          : "bg-[#16181a] border-[#232528] hover:border-[#2dd4bf]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#0d9488]/10 text-[#0d9488]">
            {categoryLabel(doc.hierarchy_level)}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
              doc.keycite_signal
            )}`}
          >
            {formatLegalStatus(doc.legal_status)}
          </span>
        </div>

        <h3
          className={`mt-2.5 text-[14.5px] font-semibold leading-snug ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          {displayTitle}
        </h3>

        {doc.title_am && doc.title_en && (
          <p
            className={`text-[12.5px] mt-0.5 line-clamp-1 ${
              isLight ? "text-[#475569]" : "text-[#9ca3af]"
            }`}
          >
            {doc.title_am}
          </p>
        )}
      </div>

      <div className="mt-3 pt-2.5 border-t border-dashed border-[#e2e8f0]/70 dark:border-[#232528] flex items-center justify-between gap-2">
        <div
          className={`flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] ${
            isLight ? "text-[#64748b]" : "text-[#8b949e]"
          }`}
        >
          <span>{formatJurisdiction(doc.jurisdiction_code)}</span>
          {officialNumber && (
            <>
              <span>·</span>
              <span>{officialNumber}</span>
            </>
          )}
          <span>·</span>
          <span>
            {doc.passage_count.toLocaleString()} {unitLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAskEli(buildDocResearchPrompt(doc), [doc.doc_code]);
          }}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0d9488] hover:text-[#0f766e] shrink-0 cursor-pointer"
        >
          <Sparkles className="size-3.5" />
          <span>Ask Seber AI</span>
        </button>
      </div>
    </div>
  );
}
