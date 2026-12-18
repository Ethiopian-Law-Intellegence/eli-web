"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/AuthContext";
import { loadCorpusDocsOnce } from "@/features/research/components/LawPickerCommand";
import {
  buildActiveBranch,
  getParentKey,
  type BranchableNode,
} from "@/features/research/lib/conversationTree";
import { getStoredJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";
import { getStoredResponseLanguage } from "@/features/settings/hooks/useResponseLanguage";
import {
  clearPendingNewSession,
  consumePendingResearchDraft,
  fetchCreditWallet,
  fetchSessionShare,
  setPendingNewSession,
  streamResearchAnswer,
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

interface UseResearchThreadOptions {
  initialSessionId?: string | null;
  initialTurns?: ThreadTurn[];
  autoStartQuery?: string | null;
  autoStartMode?: ResearchMode;
  autoStartDocCodes?: string[];
  onResetToNew?: () => void;
  onScrollToBottom?: () => void;
  onClearEvidence?: () => void;
}

export function useResearchThread({
  initialSessionId = null,
  initialTurns = EMPTY_TURNS,
  autoStartQuery = null,
  autoStartMode = "auto",
  autoStartDocCodes,
  onResetToNew,
  onScrollToBottom,
  onClearEvidence,
}: UseResearchThreadOptions) {
  const router = useRouter();
  const {
    authenticated,
    guestFreeTurns,
    guestTurnsUsed,
    openLoginModal,
    recordGuestTurn,
  } = useAuth();

  const [sessionId, setSessionId] = useState<string | null>(initialSessionId);
  const [turns, setTurns] = useState<ThreadTurn[]>(initialTurns);
  const [activeChildByParent, setActiveChildByParent] = useState<
    Record<string, string>
  >({});
  const [inputQuery, setInputQuery] = useState("");
  const [attachedDocs, setAttachedDocs] = useState<CorpusDocumentItem[]>([]);
  const [mode, setMode] = useState<ResearchMode>(autoStartMode);
  const [activeShare, setActiveShare] = useState<SharedResearchLinkItem | null>(
    null
  );
  const [creditWallet, setCreditWallet] = useState<CreditWalletSummary | null>(
    null
  );

  const abortRef = useRef<AbortController | null>(null);
  const autoStartedRef = useRef(false);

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
        : mode === "deep" &&
          creditWallet.total_credits < creditWallet.cost_deep_query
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
      if (onScrollToBottom) {
        requestAnimationFrame(onScrollToBottom);
      }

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
    [updateTurn, onScrollToBottom]
  );

  useEffect(() => {
    if (autoStartQuery && initialSessionId && !autoStartedRef.current) {
      autoStartedRef.current = true;
      runStreamTurn(
        autoStartQuery,
        initialSessionId,
        autoStartMode,
        autoStartDocCodes
      );
    }
  }, [
    autoStartQuery,
    autoStartMode,
    autoStartDocCodes,
    initialSessionId,
    runStreamTurn,
  ]);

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

    if (!authenticated && guestTurnsUsed >= guestFreeTurns) {
      openLoginModal(
        `You've used your ${guestFreeTurns} free questions. Sign in to keep researching and save your work.`
      );
      return;
    }
    if (creditBlockVariant) return;

    const docCodes =
      attachedDocs.length > 0
        ? attachedDocs.map((d) => d.doc_code)
        : undefined;

    if (!sessionId) {
      const newSid = generateClientUuid();
      if (!authenticated) recordGuestTurn(newSid);
      setPendingNewSession(newSid, { query: trimmed, mode, docCodes });
      router.push(`/research/${newSid}`);
      return;
    }

    if (!authenticated) recordGuestTurn(sessionId);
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
    const retryDocCodes = target.attachedDocCodes?.length
      ? target.attachedDocCodes
      : target.answer?.attached_doc_codes;
    const parentQueryId = target.parentQueryId ?? null;
    const targetSid = sessionId ?? generateClientUuid();
    if (!authenticated) recordGuestTurn(targetSid);
    onClearEvidence?.();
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
    onClearEvidence?.();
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
    onClearEvidence?.();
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

  return {
    authenticated,
    guestFreeTurns,
    guestTurnsUsed,
    openLoginModal,
    sessionId,
    turns,
    activeBranch,
    inputQuery,
    setInputQuery,
    attachedDocs,
    setAttachedDocs,
    mode,
    setMode,
    activeShare,
    setActiveShare,
    creditWallet,
    creditBlockVariant,
    hasNewerTurns,
    isAnyStreaming,
    handleSend,
    handleStop,
    handleRetryTurn,
    handleEditTurn,
    handleSelectVersion,
    handleNewResearch,
  };
}
