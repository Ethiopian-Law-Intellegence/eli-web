"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  fetchCorpusDocuments,
  fetchLegalTopics,
  fetchTopicPassages,
  fetchPassageDetail,
  setPendingResearchDraft,
  type CorpusDocumentItem,
  type LegalTopicItem,
  type TopicPassageItem,
  type PassageDetail,
} from "@/lib/eli-api";
import {
  isFederalJurisdiction,
  matchRegionCode,
  type LibraryTab,
  type LevelFilter,
  type TopicSourceFilter,
} from "../lib/libraryFormatters";
import { useDefaultJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";

export const PASSAGES_PAGE_SIZE = 25;

export interface CategoryCounts {
  all: number;
  constitution: number;
  statutes: number;
  regulations: number;
  directives: number;
  cassation: number;
}

export function useLegalLibrary() {
  const router = useRouter();
  const { defaultJurisdiction } = useDefaultJurisdiction();

  const [activeTab, setActiveTab] = useState<LibraryTab>("laws");
  const [selectedJurisdiction, setSelectedJurisdiction] =
    useState<string>(defaultJurisdiction);

  useEffect(() => {
    setSelectedJurisdiction(defaultJurisdiction);
  }, [defaultJurisdiction]);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [topicSourceFilter, setTopicSourceFilterState] =
    useState<TopicSourceFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [documents, setDocuments] = useState<CorpusDocumentItem[]>([]);
  const [topics, setTopics] = useState<LegalTopicItem[]>([]);
  const [expandedRoots, setExpandedRoots] = useState<Record<string, boolean>>({});
  const [selectedTopic, setSelectedTopic] = useState<LegalTopicItem | null>(null);

  // Server-side paginated topic passages state
  const [topicPassages, setTopicPassages] = useState<TopicPassageItem[]>([]);
  const [loadingTopicPassages, setLoadingTopicPassages] = useState(false);
  const [loadingMoreTopicPassages, setLoadingMoreTopicPassages] = useState(false);
  const [hasMoreTopicPassages, setHasMoreTopicPassages] = useState(false);

  const [activeDocument, setActiveDocument] =
    useState<CorpusDocumentItem | null>(null);
  const [activePassage, setActivePassage] = useState<PassageDetail | null>(null);
  const [loadingPassage, setLoadingPassage] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const topicReqIdRef = useRef(0);
  const passageReqIdRef = useRef(0);

  // Initial load: documents + default FDRE topics (single parallel fetch)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchCorpusDocuments(), fetchLegalTopics("FDRE")])
      .then(([docs, topicList]) => {
        if (cancelled) return;
        setDocuments(docs);
        setTopics(topicList);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load the Ethiopian Legal Library."
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-fetch topic counts when jurisdiction changes after initial mount
  const isInitialJurisdictionRef = useRef(true);
  useEffect(() => {
    if (isInitialJurisdictionRef.current) {
      isInitialJurisdictionRef.current = false;
      return;
    }
    let cancelled = false;
    fetchLegalTopics(selectedJurisdiction || "FDRE")
      .then((topicList) => {
        if (!cancelled) setTopics(topicList);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedJurisdiction]);

  const fetchPassagePage = useCallback(
    (
      topic: LegalTopicItem,
      sourceFilter: TopicSourceFilter,
      offset: number,
      append: boolean
    ) => {
      const reqId = ++topicReqIdRef.current;
      if (append) {
        setLoadingMoreTopicPassages(true);
      } else {
        setLoadingTopicPassages(true);
        setTopicPassages([]);
        setHasMoreTopicPassages(false);
      }

      const apiSource = sourceFilter === "all" ? undefined : sourceFilter;
      fetchTopicPassages(
        topic.code,
        selectedJurisdiction || "FDRE",
        PASSAGES_PAGE_SIZE,
        offset,
        apiSource
      )
        .then((rows) => {
          if (topicReqIdRef.current !== reqId) return;
          setTopicPassages((prev) => {
            if (!append) return rows;
            const seen = new Set(prev.map((item) => item.passage_id));
            const uniqueNew = rows.filter((item) => !seen.has(item.passage_id));
            return [...prev, ...uniqueNew];
          });
          setHasMoreTopicPassages(rows.length === PASSAGES_PAGE_SIZE);
          setLoadingTopicPassages(false);
          setLoadingMoreTopicPassages(false);
        })
        .catch(() => {
          if (topicReqIdRef.current !== reqId) return;
          if (!append) setTopicPassages([]);
          setHasMoreTopicPassages(false);
          setLoadingTopicPassages(false);
          setLoadingMoreTopicPassages(false);
        });
    },
    [selectedJurisdiction]
  );

  const handleJurisdictionChange = useCallback((jurisdiction: string) => {
    topicReqIdRef.current += 1;
    setSelectedJurisdiction(jurisdiction);
    setSelectedTopic(null);
    setTopicPassages([]);
    setHasMoreTopicPassages(false);
    setLoadingTopicPassages(false);
    setLoadingMoreTopicPassages(false);
  }, []);

  const askEli = useCallback(
    (prompt: string, docCodes?: string[]) => {
      const attachedDocs = docCodes?.length
        ? documents.filter((d) => docCodes.includes(d.doc_code))
        : [];
      setPendingResearchDraft({
        query: prompt,
        attachedDocs,
      });
      router.push("/research");
    },
    [documents, router]
  );

  const selectTopic = useCallback(
    (topic: LegalTopicItem) => {
      setSelectedTopic(topic);
      setTopicSourceFilterState("all");
      fetchPassagePage(topic, "all", 0, false);
    },
    [fetchPassagePage]
  );

  const setTopicSourceFilter = useCallback(
    (filter: TopicSourceFilter) => {
      setTopicSourceFilterState(filter);
      if (selectedTopic) {
        fetchPassagePage(selectedTopic, filter, 0, false);
      }
    },
    [selectedTopic, fetchPassagePage]
  );

  const loadMoreTopicPassages = useCallback(() => {
    if (
      !selectedTopic ||
      !hasMoreTopicPassages ||
      loadingTopicPassages ||
      loadingMoreTopicPassages
    ) {
      return;
    }
    fetchPassagePage(
      selectedTopic,
      topicSourceFilter,
      topicPassages.length,
      true
    );
  }, [
    selectedTopic,
    hasMoreTopicPassages,
    loadingTopicPassages,
    loadingMoreTopicPassages,
    topicSourceFilter,
    topicPassages.length,
    fetchPassagePage,
  ]);

  const toggleRoot = useCallback((code: string) => {
    setExpandedRoots((prev) => ({ ...prev, [code]: !prev[code] }));
  }, []);

  const clearSelectedTopic = useCallback(() => {
    setSelectedTopic(null);
  }, []);

  const openDocument = useCallback((doc: CorpusDocumentItem) => {
    passageReqIdRef.current += 1;
    setActivePassage(null);
    setLoadingPassage(false);
    setActiveDocument(doc);
  }, []);

  const openPassage = useCallback((passageId: string) => {
    const reqId = ++passageReqIdRef.current;
    setActiveDocument(null);
    setLoadingPassage(true);
    setActivePassage(null);
    fetchPassageDetail(passageId)
      .then((detail) => {
        if (passageReqIdRef.current !== reqId) return;
        setActivePassage(detail);
        setLoadingPassage(false);
      })
      .catch(() => {
        if (passageReqIdRef.current !== reqId) return;
        setLoadingPassage(false);
      });
  }, []);

  const closeViewer = useCallback(() => {
    passageReqIdRef.current += 1;
    setActiveDocument(null);
    setActivePassage(null);
    setLoadingPassage(false);
  }, []);

  const { federalCount, regionCounts } = useMemo(() => {
    let federal = 0;
    const byRegion = new Map<string, number>();
    for (const d of documents) {
      if (isFederalJurisdiction(d.jurisdiction_code)) {
        federal += 1;
      } else {
        const rCode = matchRegionCode(d.jurisdiction_code);
        if (rCode) {
          byRegion.set(rCode, (byRegion.get(rCode) ?? 0) + 1);
        }
      }
    }
    return { federalCount: federal, regionCounts: byRegion };
  }, [documents]);

  const jurisdictionScopedDocs = useMemo(() => {
    return documents.filter((doc) => {
      if (selectedJurisdiction === "FDRE") {
        return isFederalJurisdiction(doc.jurisdiction_code);
      }
      return matchRegionCode(doc.jurisdiction_code) === selectedJurisdiction;
    });
  }, [documents, selectedJurisdiction]);

  const categoryCounts: CategoryCounts = useMemo(() => {
    let constitution = 0;
    let statutes = 0;
    let regulations = 0;
    let directives = 0;
    let cassation = 0;
    for (const d of jurisdictionScopedDocs) {
      if (d.hierarchy_level === 1) constitution += 1;
      else if (d.hierarchy_level === 2) statutes += 1;
      else if (d.hierarchy_level === 3) regulations += 1;
      else if (d.hierarchy_level === 4) directives += 1;
      else if (d.hierarchy_level === 5) cassation += 1;
    }
    return {
      all: jurisdictionScopedDocs.length,
      constitution,
      statutes,
      regulations,
      directives,
      cassation,
    };
  }, [jurisdictionScopedDocs]);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return jurisdictionScopedDocs.filter((doc) => {
      if (levelFilter !== "all" && doc.hierarchy_level !== levelFilter) return false;
      if (!q) return true;
      return (
        (doc.title_en || "").toLowerCase().includes(q) ||
        (doc.title_am || "").toLowerCase().includes(q) ||
        (doc.official_number || "").toLowerCase().includes(q)
      );
    });
  }, [jurisdictionScopedDocs, levelFilter, searchTerm]);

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
      t.name_am.toLowerCase().includes(q);
    const filteredRoots = roots.filter(
      (r) => matches(r) || (byParent.get(r.code) ?? []).some(matches)
    );
    return { rootTopics: filteredRoots, childrenByParent: byParent };
  }, [topics, searchTerm]);

  return {
    // Tabs & filters
    activeTab,
    setActiveTab,
    selectedJurisdiction,
    handleJurisdictionChange,
    levelFilter,
    setLevelFilter,
    topicSourceFilter,
    setTopicSourceFilter,
    searchTerm,
    setSearchTerm,

    // Counts & derived lists
    lawsCount: jurisdictionScopedDocs.length,
    federalCount,
    regionCounts,
    categoryCounts,
    filteredDocs,
    rootTopics,
    childrenByParent,

    // Practice area exploration + infinite pagination
    expandedRoots,
    toggleRoot,
    selectedTopic,
    selectTopic,
    clearSelectedTopic,
    topicPassages,
    loadingTopicPassages,
    loadingMoreTopicPassages,
    hasMoreTopicPassages,
    loadMoreTopicPassages,

    // Split-pane PDF & text viewer
    activeDocument,
    openDocument,
    activePassage,
    loadingPassage,
    openPassage,
    closeViewer,
    isViewerOpen: Boolean(activeDocument || activePassage || loadingPassage),

    // Global status & actions
    totalDocsCount: documents.length,
    loading,
    error,
    askEli,
  };
}
