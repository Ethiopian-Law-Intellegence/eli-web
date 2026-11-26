"use client";

import React from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderTree,
  Scale,
  Sparkles,
} from "lucide-react";
import type { LegalTopicItem, TopicPassageItem } from "@/lib/eli-api";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { TopicPassageListSkeleton } from "./LibrarySkeletons";
import {
  categoryLabel,
  formatJurisdiction,
  formatLegalStatus,
  keyciteBadgeClass,
  type TopicSourceFilter,
} from "../lib/libraryFormatters";

interface PracticeAreaExplorerProps {
  rootTopics: LegalTopicItem[];
  childrenByParent: Map<string, LegalTopicItem[]>;
  expandedRoots: Record<string, boolean>;
  onToggleRoot: (code: string) => void;
  selectedTopic: LegalTopicItem | null;
  onSelectTopic: (topic: LegalTopicItem) => void;
  onClearTopic?: () => void;
  passages: TopicPassageItem[];
  topicSourceFilter: TopicSourceFilter;
  onTopicSourceFilterChange: (filter: TopicSourceFilter) => void;
  loadingPassages: boolean;
  loadingMorePassages: boolean;
  hasMorePassages: boolean;
  onLoadMorePassages: () => void;
  searchTerm: string;
  onOpenPassage: (passageId: string) => void;
  onAskEli: (prompt: string) => void;
  isLight: boolean;
}

