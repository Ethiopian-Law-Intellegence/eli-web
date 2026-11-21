"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, BookOpen, MessageSquareText, Loader2 } from "lucide-react";
import {
  fetchCorpusDocuments,
  fetchResearchHistory,
  type CorpusDocumentItem,
  type ResearchHistoryItem,
} from "@/lib/eli-api";

interface GazetteLibraryViewProps {
  resolvedTheme?: "dark" | "light";
}

function levelLabel(level: number): string {
  switch (level) {
    case 1:
      return "L1 Constitution";
    case 2:
      return "L2 Code / Proclamation";
    case 3:
      return "L3 Regulation";
    case 4:
      return "L4 Directive";
    case 5:
      return "L5 Cassation Precedent";
    default:
      return `L${level}`;
  }
}

export function GazetteLibraryView({
  resolvedTheme = "light",
}: GazetteLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<"corpus" | "sessions">("corpus");
  const [levelFilter, setLevelFilter] = useState<number | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [documents, setDocuments] = useState<CorpusDocumentItem[]>([]);
  const [sessions, setSessions] = useState<ResearchHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isLight = resolvedTheme === "light";

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchCorpusDocuments(), fetchResearchHistory(50)])
      .then(([docs, hist]) => {
        if (cancelled) return;
        setDocuments(docs);
        setSessions(hist);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError((err as Error)?.message || "Failed to load live library.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDocs = documents.filter((doc) => {
    if (levelFilter !== "all" && doc.hierarchy_level !== levelFilter) {
      return false;
    }
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.doc_code.toLowerCase().includes(q) ||
      (doc.title_en || "").toLowerCase().includes(q) ||
      (doc.title_am || "").toLowerCase().includes(q) ||
      (doc.official_number || "").toLowerCase().includes(q)
    );
  });

  const filteredSessions = sessions.filter((s) =>
    s.query_text.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="w-full max-w-[960px] pt-2 pb-12 px-4 sm:px-8 lg:px-10">
      <div className="mb-6">
        <h1
          className={`text-[26px] font-semibold tracking-tight ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          Ethiopian Legal Library
        </h1>
        <p
          className={`text-[14px] mt-1 ${
            isLight ? "text-[#64748b]" : "text-[#8b949e]"
          }`}
        >
          Verified Ethiopian statutes, codes, proclamations, and Federal Supreme
          Court Cassation decisions.
        </p>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("corpus")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13.5px] font-medium cursor-pointer transition-colors ${
              activeTab === "corpus"
                ? "bg-[#0d9488] text-white"
                : isLight
                ? "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]"
                : "bg-[#1c1e20] text-[#9ca3af] hover:text-white"
            }`}
          >
            <BookOpen className="size-4" />
            <span>Corpus Laws ({documents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sessions")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13.5px] font-medium cursor-pointer transition-colors ${
              activeTab === "sessions"
                ? "bg-[#0d9488] text-white"
                : isLight
                ? "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]"
                : "bg-[#1c1e20] text-[#9ca3af] hover:text-white"
            }`}
          >
            <MessageSquareText className="size-4" />
            <span>Research History ({sessions.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter laws, codes, or queries..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl border text-[13.5px] outline-none ${
              isLight
                ? "bg-white border-[#e2e8f0] text-[#111827] focus:border-[#0d9488]"
                : "bg-[#16181a] border-[#272a2e] text-white focus:border-[#2dd4bf]"
            }`}
          />
        </div>
      </div>

      {activeTab === "corpus" && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(
            [
              ["all", "All Levels"],
              [1, "L1 Constitution"],
              [2, "L2 Codes & Proclamations"],
              [5, "L5 Cassation Volumes"],
            ] as const
          ).map(([lvl, label]) => (
            <button
              key={String(lvl)}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1 rounded-full text-[12px] border cursor-pointer transition-colors ${
                levelFilter === lvl
                  ? "bg-[#0d9488] text-white border-[#0d9488]"
                  : isLight
                  ? "bg-[#f8f9fa] text-[#475569] border-[#e2e8f0] hover:bg-[#eef0f3]"
                  : "bg-[#16181a] text-[#9ca3af] border-[#272a2e] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[#64748b]">
          <Loader2 className="size-4 animate-spin text-[#0d9488]" />
          <span>Loading live Ethiopian legal corpus...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : activeTab === "corpus" ? (
        <div className="grid grid-cols-1 gap-2.5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className={`rounded-xl border p-4 transition-colors ${
                isLight
                  ? "bg-white border-[#e2e8f0] hover:border-[#cbd5e1]"
                  : "bg-[#16181a] border-[#232528] hover:border-[#374151]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className={`text-[14.5px] font-semibold ${
                      isLight ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    {doc.title_en || doc.doc_code}
                  </p>
                  {doc.title_am && (
                    <p
                      className={`text-[13.5px] mt-0.5 ${
                        isLight ? "text-[#475569]" : "text-[#9ca3af]"
                      }`}
                    >
                      {doc.title_am}
                    </p>
                  )}
                  <div
                    className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-mono ${
                      isLight ? "text-[#64748b]" : "text-[#8b949e]"
                    }`}
                  >
                    {doc.official_number && <span>{doc.official_number}</span>}
                    <span>{doc.passage_count} provisions</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                      isLight
                        ? "bg-[#f8f9fa] border-[#e2e8f0] text-[#334155]"
                        : "bg-[#1c1e20] border-[#272a2e] text-[#cbd5e1]"
                    }`}
                  >
                    {levelLabel(doc.hierarchy_level)}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#10b981]">
                    {doc.legal_status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <p className="py-12 text-sm text-[#64748b]">
          No saved research sessions yet. Ask a question on the Research page to
          persist it automatically.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {filteredSessions.map((s) => (
            <Link
              key={s.query_id}
              href={`/research/${s.query_id}`}
              className={`block rounded-xl border p-4 transition-colors ${
                isLight
                  ? "bg-white border-[#e2e8f0] hover:border-[#0d9488]"
                  : "bg-[#16181a] border-[#232528] hover:border-[#2dd4bf]"
              }`}
            >
              <p
                className={`text-[14.5px] font-medium ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                {s.query_text}
              </p>
              <div
                className={`mt-1.5 flex flex-wrap gap-x-3 text-[12px] font-mono ${
                  isLight ? "text-[#64748b]" : "text-[#8b949e]"
                }`}
              >
                <span>{s.citation_count} citations</span>
                <span>{new Date(s.created_at).toLocaleString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
