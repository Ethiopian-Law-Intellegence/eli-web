"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AtSign,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Pencil,
  RotateCcw,
  Scale,
  X,
} from "lucide-react";
import type { CorpusDocumentItem } from "@/lib/eli-api";
import { MAX_QUERY_LENGTH } from "@/lib/api/research";
import { LawPickerCommand, loadCorpusDocsOnce } from "./LawPickerCommand";

export interface PromptVersionInfo {
  siblingIndex: number;
  siblingCount: number;
  prevSiblingId: string | null;
  nextSiblingId: string | null;
  onSelectVersion: (targetId: string) => void;
}

interface PromptMessageBubbleProps {
  query: string;
  attachedDocCodes: string[];
  timestampLabel: string;
  isStreaming: boolean;
  versionInfo?: PromptVersionInfo;
  onRetry?: () => void;
  onEditSubmit?: (newQuery: string, newDocCodes: string[]) => void;
  resolvedTheme?: "dark" | "light";
}

export function PromptMessageBubble({
  query,
  attachedDocCodes,
  timestampLabel,
  isStreaming,
  versionInfo,
  onRetry,
  onEditSubmit,
  resolvedTheme = "light",
}: PromptMessageBubbleProps) {
  const isLight = resolvedTheme === "light";
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const isLongQuery = query.length > 480 || query.split("\n").length > 8;
  const [draftQuery, setDraftQuery] = useState(query);
  const [draftDocs, setDraftDocs] = useState<CorpusDocumentItem[]>([]);
  const [resolvedDocs, setResolvedDocs] = useState<CorpusDocumentItem[]>([]);
  const [lawPickerOpen, setLawPickerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const docCodesKey = attachedDocCodes.join(",");

  useEffect(() => {
    if (!docCodesKey) {
      setResolvedDocs([]);
      return;
    }
    let cancelled = false;
    const codeSet = new Set(docCodesKey.split(","));
    loadCorpusDocsOnce()
      .then((allDocs) => {
        if (!cancelled) {
          setResolvedDocs(allDocs.filter((d) => codeSet.has(d.doc_code)));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [docCodesKey]);

  const startEditing = () => {
    setDraftQuery(query);
    setDraftDocs(resolvedDocs);
    setIsEditing(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      const len = query.length;
      textareaRef.current?.setSelectionRange(len, len);
    });
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setLawPickerOpen(false);
  };

  const commitEdit = () => {
    const trimmed = draftQuery.trim();
    if (!trimmed || !onEditSubmit) return;
    setIsEditing(false);
    setLawPickerOpen(false);
    onEditSubmit(
      trimmed,
      draftDocs.map((d) => d.doc_code)
    );
  };

  const handleToggleDraftDoc = (doc: CorpusDocumentItem) => {
    setDraftDocs((prev) =>
      prev.some((d) => d.doc_code === doc.doc_code)
        ? prev.filter((d) => d.doc_code !== doc.doc_code)
        : [...prev, doc]
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(query);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const actionBtnClass = `inline-flex items-center justify-center p-1.5 sm:p-1 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
    isLight
      ? "hover:bg-[#f1f5f9] hover:text-[#111827]"
      : "hover:bg-[#1e2227] hover:text-white"
  }`;

  if (isEditing) {
    return (
      <div className="flex flex-col items-end w-full">
        <div
          className={`w-full max-w-[92%] sm:max-w-[85%] rounded-2xl border p-3.5 space-y-2.5 ${
            isLight
              ? "border-[#cbd5e1] bg-white shadow-sm"
              : "border-[#30363d] bg-[#16181b] shadow-md"
          }`}
        >
          {draftDocs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {draftDocs.map((doc) => {
                const label = doc.title_en || doc.title_am || doc.doc_code;
                return (
                  <span
                    key={doc.doc_code}
                    className={`inline-flex items-center gap-1 max-w-[230px] pl-2 pr-1 py-0.5 rounded-md text-[11.5px] font-medium border ${
                      isLight
                        ? "bg-[#f0fdfa] border-[#99f6e4] text-[#0f766e]"
                        : "bg-[#132221] border-[#1f4d49] text-[#5eead4]"
                    }`}
                  >
                    {doc.hierarchy_level === 5 ? (
                      <Scale className="size-3 shrink-0" />
                    ) : (
                      <BookOpen className="size-3 shrink-0" />
                    )}
                    <span className="truncate">{label}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleDraftDoc(doc)}
                      aria-label={`Remove ${label}`}
                      className="p-0.5 rounded hover:bg-black/10 cursor-pointer shrink-0"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={3}
            value={draftQuery}
            maxLength={MAX_QUERY_LENGTH}
            onChange={(e) => setDraftQuery(e.target.value.slice(0, MAX_QUERY_LENGTH))}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelEditing();
              } else if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commitEdit();
              }
            }}
            className={`w-full resize-none bg-transparent text-[16px] sm:text-[14.5px] leading-relaxed focus:outline-none ${
              isLight ? "text-[#111827]" : "text-[#e6edf3]"
            }`}
          />

          <div
            className={`flex items-center justify-between gap-2 pt-1 border-t border-dashed ${
              isLight ? "border-[#e2e8f0]" : "border-[#232528]"
            }`}
          >
            <LawPickerCommand
              open={lawPickerOpen}
              onOpenChange={setLawPickerOpen}
              selectedDocs={draftDocs}
              onToggleDoc={handleToggleDraftDoc}
              onClearAll={() => setDraftDocs([])}
              resolvedTheme={resolvedTheme}
              trigger={
                <button
                  type="button"
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium cursor-pointer transition-colors ${
                    isLight
                      ? "text-[#475569] hover:bg-[#f1f5f9]"
                      : "text-[#9ca3af] hover:bg-[#22262c]"
                  }`}
                >
                  <AtSign className="size-3.5" />
                  <span>Attach Law</span>
                </button>
              }
            />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cancelEditing}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
                  isLight
                    ? "text-[#475569] hover:bg-[#f1f5f9]"
                    : "text-[#9ca3af] hover:bg-[#22262c]"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitEdit}
                disabled={!draftQuery.trim()}
                className="px-3 py-1.5 rounded-lg text-[12.5px] font-medium bg-[#0d9488] hover:bg-[#0f766e] text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Save &amp; Send
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasMultipleVersions =
    versionInfo != null && versionInfo.siblingCount > 1;

  return (
    <div className="group flex flex-col items-end">
      <div
        className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-[15px] leading-relaxed border ${
          isLight
            ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#111827]"
            : "border-[#232528] bg-[#1c1e20] text-[#e6edf3]"
        }`}
      >
        {attachedDocCodes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {attachedDocCodes.map((code) => {
              const matched = resolvedDocs.find((d) => d.doc_code === code);
              const label = matched?.title_en || matched?.title_am || code;
              return (
                <span
                  key={code}
                  className={`inline-flex items-center gap-1 max-w-[240px] px-2 py-0.5 rounded-md text-[11.5px] font-medium border ${
                    isLight
                      ? "bg-[#f0fdfa] border-[#99f6e4] text-[#0f766e]"
                      : "bg-[#132221] border-[#1f4d49] text-[#5eead4]"
                  }`}
                >
                  <BookOpen className="size-3 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
              );
            })}
          </div>
        )}
        <div
          className={`whitespace-pre-wrap break-words ${
            isLongQuery && !isExpanded ? "line-clamp-6" : ""
          }`}
        >
          {query}
        </div>
        {isLongQuery && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`mt-2 inline-flex items-center gap-1 text-[12px] font-medium transition-colors cursor-pointer ${
              isLight
                ? "text-[#0f766e] hover:text-[#115e59]"
                : "text-[#5eead4] hover:text-[#99f6e4]"
            }`}
          >
            {isExpanded ? (
              <>
                Show less <ChevronUp className="size-3.5" />
              </>
            ) : (
              <>
                Show more <ChevronDown className="size-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      {/* Claude-Style Action Bar: always tappable on mobile, hover-revealed on desktop */}
      <div
        className={`mt-1.5 pr-1 flex items-center gap-1 sm:gap-1.5 text-[12px] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150 ${
          isLight ? "text-[#64748b]" : "text-[#8b949e]"
        }`}
      >
        <span className="select-none mr-0.5">{timestampLabel}</span>

        {onRetry && !isStreaming && (
          <button
            type="button"
            onClick={onRetry}
            title="Retry prompt"
            aria-label="Retry prompt"
            className={actionBtnClass}
          >
            <RotateCcw className="size-3.5" />
          </button>
        )}

        {onEditSubmit && !isStreaming && (
          <button
            type="button"
            onClick={startEditing}
            title="Edit prompt"
            aria-label="Edit prompt"
            className={actionBtnClass}
          >
            <Pencil className="size-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleCopy}
          title={copied ? "Copied" : "Copy prompt"}
          aria-label="Copy prompt"
          className={`${actionBtnClass} ${copied ? "text-[#10b981]" : ""}`}
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>

        {hasMultipleVersions && versionInfo && (
          <div className="inline-flex items-center gap-0.5 ml-1 font-mono tabular-nums select-none">
            <button
              type="button"
              disabled={!versionInfo.prevSiblingId}
              onClick={() =>
                versionInfo.prevSiblingId &&
                versionInfo.onSelectVersion(versionInfo.prevSiblingId)
              }
              aria-label="Previous version"
              className={actionBtnClass}
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <span className="px-0.5 text-[11.5px]">
              {versionInfo.siblingIndex} / {versionInfo.siblingCount}
            </span>
            <button
              type="button"
              disabled={!versionInfo.nextSiblingId}
              onClick={() =>
                versionInfo.nextSiblingId &&
                versionInfo.onSelectVersion(versionInfo.nextSiblingId)
              }
              aria-label="Next version"
              className={actionBtnClass}
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
