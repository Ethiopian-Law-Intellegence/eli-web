"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Minimize2, Check, Loader2 } from "lucide-react";
import { ResearchEmptyState } from "@/features/research/components/ResearchEmptyState";
import { ResearchInputBox } from "@/features/research/components/ResearchInputBox";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  LiveResearchView,
  EvidenceSplitPanel,
  type SelectedEvidence,
} from "@/features/research/components/LiveResearchView";
import {
  clearPendingNewSession,
  compactResearchSession,
  setPendingNewSession,
  streamResearchAnswer,
  undoSessionTurns,
  type LegalAnswer,
  type ResearchMode,
  type RetrievedPassage,
  type SavedResearchDetail,
  type SessionTurnDetail,
  type StreamPlanPayload,
  type StreamStatusPayload,
} from "@/lib/eli-api";

export interface ThreadTurn {
  localId: string;
  query: string;
  isStreaming: boolean;
  statusStep: StreamStatusPayload | null;
  plan: StreamPlanPayload | null;
  authorities: RetrievedPassage[];
  retrievalMs: number | null;
  answer: LegalAnswer | SavedResearchDetail | SessionTurnDetail | null;
  error: string | null;
}

const EMPTY_TURNS: ThreadTurn[] = [];

interface MultiTurnThreadViewProps {
  initialSessionId?: string | null;
  initialTurns?: ThreadTurn[];
  autoStartQuery?: string | null;
  autoStartMode?: ResearchMode;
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
  const [inputQuery, setInputQuery] = useState("");
  const [mode, setMode] = useState<ResearchMode>(autoStartMode);
  const [compacting, setCompacting] = useState(false);
  const [compactedNotice, setCompactedNotice] = useState<string | null>(null);
  const [selectedEvidence, setSelectedEvidence] =
    useState<SelectedEvidence | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const autoStartedRef = useRef(false);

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
      targetMode: ResearchMode
    ) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const localId = `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newTurn: ThreadTurn = {
        localId,
        query: trimmed,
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
        answer: null,
        error: null,
      };

      setInputQuery("");
      setCompactedNotice(null);
      setTurns((prev) => [...prev, newTurn]);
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
            onAnswer: (ans) =>
              updateTurn(localId, (t) => ({ ...t, answer: ans })),
            onDone: ({ session_id }) => {
              clearPendingNewSession(targetSessionId);
              updateTurn(localId, (t) => ({ ...t, isStreaming: false }));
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
            mode: targetMode,
            signal: controller.signal,
          }
        );
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          updateTurn(localId, (t) => ({
            ...t,
            error: (err as Error)?.message || "Unable to reach ELI API.",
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
      runStreamTurn(autoStartQuery, initialSessionId, autoStartMode);
    }
  }, [autoStartQuery, autoStartMode, initialSessionId, runStreamTurn]);

  const handleSend = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    // Try-First guest limit (default 3 free questions before prompting Telegram Login)
    if (!authenticated && guestTurnsUsed >= guestFreeTurns) {
      openLoginModal(
        `You've used your ${guestFreeTurns} free guest questions. Continue with Telegram to keep researching and save your private case history.`
      );
      return;
    }

    // On /research (no session yet): hand off cleanly via real Next.js App Router navigation!
    if (!sessionId) {
      const newSid = generateClientUuid();
      if (!authenticated) {
        recordGuestTurn(newSid);
      }
      setPendingNewSession(newSid, { query: trimmed, mode });
      router.push(`/research/${newSid}`);
      return;
    }

    if (!authenticated) {
      recordGuestTurn(sessionId);
    }
    runStreamTurn(trimmed, sessionId, mode);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setTurns((prev) =>
      prev.map((t) => (t.isStreaming ? { ...t, isStreaming: false } : t))
    );
  };

  const handleCompact = async () => {
    if (!sessionId || compacting) return;
    setCompacting(true);
    try {
      const res = await compactResearchSession(sessionId);
      setCompactedNotice(
        res.compacted
          ? `Compacted turns 1–${res.compacted_up_to_turn} into legal memory`
          : "Context is already compact"
      );
      setTimeout(() => setCompactedNotice(null), 4000);
    } catch {
      setCompactedNotice("Unable to compact right now");
      setTimeout(() => setCompactedNotice(null), 3000);
    } finally {
      setCompacting(false);
    }
  };

  const handleUndoTurn = async (turnIdx: number) => {
    abortRef.current?.abort();
    const target = turns[turnIdx];
    if (!target) return;
    setSelectedEvidence(null);
    setTurns((prev) => prev.slice(0, turnIdx));
    setInputQuery(target.query);

    if (sessionId) {
      try {
        await undoSessionTurns(sessionId, {
          from_query_id: target.answer?.query_id ?? undefined,
          from_turn_index: turnIdx + 1,
        });
        window.dispatchEvent(new Event("eli-history-updated"));
      } catch {
        // UI already reverted cleanly
      }
    }
  };

  const handleRetryTurn = (turnIdx: number) => {
    const target = turns[turnIdx];
    if (!target) return;
    const retryQuery = target.query;
    setTurns((prev) => prev.slice(0, turnIdx));
    runStreamTurn(retryQuery, sessionId ?? generateClientUuid(), mode);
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
            resolvedTheme={resolvedTheme}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`relative flex flex-col h-full overflow-hidden transition-all duration-200 ${
          selectedEvidence ? "w-full lg:w-1/2" : "w-full"
        } ${isLight ? "bg-white" : "bg-[#101214]"}`}
      >
        {turns.length >= 2 && sessionId && (
          <div className="max-w-[760px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-1 flex items-center justify-end gap-2">
            {compactedNotice && (
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[#0d9488]">
                <Check className="size-3" />
                {compactedNotice}
              </span>
            )}
            <button
              type="button"
              onClick={handleCompact}
              disabled={compacting || isAnyStreaming}
              title="Compact older turns into a structured legal memory ledger"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                isLight
                  ? "text-[#64748b] hover:bg-[#f3f4f6] hover:text-[#111827]"
                  : "text-[#8b949e] hover:bg-[#1e2126] hover:text-white"
              }`}
            >
              {compacting ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Minimize2 className="size-3" />
              )}
              <span>Compact memory</span>
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 sm:px-6 lg:px-8 py-2">
          <div className="space-y-8 pb-24">
            {turns.map((turn, idx) => (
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
                {turn.plan && turn.plan.sub_questions.length > 1 && (
                  <div
                    className={`max-w-[760px] mx-auto mb-3 rounded-xl border px-4 py-2.5 text-xs ${
                      isLight
                        ? "bg-teal-50/50 border-teal-200 text-teal-900"
                        : "bg-teal-950/30 border-teal-900 text-teal-200"
                    }`}
                  >
                    <p className="font-semibold uppercase tracking-wider text-[11px] mb-1">
                      Deep Research Plan ({turn.plan.sub_questions.length} Sub-Issues)
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {turn.plan.sub_questions.map((sq, i) => (
                        <li key={i}>{sq}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <LiveResearchView
                  query={turn.query}
                  isStreaming={turn.isStreaming}
                  statusStep={turn.statusStep}
                  streamedAuthorities={turn.authorities}
                  retrievalMs={turn.retrievalMs}
                  answer={turn.answer}
                  error={turn.error}
                  onNewResearch={handleNewResearch}
                  onSelectEvidence={setSelectedEvidence}
                  onUndo={() => handleUndoTurn(idx)}
                  onRetry={() => handleRetryTurn(idx)}
                  resolvedTheme={resolvedTheme}
                />
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        <div
          className={`shrink-0 px-4 pb-3 pt-2 bg-gradient-to-t ${
            isLight
              ? "from-white via-white/95 to-transparent"
              : "from-[#101214] via-[#101214]/95 to-transparent"
          }`}
        >
          <ResearchInputBox
            value={inputQuery}
            onChange={setInputQuery}
            onSubmit={() => handleSend(inputQuery)}
            onStop={handleStop}
            isStreaming={isAnyStreaming}
            mode={mode}
            onModeChange={setMode}
            placeholder="Ask a follow-up question in this thread..."
            resolvedTheme={resolvedTheme}
          />
        </div>
      </div>

      {selectedEvidence && (
        <EvidenceSplitPanel
          evidence={selectedEvidence}
          onClose={() => setSelectedEvidence(null)}
          resolvedTheme={resolvedTheme}
        />
      )}
    </>
  );
}
