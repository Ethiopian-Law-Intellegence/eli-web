"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  MessageSquareText,
  Loader2,
  FolderTree,
  ChevronRight,
  ChevronDown,
  Scale,
  FileText,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  fetchCorpusDocuments,
  fetchLegalTopics,
  fetchResearchHistory,
  fetchTopicPassages,
  type CorpusDocumentItem,
  type LegalTopicItem,
  type ResearchHistoryItem,
  type TopicPassageItem,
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
  const [activeTab, setActiveTab] = useState<"corpus" | "topics" | "sessions">(
    "corpus"
  );
  const [levelFilter, setLevelFilter] = useState<number | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [documents, setDocuments] = useState<CorpusDocumentItem[]>([]);
  const [topics, setTopics] = useState<LegalTopicItem[]>([]);
  const [sessions, setSessions] = useState<ResearchHistoryItem[]>([]);
  const [expandedRoots, setExpandedRoots] = useState<Record<string, boolean>>({});
  const [selectedTopic, setSelectedTopic] = useState<LegalTopicItem | null>(null);
  const [topicPassages, setTopicPassages] = useState<TopicPassageItem[]>([]);
  const [loadingTopicPassages, setLoadingTopicPassages] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isLight = resolvedTheme === "light";

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchCorpusDocuments(),
      fetchLegalTopics(),
      fetchResearchHistory(50),
    ])
      .then(([docs, topicList, hist]) => {
        if (cancelled) return;
        setDocuments(docs);
        setTopics(topicList);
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

  const handleSelectTopic = (topic: LegalTopicItem) => {
    setSelectedTopic(topic);
    setLoadingTopicPassages(true);
    fetchTopicPassages(topic.code, undefined, 60)
      .then((rows) => {
        setTopicPassages(rows);
        setLoadingTopicPassages(false);
      })
      .catch(() => {
        setTopicPassages([]);
        setLoadingTopicPassages(false);
      });
  };

  const toggleRoot = (code: string) => {
    setExpandedRoots((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const { rootTopics, childrenByParent } = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const byParent = new Map<string, LegalTopicItem[]>();
    const roots: LegalTopicItem[] = [];
    for (const t of topics) {
      if (!t.parent_code) {
        roots.push(t);
      } else {
        const list = byParent.get(t.parent_code) ?? [];
        list.push(t);
        byParent.set(t.parent_code, list);
      }
    }
    if (!q) return { rootTopics: roots, childrenByParent: byParent };
    const matches = (t: LegalTopicItem) =>
      t.name_en.toLowerCase().includes(q) ||
      t.name_am.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q);
    const filteredRoots = roots.filter(
      (r) => matches(r) || (byParent.get(r.code) ?? []).some(matches)
    );
    return { rootTopics: filteredRoots, childrenByParent: byParent };
  }, [topics, searchTerm]);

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
    <div className="w-full max-w-[1040px] pt-2 pb-12 px-4 sm:px-8 lg:px-10">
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
          Court Cassation decisions — organized by book and by legal topic.
        </p>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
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
            onClick={() => setActiveTab("topics")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13.5px] font-medium cursor-pointer transition-colors ${
              activeTab === "topics"
                ? "bg-[#0d9488] text-white"
                : isLight
                ? "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]"
                : "bg-[#1c1e20] text-[#9ca3af] hover:text-white"
            }`}
          >
            <FolderTree className="size-4" />
            <span>Browse by Topic ({topics.length})</span>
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
            placeholder="Filter laws, topics, or queries..."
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
              [5, "L5 Cassation Precedents"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setLevelFilter(val)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium border cursor-pointer transition-colors ${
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
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[#64748b]">
          <Loader2 className="size-4 animate-spin text-[#0d9488]" />
          <span>Loading live Ethiopian legal library...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : activeTab === "corpus" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className={`rounded-xl border p-4 transition-colors ${
                isLight
                  ? "bg-white border-[#e2e8f0] hover:border-[#0d9488]"
                  : "bg-[#16181a] border-[#232528] hover:border-[#2dd4bf]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#0d9488]/10 text-[#0d9488]">
                  {levelLabel(doc.hierarchy_level)}
                </span>
                <span
                  className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${
                    doc.keycite_signal === "RED"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : doc.keycite_signal === "YELLOW"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                  }`}
                >
                  {doc.legal_status}
                </span>
              </div>

              <h3
                className={`mt-2 text-[14.5px] font-semibold leading-snug ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                {doc.title_en || doc.title_am || doc.doc_code}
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

              <div
                className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-mono ${
                  isLight ? "text-[#64748b]" : "text-[#8b949e]"
                }`}
              >
                <span>{doc.jurisdiction_code}</span>
                {doc.official_number && <span>No. {doc.official_number}</span>}
                <span>{doc.passage_count} provisions</span>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === "topics" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Expandable Westlaw Topic Tree */}
          <div className="lg:col-span-5 space-y-2">
            {rootTopics.map((root) => {
              const children = childrenByParent.get(root.code) ?? [];
              const isOpen = !!expandedRoots[root.code] || searchTerm.trim().length > 0;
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
                        toggleRoot(root.code);
                        handleSelectTopic(root);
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
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full shrink-0 ${
                        isLight
                          ? "bg-[#f1f5f9] text-[#475569]"
                          : "bg-[#22262c] text-[#9ca3af]"
                      }`}
                    >
                      {root.total_count}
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
                              onClick={() => handleSelectTopic(child)}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-left text-[12.5px] cursor-pointer transition-colors ${
                                childActive
                                  ? "bg-[#0d9488] text-white"
                                  : isLight
                                  ? "text-[#334155] hover:bg-white"
                                  : "text-[#cbd5e1] hover:bg-[#1c1f24]"
                              }`}
                            >
                              <span className="truncate">{child.name_en}</span>
                              <span className="text-[11px] font-mono opacity-80 shrink-0">
                                {child.total_count}
                              </span>
                            </button>
                            {grandChildren.length > 0 && (
                              <div className="pl-4 mt-0.5 space-y-0.5">
                                {grandChildren.map((gc) => (
                                  <button
                                    key={gc.code}
                                    type="button"
                                    onClick={() => handleSelectTopic(gc)}
                                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1 rounded-md text-left text-[12px] cursor-pointer transition-colors ${
                                      selectedTopic?.code === gc.code
                                        ? "bg-[#0d9488] text-white"
                                        : isLight
                                        ? "text-[#475569] hover:bg-white"
                                        : "text-[#9ca3af] hover:bg-[#1c1f24]"
                                    }`}
                                  >
                                    <span className="truncate">{gc.name_en}</span>
                                    <span className="text-[10.5px] font-mono opacity-75 shrink-0">
                                      {gc.total_count}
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

          {/* Right: Matching Statutes & Cassation Precedents */}
          <div className="lg:col-span-7">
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
                  Select an Ethiopian legal topic on the left
                </p>
                <p className="text-[12.5px] mt-1">
                  View all related statutes, proclamations, and binding Federal
                  Supreme Court Cassation decisions together.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div
                  className={`rounded-xl border p-4 ${
                    isLight
                      ? "bg-white border-[#e2e8f0]"
                      : "bg-[#16181a] border-[#232528]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        className={`text-[16px] font-semibold ${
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
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#0d9488]/10 text-[#0d9488]">
                      {selectedTopic.code}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3 text-[12px] font-mono text-[#64748b]">
                    <span>{selectedTopic.statute_count} statutes</span>
                    <span>·</span>
                    <span>{selectedTopic.cassation_count} Cassation precedents</span>
                  </div>
                </div>

                {loadingTopicPassages ? (
                  <div className="flex items-center gap-2 py-8 text-sm text-[#64748b]">
                    <Loader2 className="size-4 animate-spin text-[#0d9488]" />
                    <span>Loading statutes and Cassation precedents...</span>
                  </div>
                ) : topicPassages.length === 0 ? (
                  <p className="text-sm text-[#64748b] py-6">
                    No indexed provisions tagged under this topic yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {topicPassages.map((p) => (
                      <div
                        key={p.passage_id}
                        className={`rounded-xl border p-3.5 ${
                          isLight
                            ? "bg-white border-[#e2e8f0]"
                            : "bg-[#16181a] border-[#232528]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 min-w-0">
                            {p.hierarchy_level === 5 ? (
                              <Scale className="size-3.5 text-[#0d9488] shrink-0" />
                            ) : (
                              <FileText className="size-3.5 text-[#0d9488] shrink-0" />
                            )}
                            <span
                              className={`text-[13.5px] font-semibold truncate ${
                                isLight ? "text-[#111827]" : "text-white"
                              }`}
                            >
                              {p.doc_title_en || p.doc_title_am || p.doc_code}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full border ${
                                p.verification_status === "VERIFIED"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : isLight
                                  ? "bg-slate-50 text-slate-600 border-slate-200"
                                  : "bg-[#1e2227] text-[#9ca3af] border-[#2a3038]"
                              }`}
                            >
                              {p.verification_status === "VERIFIED" ? (
                                <CheckCircle2 className="size-3" />
                              ) : (
                                <Clock className="size-3" />
                              )}
                              <span>
                                {p.verification_status === "VERIFIED"
                                  ? "Verified"
                                  : "Unverified"}
                              </span>
                            </span>
                            <span
                              className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${
                                p.keycite_signal === "RED"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : p.keycite_signal === "YELLOW"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {p.legal_status}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] font-mono ${
                            isLight ? "text-[#64748b]" : "text-[#8b949e]"
                          }`}
                        >
                          <span>
                            {p.cassation_file_number
                              ? `ሰ/መ/ቁ ${p.cassation_file_number}`
                              : p.article_number
                              ? `Art. ${p.article_number}`
                              : levelLabel(p.hierarchy_level)}
                          </span>
                          <span>{p.jurisdiction_code}</span>
                          {p.pdf_page_start != null && (
                            <span>
                              p. {p.pdf_page_start}
                              {p.pdf_page_end && p.pdf_page_end !== p.pdf_page_start
                                ? `–${p.pdf_page_end}`
                                : ""}
                            </span>
                          )}
                        </div>

                        {(p.heading_en || p.heading_am) && (
                          <p
                            className={`mt-1 text-[12.5px] line-clamp-2 ${
                              isLight ? "text-[#475569]" : "text-[#9ca3af]"
                            }`}
                          >
                            {p.heading_en || p.heading_am}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : filteredSessions.length === 0 ? (
        <p className="text-sm text-[#64748b] py-8">
          No research queries saved yet. Ask a legal question in Research to see
          it appear here.
        </p>
      ) : (
        <div className="space-y-2.5">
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
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`text-[14.5px] font-medium ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  {s.query_text}
                </p>
                {s.abstained && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                    Abstained
                  </span>
                )}
              </div>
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
