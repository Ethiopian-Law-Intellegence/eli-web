"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CornerDownLeft,
  Library,
  MessageCircle,
  Pin,
  Plus,
  Scale,
  X,
} from "lucide-react";
import {
  setPendingResearchDraft,
  type CorpusDocumentItem,
  type ResearchSessionSummary,
} from "@/lib/eli-api";
import { loadCorpusDocsOnce } from "@/features/research/components/LawPickerCommand";

type SearchFilter = "all" | "threads" | "laws";

interface SearchCommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recentSessions: ResearchSessionSummary[];
  resolvedTheme?: "dark" | "light";
}

export function SearchCommandDialog({
  open,
  onOpenChange,
  recentSessions,
  resolvedTheme = "light",
}: SearchCommandDialogProps) {
  const isLight = resolvedTheme === "light";
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SearchFilter>("all");
  const [corpusDocs, setCorpusDocs] = useState<CorpusDocumentItem[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setFilter("all");
    requestAnimationFrame(() => inputRef.current?.focus());
    loadCorpusDocsOnce()
      .then(setCorpusDocs)
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const filteredSessions = useMemo(() => {
    if (filter === "laws") return [];
    const q = query.trim().toLowerCase();
    if (!q) return recentSessions.slice(0, 8);
    return recentSessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [recentSessions, query, filter]);

  const filteredLaws = useMemo(() => {
    if (filter === "threads") return [];
    const q = query.trim().toLowerCase();
    if (!q && filter === "all") return [];
    const matches = q
      ? corpusDocs.filter(
          (d) =>
            (d.title_en || "").toLowerCase().includes(q) ||
            (d.title_am || "").toLowerCase().includes(q) ||
            (d.official_number || "").toLowerCase().includes(q)
        )
      : corpusDocs;
    return matches.slice(0, 8);
  }, [corpusDocs, query, filter]);

  if (!open) return null;

  const navigateAndClose = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const openLawInResearch = (doc: CorpusDocumentItem) => {
    const title = doc.title_en || doc.title_am || doc.doc_code;
    setPendingResearchDraft({
      query:
        doc.hierarchy_level === 5
          ? `What are the key legal holdings in ${title}?`
          : `Summarize the scope and key provisions of ${title}.`,
      attachedDocs: [doc],
    });
    onOpenChange(false);
    router.push("/research");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Seber AI"
      onClick={() => onOpenChange(false)}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] sm:pt-[12vh] px-3 sm:px-4 bg-black/50 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[640px] rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[78vh] ${
          isLight
            ? "bg-white border-[#e2e8f0] text-[#111827]"
            : "bg-[#1a1c1f] border-[#2d3036] text-[#e6edf3]"
        }`}
      >
        {/* Top Search Input + Filter Pills (Claude Dialog Pattern) */}
        <div
          className={`px-4 pt-3.5 pb-3 border-b space-y-3 shrink-0 ${
            isLight ? "border-[#eaecf0]" : "border-[#2a2d33]"
          }`}
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search threads or Ethiopian laws..."
              className={`flex-1 bg-transparent text-[15px] outline-none ${
                isLight
                  ? "text-[#111827] placeholder:text-[#94a3b8]"
                  : "text-white placeholder:text-[#6e7681]"
              }`}
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close search"
              className={`p-1 rounded-lg cursor-pointer transition-colors ${
                isLight
                  ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                  : "text-[#8b949e] hover:bg-[#26292f] hover:text-white"
              }`}
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                ["all", "All"],
                ["threads", "Threads"],
                ["laws", "Laws"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilter(val)}
                className={`px-3 py-1 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors ${
                  filter === val
                    ? isLight
                      ? "bg-[#e5e7eb] text-[#111827]"
                      : "bg-[#2e3239] text-white"
                    : isLight
                    ? "text-[#64748b] hover:bg-[#f3f4f6] hover:text-[#111827]"
                    : "text-[#9ca3af] hover:bg-[#24272d] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Results Body */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          {filteredSessions.length > 0 && (
            <div>
              <p
                className={`px-2.5 mb-1.5 text-[11.5px] font-medium ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                Recents
              </p>
              <div className="space-y-1">
                {filteredSessions.map((s) => (
                  <button
                    key={s.session_id}
                    type="button"
                    onClick={() => navigateAndClose(`/research/${s.session_id}`)}
                    className={`group w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-[14px] cursor-pointer transition-colors ${
                      isLight
                        ? "text-[#1f2937] hover:bg-[#f3f4f6]"
                        : "text-[#d1d5db] hover:bg-[#26292f] hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {s.is_pinned ? (
                        <Pin className="size-4 shrink-0 text-[#0d9488]" />
                      ) : (
                        <MessageCircle className="size-4 shrink-0 opacity-60" />
                      )}
                      <span className="truncate">{s.title}</span>
                    </div>
                    <CornerDownLeft className="size-3.5 shrink-0 opacity-0 group-hover:opacity-60 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredLaws.length > 0 && (
            <div>
              <p
                className={`px-2.5 mb-1.5 text-[11.5px] font-medium ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                Ethiopian Laws
              </p>
              <div className="space-y-1">
                {filteredLaws.map((doc) => {
                  const title = doc.title_en || doc.title_am || doc.doc_code;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => openLawInResearch(doc)}
                      className={`group w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-[14px] cursor-pointer transition-colors ${
                        isLight
                          ? "text-[#1f2937] hover:bg-[#f3f4f6]"
                          : "text-[#d1d5db] hover:bg-[#26292f] hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {doc.hierarchy_level === 5 ? (
                          <Scale className="size-4 shrink-0 text-[#0d9488]" />
                        ) : (
                          <BookOpen className="size-4 shrink-0 text-[#0d9488]" />
                        )}
                        <span className="truncate">{title}</span>
                      </div>
                      <span className="text-[11px] opacity-60 shrink-0">
                        Attach
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {query.trim() &&
            filteredSessions.length === 0 &&
            filteredLaws.length === 0 && (
              <p
                className={`px-3 py-6 text-center text-[13.5px] ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                No matching threads or laws found.
              </p>
            )}

          {/* Actions Section */}
          <div>
            <p
              className={`px-2.5 mb-1.5 text-[11.5px] font-medium ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Actions
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => navigateAndClose("/research")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[14px] cursor-pointer transition-colors ${
                  isLight
                    ? "text-[#1f2937] hover:bg-[#f3f4f6]"
                    : "text-[#d1d5db] hover:bg-[#26292f] hover:text-white"
                }`}
              >
                <Plus className="size-4 shrink-0 opacity-70" />
                <span>New research</span>
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose("/library")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[14px] cursor-pointer transition-colors ${
                  isLight
                    ? "text-[#1f2937] hover:bg-[#f3f4f6]"
                    : "text-[#d1d5db] hover:bg-[#26292f] hover:text-white"
                }`}
              >
                <Library className="size-4 shrink-0 opacity-70" />
                <span>Browse Ethiopian Legal Library</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Keyboard Hints Footer (Claude Dialog Pattern) */}
        <div
          className={`px-4 py-2.5 border-t flex items-center justify-between text-[11.5px] shrink-0 ${
            isLight
              ? "border-[#eaecf0] bg-[#f8fafc] text-[#64748b]"
              : "border-[#2a2d33] bg-[#141619] text-[#8b949e]"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span>Close</span>
              <kbd
                className={`px-1.5 py-0.5 rounded text-[10.5px] font-mono border ${
                  isLight
                    ? "bg-white border-[#d1d5db]"
                    : "bg-[#22252a] border-[#363a42]"
                }`}
              >
                Esc
              </kbd>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5">
            <span>Open anywhere</span>
            <kbd
              className={`px-1.5 py-0.5 rounded text-[10.5px] font-mono border ${
                isLight
                  ? "bg-white border-[#d1d5db]"
                  : "bg-[#22252a] border-[#363a42]"
              }`}
            >
              Ctrl K
            </kbd>
          </span>
        </div>
      </div>
    </div>
  );
}