export function PracticeAreaExplorer({
  rootTopics,
  childrenByParent,
  expandedRoots,
  onToggleRoot,
  selectedTopic,
  onSelectTopic,
  onClearTopic,
  passages,
  topicSourceFilter,
  onTopicSourceFilterChange,
  loadingPassages,
  loadingMorePassages,
  hasMorePassages,
  onLoadMorePassages,
  searchTerm,
  onOpenPassage,
  onAskEli,
  isLight,
}: PracticeAreaExplorerProps) {
  const sentinelRef = useInfiniteScroll({
    hasMore: hasMorePassages,
    isLoading: loadingPassages || loadingMorePassages,
    onLoadMore: onLoadMorePassages,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Practice Area Tree (hides on mobile once a topic is drilled into) */}
      <div
        className={`lg:col-span-5 space-y-2 ${
          selectedTopic ? "hidden lg:block" : ""
        }`}
      >
        {rootTopics.map((root) => {
          const children = childrenByParent.get(root.code) ?? [];
          const isOpen =
            !!expandedRoots[root.code] || searchTerm.trim().length > 0;
          const isSelected = selectedTopic?.code === root.code;

          return (
            <div
              key={root.code}
              className={`rounded-xl border overflow-hidden ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              <div
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 ${
                  isSelected
                    ? isLight
                      ? "bg-teal-50/70"
                      : "bg-teal-950/40"
                    : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onToggleRoot(root.code);
                    onSelectTopic(root);
                  }}
                  className="flex items-start gap-2 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {children.length > 0 ? (
                    isOpen ? (
                      <ChevronDown className="size-4 mt-0.5 shrink-0 text-[#0d9488]" />
                    ) : (
                      <ChevronRight className="size-4 mt-0.5 shrink-0 text-[#64748b]" />
                    )
                  ) : (
                    <FolderTree className="size-4 mt-0.5 shrink-0 text-[#0d9488]" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-[13.5px] font-semibold leading-snug ${
                        isLight ? "text-[#111827]" : "text-white"
                      }`}
                    >
                      {root.name_en}
                    </p>
                    <p
                      className={`text-[12px] truncate ${
                        isLight ? "text-[#64748b]" : "text-[#8b949e]"
                      }`}
                    >
                      {root.name_am}
                    </p>
                  </div>
                </button>
                <span
                  className={`text-[11.5px] px-2 py-0.5 rounded-full shrink-0 ${
                    isLight
                      ? "bg-[#f1f5f9] text-[#475569]"
                      : "bg-[#22262c] text-[#9ca3af]"
                  }`}
                >
                  {root.total_count.toLocaleString()}
                </span>
              </div>

              {isOpen && children.length > 0 && (
                <div
                  className={`border-t px-2 py-1.5 space-y-0.5 ${
                    isLight
                      ? "border-[#f1f5f9] bg-[#f8fafc]"
                      : "border-[#232528] bg-[#121416]"
                  }`}
                >
                  {children.map((child) => {
                    const grandChildren = childrenByParent.get(child.code) ?? [];
                    const childActive = selectedTopic?.code === child.code;
                    return (
                      <div key={child.code}>
                        <button
                          type="button"
                          onClick={() => onSelectTopic(child)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-left text-[12.5px] cursor-pointer transition-colors ${
                            childActive
                              ? "bg-[#0d9488] text-white"
                              : isLight
                              ? "text-[#334155] hover:bg-white"
                              : "text-[#cbd5e1] hover:bg-[#1c1f24]"
                          }`}
                        >
                          <span className="truncate">{child.name_en}</span>
                          <span className="text-[11px] opacity-80 shrink-0">
                            {child.total_count.toLocaleString()}
                          </span>
                        </button>
                        {grandChildren.length > 0 && (
                          <div className="pl-4 mt-0.5 space-y-0.5">
                            {grandChildren.map((gc) => (
                              <button
                                key={gc.code}
                                type="button"
                                onClick={() => onSelectTopic(gc)}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1 rounded-md text-left text-[12px] cursor-pointer transition-colors ${
                                  selectedTopic?.code === gc.code
                                    ? "bg-[#0d9488] text-white"
                                    : isLight
                                    ? "text-[#475569] hover:bg-white"
                                    : "text-[#9ca3af] hover:bg-[#1c1f24]"
                                }`}
                              >
                                <span className="truncate">{gc.name_en}</span>
                                <span className="text-[10.5px] opacity-75 shrink-0">
                                  {gc.total_count.toLocaleString()}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right: Related Laws & Cassation Decisions (Server-Side Infinite Scroll) */}
      <div
        className={`lg:col-span-7 ${!selectedTopic ? "hidden lg:block" : ""}`}
      >
        {!selectedTopic ? (
          <div
            className={`rounded-xl border p-8 text-center ${
              isLight
                ? "bg-[#f8f9fa] border-[#e2e8f0] text-[#64748b]"
                : "bg-[#16181a] border-[#232528] text-[#8b949e]"
            }`}
          >
            <FolderTree className="size-8 mx-auto mb-2 text-[#0d9488] opacity-80" />
            <p className="text-[14px] font-medium">
              Choose a practice area on the left
            </p>
            <p className="text-[12.5px] mt-1">
              See all relevant Ethiopian statutes and binding Cassation decisions
              together, and click any item to read the full text or official PDF.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {onClearTopic && (
              <button
                type="button"
                onClick={onClearTopic}
                className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-1 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                  isLight
                    ? "text-[#374151] hover:bg-[#f3f4f6]"
                    : "text-[#cbd5e1] hover:bg-[#1f2228]"
                }`}
              >
                <ArrowLeft className="size-4" />
                <span>All Practice Areas</span>
              </button>
            )}

            <div
              className={`rounded-xl border p-3.5 sm:p-4 ${
                isLight
                  ? "bg-white border-[#e2e8f0]"
                  : "bg-[#16181a] border-[#232528]"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3
                    className={`text-[15.5px] sm:text-[16px] font-semibold ${
                      isLight ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    {selectedTopic.name_en}
                  </h3>
                  <p
                    className={`text-[13px] ${
                      isLight ? "text-[#475569]" : "text-[#9ca3af]"
                    }`}
                  >
                    {selectedTopic.name_am}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAskEli(
                      `Explain the Ethiopian law governing ${selectedTopic.name_en} (${selectedTopic.name_am}), citing key statutes and binding Cassation decisions.`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#0d9488] text-white hover:bg-[#0f766e] shrink-0 cursor-pointer transition-colors self-start"
                >
                  <Sparkles className="size-3.5" />
                  <span>Research Topic</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["all", `All (${selectedTopic.total_count.toLocaleString()})`],
                    [
                      "statutes",
                      `Statutes (${selectedTopic.statute_count.toLocaleString()})`,
                    ],
                    [
                      "cassation",
                      `Cassation Decisions (${selectedTopic.cassation_count.toLocaleString()})`,
                    ],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onTopicSourceFilterChange(val)}
                    className={`px-2.5 py-1 rounded-full text-[12px] font-medium border cursor-pointer transition-colors ${
                      topicSourceFilter === val
                        ? "bg-[#0d9488] text-white border-[#0d9488]"
                        : isLight
                        ? "bg-[#f8fafc] border-[#e2e8f0] text-[#475569] hover:border-[#0d9488]"
                        : "bg-[#121416] border-[#272a2e] text-[#9ca3af] hover:border-[#2dd4bf]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {loadingPassages ? (
              <TopicPassageListSkeleton isLight={isLight} count={5} />
            ) : passages.length === 0 ? (
              <p className="text-sm text-[#64748b] py-6">
                No matching laws or decisions under this filter yet.
              </p>
            ) : (
              <div className="space-y-2">
                {passages.map((passage) => (
                  <TopicPassageCard
                    key={passage.passage_id}
                    passage={passage}
                    onOpen={onOpenPassage}
                    isLight={isLight}
                  />
                ))}

                {loadingMorePassages && (
                  <TopicPassageListSkeleton isLight={isLight} count={2} />
                )}

                {hasMorePassages && (
                  <div ref={sentinelRef} className="h-2" aria-hidden="true" />
                )}

                {!hasMorePassages && passages.length > 0 && (
                  <p
                    className={`text-center text-[12px] pt-2 ${
                      isLight ? "text-[#94a3b8]" : "text-[#6e7681]"
                    }`}
                  >
                    Showing all {passages.length.toLocaleString()} results
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface TopicPassageCardProps {
  passage: TopicPassageItem;
  onOpen: (passageId: string) => void;
  isLight: boolean;
}

function TopicPassageCard({ passage, onOpen, isLight }: TopicPassageCardProps) {
  const citationTitle = passage.cassation_file_number
    ? `Cassation File No. ${passage.cassation_file_number}`
    : passage.article_number
    ? `Article ${passage.article_number}`
    : categoryLabel(passage.hierarchy_level);

  return (
    <button
      type="button"
      onClick={() => onOpen(passage.passage_id)}
      className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
        isLight
          ? "bg-white border-[#e2e8f0] hover:border-[#0d9488]"
          : "bg-[#16181a] border-[#232528] hover:border-[#2dd4bf]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          {passage.hierarchy_level === 5 ? (
            <Scale className="size-3.5 text-[#0d9488] shrink-0" />
          ) : (
            <FileText className="size-3.5 text-[#0d9488] shrink-0" />
          )}
          <span
            className={`text-[13.5px] font-semibold truncate ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            {passage.doc_title_en || passage.doc_title_am || passage.doc_code}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {passage.verification_status === "VERIFIED" && (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="size-3" />
              <span>Verified</span>
            </span>
          )}
          <span
            className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full border ${keyciteBadgeClass(
              passage.keycite_signal
            )}`}
          >
            {formatLegalStatus(passage.legal_status)}
          </span>
        </div>
      </div>

      <div
        className={`mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        <span className="font-medium text-[#0d9488]">{citationTitle}</span>
        <span>·</span>
        <span>{formatJurisdiction(passage.jurisdiction_code)}</span>
        {passage.pdf_page_start != null && (
          <>
            <span>·</span>
            <span>
              Page {passage.pdf_page_start}
              {passage.pdf_page_end &&
              passage.pdf_page_end !== passage.pdf_page_start
                ? `–${passage.pdf_page_end}`
                : ""}
            </span>
          </>
        )}
      </div>

      {(passage.heading_en || passage.heading_am) && (
        <p
          className={`mt-1 text-[12.5px] line-clamp-2 ${
            isLight ? "text-[#475569]" : "text-[#9ca3af]"
          }`}
        >
          {passage.heading_en || passage.heading_am}
        </p>
      )}
    </button>
  );
}
