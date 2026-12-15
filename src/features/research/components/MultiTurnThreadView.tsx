"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, Share2 } from "lucide-react";
import { ShareResearchModal } from "@/features/research/components/ShareResearchModal";
import { CreditLimitCard } from "@/features/research/components/CreditLimitCard";
import { ResearchEmptyState } from "@/features/research/components/ResearchEmptyState";
import { ResearchInputBox } from "@/features/research/components/ResearchInputBox";
import { loadCorpusDocsOnce } from "@/features/research/components/LawPickerCommand";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getStoredJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";
import { getStoredResponseLanguage } from "@/features/settings/hooks/useResponseLanguage";
import {
  buildActiveBranch,
  getParentKey,
  type BranchableNode,
} from "@/features/research/lib/conversationTree";
import {
  LiveResearchView,
  EvidenceSplitPanel,
  type SelectedEvidence,
} from "@/features/research/components/LiveResearchView";
import {
  clearPendingNewSession,
  consumePendingResearchDraft,
  fetchCreditWallet,
  fetchSessionShare,
  setPendingNewSession,
  streamResearchAnswer,
  undoSessionTurns,
  type CorpusDocumentItem,
  type CreditWalletSummary,
  type LegalAnswer,
  type ResearchMode,
  type RetrievedPassage,
  type SavedResearchDetail,
  type SessionTurnDetail,
  type SharedResearchLinkItem,
  type StreamPlanPayload,
  type StreamStatusPayload,
} from "@/lib/eli-api";

export interface ThreadTurn extends BranchableNode {
  localId: string;
  queryId?: string | null;
  parentQueryId?: string | null;
  query: string;
  attachedDocCodes?: string[];
  isStreaming: boolean;
  statusStep: StreamStatusPayload | null;
  plan: StreamPlanPayload | null;
  authorities: RetrievedPassage[];
  retrievalMs: number | null;
  streamedText?: string;
  answer: LegalAnswer | SavedResearchDetail | SessionTurnDetail | null;
  error: string | null;
}

const EMPTY_TURNS: ThreadTurn[] = [];

interface MultiTurnThreadViewProps {
  initialSessionId?: string | null;
  initialTurns?: ThreadTurn[];
  autoStartQuery?: string | null;
  autoStartMode?: ResearchMode;
  autoStartDocCodes?: string[];
  resolvedTheme?: "dark" | "light";
  onResetToNew?: () => void;
}

function generateClientUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function MultiTurnThreadView({
  initialSessionId = null,
  initialTurns = EMPTY_TURNS,
  autoStartQuery = null,
  autoStartMode = "auto",
  autoStartDocCodes,
  resolvedTheme = "light",
  onResetToNew,
}: MultiTurnThreadViewProps) {
  const router = useRouter();
  const {
    authenticated,
    guestFreeTurns,
    guestTurnsUsed,
    openLoginModal,
    recordGuestTurn,
  } = useAuth();
  const isLight = resolvedTheme === "light";
  const [sessionId, setSessionId] = useState<string | null>(initialSessionId);
  const [turns, setTurns] = useState<ThreadTurn[]>(initialTurns);
  const [activeChildByParent, setActiveChildByParent] = useState<
    Record<string, string>
  >({});
  const [inputQuery, setInputQuery] = useState("");
  const [attachedDocs, setAttachedDocs] = useState<CorpusDocumentItem[]>([]);
  const [mode, setMode] = useState<ResearchMode>(autoStartMode);
  const [shareOpen, setShareOpen] = useState(false);
  const [activeShare, setActiveShare] = useState<SharedResearchLinkItem | null>(
    null
  );
  const [creditWallet, setCreditWallet] = useState<CreditWalletSummary | null>(
    null
  );

  useEffect(() => {
    if (!authenticated) {
      setCreditWallet(null);
      return;
    }
    let cancelled = false;
    const refresh = () => {
      fetchCreditWallet().then((w) => {
        if (!cancelled) setCreditWallet(w);
      });
    };
    refresh();
    window.addEventListener("seber-credits-updated", refresh);
    window.addEventListener("eli-history-updated", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("seber-credits-updated", refresh);
      window.removeEventListener("eli-history-updated", refresh);
    };
  }, [authenticated]);

  const creditBlockVariant: "out_of_credits" | "deep_needs_more" | null =
    authenticated && creditWallet && creditWallet.credits_enabled
      ? creditWallet.total_credits < creditWallet.cost_fast_query
        ? "out_of_credits"
        : mode === "deep" && creditWallet.total_credits < creditWallet.cost_deep_query
        ? "deep_needs_more"
        : null
      : null;

  useEffect(() => {
    if (!sessionId) {
      setActiveShare(null);
      return;
    }
    let cancelled = false;
    fetchSessionShare(sessionId)
      .then((item) => {
        if (!cancelled) setActiveShare(item);
      })
      .catch(() => {
        if (!cancelled) setActiveShare(null);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const hasNewerTurns = useMemo(() => {
    if (!activeShare) return false;
    const sharedAt = new Date(activeShare.updated_at).getTime();
    return turns.some((t) => {
      const created =
        t.answer && "created_at" in t.answer && t.answer.created_at
          ? new Date(t.answer.created_at).getTime()
          : 0;
      return created > sharedAt + 1000;
    });
  }, [activeShare, turns]);

  const activeBranch = useMemo(
    () => buildActiveBranch(turns, activeChildByParent),
    [turns, activeChildByParent]
  );
  const [selectedEvidence, setSelectedEvidence] =
    useState<SelectedEvidence | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const autoStartedRef = useRef(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const handleThreadScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 140);
  }, []);

  const isAnyStreaming = turns.some((t) => t.isStreaming);

  const updateTurn = useCallback(
    (localId: string, updater: (prev: ThreadTurn) => ThreadTurn) => {
      setTurns((prev) =>
        prev.map((t) => (t.localId === localId ? updater(t) : t))
      );
    },
    []
  );

  const runStreamTurn = useCallback(
    async (
      rawQuery: string,
      targetSessionId: string,
      targetMode: ResearchMode,
      targetDocCodes?: string[],
      branchOptions?: {
        parentQueryId?: string | null;
        isRootBranch?: boolean;
      }
    ) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const resolvedParentId = branchOptions?.isRootBranch
        ? null
        : branchOptions?.parentQueryId ?? null;
      const parentKey = getParentKey(resolvedParentId);
      const localId = `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newTurn: ThreadTurn = {
        localId,
        queryId: null,
        parentQueryId: resolvedParentId,
        query: trimmed,
        attachedDocCodes: targetDocCodes?.length ? targetDocCodes : undefined,
        isStreaming: true,
        statusStep: {
          phase: "planning",
          message:
            targetMode === "deep"
              ? "Deep Research: analyzing legal issues..."
              : "Searching Ethiopian statutes & Cassation precedents...",
        },
        plan: null,
        authorities: [],
        retrievalMs: null,
        streamedText: "",
        answer: null,
        error: null,
      };

      setInputQuery("");
      setAttachedDocs([]);
      setTurns((prev) => [...prev, newTurn]);
      setActiveChildByParent((prev) => ({ ...prev, [parentKey]: localId }));
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      });

      try {
        await streamResearchAnswer(
          trimmed,
          {
            onStatus: (payload) =>
              updateTurn(localId, (t) => ({ ...t, statusStep: payload })),
            onPlan: (payload) =>
              updateTurn(localId, (t) => ({ ...t, plan: payload })),
            onAuthorities: (payload) =>
              updateTurn(localId, (t) => ({
                ...t,
                authorities: payload.passages,
                retrievalMs: payload.timings_ms.total_ms,
              })),
            onDelta: (payload) =>
              updateTurn(localId, (t) => ({
                ...t,
                streamedText: (t.streamedText || "") + (payload.text || ""),
              })),
            onAnswer: (ans) =>
              updateTurn(localId, (t) => ({
                ...t,
                answer: ans,
                queryId: ans.query_id ?? t.queryId,
              })),
            onDone: ({ session_id, query_id }) => {
              clearPendingNewSession(targetSessionId);
              updateTurn(localId, (t) => ({
                ...t,
                isStreaming: false,
                queryId: query_id ?? t.queryId,
              }));
              if (query_id) {
                setActiveChildByParent((prev) => ({
                  ...prev,
                  [parentKey]: query_id,
                }));
              }
              if (session_id) {
                setSessionId(session_id);
              }
              window.dispatchEvent(new Event("eli-history-updated"));
            },
            onError: (msg) => {
              clearPendingNewSession(targetSessionId);
              updateTurn(localId, (t) => ({
                ...t,
                error: msg,
                isStreaming: false,
              }));
            },
          },
          {
            sessionId: targetSessionId,
            parentQueryId: resolvedParentId,
            isRootBranch: branchOptions?.isRootBranch,
            mode: targetMode,
            docCodes: targetDocCodes,
            jurisdictionCodes: [getStoredJurisdiction()],
            responseLanguage: getStoredResponseLanguage(),
            signal: controller.signal,
          }
        );
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          updateTurn(localId, (t) => ({
            ...t,
            error: (err as Error)?.message || "Unable to reach Seber AI API.",
            isStreaming: false,
          }));
        }
      }
    },
    [updateTurn]
  );

  // Auto-start stream immediately on frame 0 when arriving from /research welcome page
  useEffect(() => {
    if (autoStartQuery && initialSessionId && !autoStartedRef.current) {
      autoStartedRef.current = true;
      runStreamTurn(autoStartQuery, initialSessionId, autoStartMode, autoStartDocCodes);
    }
  }, [autoStartQuery, autoStartMode, autoStartDocCodes, initialSessionId, runStreamTurn]);

  // Prefill prompt & attached law pills when arriving from Library "Ask Seber AI"
  // or from an external deep-link URL (?q=... / ?prompt=... & optional ?law=...)
  useEffect(() => {
    if (initialSessionId || autoStartQuery) return;
    const draft = consumePendingResearchDraft();
    if (draft) {
      if (draft.query) setInputQuery(draft.query);
      if (draft.attachedDocs?.length) setAttachedDocs(draft.attachedDocs);
      return;
    }

    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlPrompt = (params.get("q") || params.get("prompt") || "").trim();
    if (urlPrompt) {
      setInputQuery(urlPrompt.slice(0, 8000));
    }

    const rawLaws = params.get("law") || params.get("laws") || "";
    const lawCodes = rawLaws
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (lawCodes.length > 0) {
      const codeSet = new Set(lawCodes);
      loadCorpusDocsOnce()
        .then((allDocs) => {
          const matched = allDocs.filter((d) => codeSet.has(d.doc_code));
          if (matched.length > 0) setAttachedDocs(matched);
        })
        .catch(() => {});
    }
    if (urlPrompt || lawCodes.length > 0) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [initialSessionId, autoStartQuery]);

  const handleSend = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    // Try-First guest limit (default 3 free questions before prompting sign-in)
    if (!authenticated && guestTurnsUsed >= guestFreeTurns) {
      openLoginModal(
        `You've used your ${guestFreeTurns} free questions. Sign in to keep researching and save your work.`
      );
      return;
    }
    if (creditBlockVariant) {
      return;
    }

    const docCodes =
      attachedDocs.length > 0
        ? attachedDocs.map((d) => d.doc_code)
        : undefined;

    // On /research (no session yet): hand off cleanly via real Next.js App Router navigation!
    if (!sessionId) {
      const newSid = generateClientUuid();
      if (!authenticated) {
        recordGuestTurn(newSid);
      }
      setPendingNewSession(newSid, { query: trimmed, mode, docCodes });
      router.push(`/research/${newSid}`);
      return;
    }

    if (!authenticated) {
      recordGuestTurn(sessionId);
    }
    const lastActiveNode = activeBranch[activeBranch.length - 1]?.node;
    const parentQueryId =
      lastActiveNode?.queryId ?? lastActiveNode?.answer?.query_id ?? null;
    runStreamTurn(trimmed, sessionId, mode, docCodes, {
      parentQueryId,
      isRootBranch: parentQueryId == null,
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setTurns((prev) =>
      prev.map((t) => (t.isStreaming ? { ...t, isStreaming: false } : t))
    );
  };

  const handleRetryTurn = (target: ThreadTurn) => {
    if (!authenticated && guestTurnsUsed >= guestFreeTurns) {
      openLoginModal(
        `You've used your ${guestFreeTurns} free questions. Sign in to keep researching.`
      );
      return;
    }
    const retryDocCodes =
      target.attachedDocCodes?.length
        ? target.attachedDocCodes
        : target.answer?.attached_doc_codes;
    const parentQueryId = target.parentQueryId ?? null;
    const targetSid = sessionId ?? generateClientUuid();
    if (!authenticated) recordGuestTurn(targetSid);
    setSelectedEvidence(null);
    runStreamTurn(target.query, targetSid, mode, retryDocCodes, {
      parentQueryId,
      isRootBranch: parentQueryId == null,
    });
  };

  const handleEditTurn = (
    target: ThreadTurn,
    newQuery: string,
    newDocCodes: string[]
  ) => {
    if (!authenticated && guestTurnsUsed >= guestFreeTurns) {
      openLoginModal(
        `You've used your ${guestFreeTurns} free questions. Sign in to keep researching.`
      );
      return;
    }
    const parentQueryId = target.parentQueryId ?? null;
    const targetSid = sessionId ?? generateClientUuid();
    if (!authenticated) recordGuestTurn(targetSid);
    setSelectedEvidence(null);
    runStreamTurn(
      newQuery,
      targetSid,
      mode,
      newDocCodes.length > 0 ? newDocCodes : undefined,
      {
        parentQueryId,
        isRootBranch: parentQueryId == null,
      }
    );
  };

  const handleSelectVersion = (parentKey: string, targetId: string) => {
    setSelectedEvidence(null);
    setActiveChildByParent((prev) => ({ ...prev, [parentKey]: targetId }));
  };

  const handleNewResearch = () => {
    abortRef.current?.abort();
    if (onResetToNew) {
      onResetToNew();
    } else {
      router.push("/research");
    }
  };

  if (turns.length === 0 && !autoStartQuery) {
    return (
      <div
        className={`flex-1 overflow-y-auto no-scrollbar px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center h-full min-h-0 ${
          isLight ? "bg-white" : "bg-[#101214]"
        }`}
      >
        <div className="w-full max-w-[740px] my-auto">
          <ResearchEmptyState
            inputQuery={inputQuery}
            onInputChange={setInputQuery}
            onSubmit={() => handleSend(inputQuery)}
            onSelectQuery={(q) => handleSend(q)}
            mode={mode}
            onModeChange={setMode}
            attachedDocs={attachedDocs}
            onAttachedDocsChange={setAttachedDocs}
            creditBlockVariant={creditBlockVariant}
            creditResetDateIso={creditWallet?.free_reset_at ?? null}
            onSwitchToFast={() => setMode("fast")}
            resolvedTheme={resolvedTheme}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`relative flex-col h-full overflow-hidden transition-all duration-200 ${
          selectedEvidence ? "hidden lg:flex lg:w-1/2" : "flex w-full"
        } ${isLight ? "bg-white" : "bg-[#101214]"}`}
      >
        {turns.length >= 1 && sessionId && (
          <div className="max-w-[760px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              disabled={isAnyStreaming}
              title={
                activeShare
                  ? "This research is shared by link. Click to manage or stop sharing."
                  : "Share this research by link"
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                activeShare
                  ? isLight
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-50"
                    : "border-emerald-800/70 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-950/70"
                  : isLight
                    ? "border-[#e2e8f0] text-[#334155] hover:bg-[#f8fafc] hover:text-[#111827]"
                    : "border-[#26292e] text-[#cbd5e1] hover:bg-[#1e2126] hover:text-white"
              }`}
            >
              {activeShare ? (
                <span className="size-1.5 rounded-full bg-emerald-500" />
              ) : (
                <Share2 className="size-3" />
              )}
              <span>{activeShare ? "Shared" : "Share"}</span>
            </button>
          </div>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={handleThreadScroll}
          className="flex-1 overflow-y-auto no-scrollbar px-3.5 sm:px-6 lg:px-8 py-2"
        >
          <div className="space-y-8 pb-24">
            {activeBranch.map((branchItem, idx) => {
              const turn = branchItem.node;
              return (
                <div
                  key={turn.localId}
                  className={
                    idx > 0
                      ? `pt-6 border-t ${
                          isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
                        }`
                      : ""
                  }
                >
                  <LiveResearchView
                    query={turn.query}
                    attachedDocCodes={
                      turn.attachedDocCodes ?? turn.answer?.attached_doc_codes
                    }
                    isStreaming={turn.isStreaming}
                    statusStep={turn.statusStep}
                    plan={turn.plan}
                    streamedAuthorities={turn.authorities}
                    retrievalMs={turn.retrievalMs}
                    streamedText={turn.streamedText}
                    answer={turn.answer}
                    error={turn.error}
                    onNewResearch={handleNewResearch}
                    onSelectEvidence={setSelectedEvidence}
                    versionInfo={{
                      siblingIndex: branchItem.siblingIndex,
                      siblingCount: branchItem.siblingCount,
                      prevSiblingId: branchItem.prevSiblingId,
                      nextSiblingId: branchItem.nextSiblingId,
                      onSelectVersion: (targetId) =>
                        handleSelectVersion(branchItem.parentKey, targetId),
                    }}
                    onRetry={() => handleRetryTurn(turn)}
                    onEditSubmit={(newQuery, newDocCodes) =>
                      handleEditTurn(turn, newQuery, newDocCodes)
                    }
                    resolvedTheme={resolvedTheme}
                  />
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        </div>

        <div
          className={`relative shrink-0 px-3 sm:px-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2 bg-gradient-to-t ${
            isLight
              ? "from-white via-white/95 to-transparent"
              : "from-[#101214] via-[#101214]/95 to-transparent"
          }`}
        >
          {showScrollDown && (
            <button
              type="button"
              onClick={() =>
                bottomRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              aria-label="Scroll to bottom"
              className={`absolute -top-11 left-1/2 -translate-x-1/2 size-9 rounded-full border shadow-md flex items-center justify-center cursor-pointer transition-all ${
                isLight
                  ? "bg-white border-[#e2e8f0] text-[#374151] hover:bg-[#f8fafc]"
                  : "bg-[#1f2228] border-[#30363d] text-[#e6edf3] hover:bg-[#282c34]"
              }`}
            >
              <ArrowDown className="size-4" />
            </button>
          )}
          {!authenticated && guestTurnsUsed >= guestFreeTurns && !isAnyStreaming ? (
            <div className="w-full max-w-[740px] mx-auto">
              <div
                className={`rounded-2xl border px-4 py-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                  isLight
                    ? "bg-[#f8f9fa] border-[#e2e5ea] text-[#111827]"
                    : "bg-[#16181b] border-[#272a2f] text-[#e6edf3]"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold tracking-tight">
                    Sign in to keep researching
                  </p>
                  <p
                    className={`mt-0.5 text-[13px] leading-relaxed ${
                      isLight ? "text-[#64748b]" : "text-[#9ca3af]"
                    }`}
                  >
                    You&apos;ve used your {guestFreeTurns} free questions. Sign in to
                    continue this conversation and save your research. It&apos;s free.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openLoginModal(
                      `You've used your ${guestFreeTurns} free questions. Sign in to continue this conversation.`
                    )
                  }
                  className={`shrink-0 inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer ${
                    isLight
                      ? "bg-[#111827] hover:bg-[#1f2937] text-white"
                      : "bg-white hover:bg-[#e5e7eb] text-[#111827]"
                  }`}
                >
                  Sign in
                </button>
              </div>
            </div>
          ) : creditBlockVariant && !isAnyStreaming ? (
            <CreditLimitCard
              variant={creditBlockVariant}
              resetDateIso={creditWallet?.free_reset_at ?? null}
              onSwitchToFast={() => setMode("fast")}
              resolvedTheme={resolvedTheme}
            />
          ) : (
            <ResearchInputBox
              value={inputQuery}
              onChange={setInputQuery}
              onSubmit={() => handleSend(inputQuery)}
              onStop={handleStop}
              isStreaming={isAnyStreaming}
              mode={mode}
              onModeChange={setMode}
              attachedDocs={attachedDocs}
              onAttachedDocsChange={setAttachedDocs}
              placeholder="Ask a follow-up question or type @ to attach a law..."
              resolvedTheme={resolvedTheme}
            />
          )}
        </div>
      </div>

      {selectedEvidence && (
        <EvidenceSplitPanel
          evidence={selectedEvidence}
          onClose={() => setSelectedEvidence(null)}
          resolvedTheme={resolvedTheme}
        />
      )}

      {sessionId && (
        <ShareResearchModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          sessionId={sessionId}
          activeShare={activeShare}
          hasNewerTurns={hasNewerTurns}
          onShareChange={setActiveShare}
          isLight={isLight}
        />
      )}
    </>
  );
}