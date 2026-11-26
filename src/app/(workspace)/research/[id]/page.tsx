"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MultiTurnThreadView,
  type ThreadTurn,
} from "@/features/research/components/MultiTurnThreadView";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";
import {
  fetchResearchSession,
  fetchSavedResearchQuery,
  peekPendingNewSession,
  type ResearchMode,
} from "@/lib/eli-api";

export default function ResearchSessionPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { resolvedTheme, isLight } = useEliTheme();

  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [initialTurns, setInitialTurns] = useState<ThreadTurn[]>([]);
  const [autoStartQuery, setAutoStartQuery] = useState<string | null>(null);
  const [autoStartMode, setAutoStartMode] = useState<ResearchMode>("auto");
  const [autoStartDocCodes, setAutoStartDocCodes] = useState<string[] | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setError(null);
    setAutoStartQuery(null);

    // 1. Instant handoff from /research welcome page (Strict-Mode safe: non-destructive peek!)
    const pending = peekPendingNewSession(id);
    if (pending) {
      setSessionId(id);
      setInitialTurns([]);
      setAutoStartQuery(pending.query);
      setAutoStartMode(pending.mode);
      setAutoStartDocCodes(pending.docCodes);
      setLoading(false);
      return;
    }

    // 2. Otherwise load existing persisted multi-turn session from PostgreSQL
    setLoading(true);
    fetchResearchSession(id)
      .then((session) => {
        if (cancelled) return;
        setSessionId(session.session_id);
        setInitialTurns(
          session.turns.map((t) => ({
            localId: t.query_id,
            queryId: t.query_id,
            parentQueryId: t.parent_query_id ?? null,
            query: t.query,
            attachedDocCodes: t.attached_doc_codes,
            isStreaming: false,
            statusStep: null,
            plan: null,
            authorities: [],
            retrievalMs: null,
            answer: t,
            error: null,
          }))
        );
        setLoading(false);
      })
      .catch(async () => {
        try {
          const single = await fetchSavedResearchQuery(id);
          if (cancelled) return;
          setSessionId(null);
          setInitialTurns([
            {
              localId: single.query_id,
              queryId: single.query_id,
              parentQueryId: null,
              query: single.query,
              attachedDocCodes: single.attached_doc_codes,
              isStreaming: false,
              statusStep: null,
              plan: null,
              authorities: [],
              retrievalMs: null,
              answer: single,
              error: null,
            },
          ]);
          setLoading(false);
        } catch (err) {
          if (cancelled) return;
          setError((err as Error)?.message || "Research session not found.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div
        className={`flex-1 overflow-y-auto ${
          isLight ? "bg-white" : "bg-[#101214]"
        }`}
        aria-busy="true"
        aria-label="Loading research thread"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-6">
          {/* User question bubble skeleton */}
          <div className="flex justify-end">
            <Skeleton
              resolvedTheme={resolvedTheme}
              className="h-11 w-2/3 rounded-2xl"
            />
          </div>

          {/* Grounded legal memo skeleton */}
          <div
            className={`rounded-2xl border p-5 space-y-4 ${
              isLight
                ? "bg-white border-[#e2e8f0]"
                : "bg-[#16181a] border-[#232528]"
            }`}
          >
            <Skeleton resolvedTheme={resolvedTheme} className="h-5 w-44" />
            <div className="space-y-2">
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-11/12" />
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-4/5" />
            </div>
            <Skeleton resolvedTheme={resolvedTheme} className="h-4 w-56 mt-2" />
            <div className="space-y-2">
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-10/12" />
              <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-3/4" />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Skeleton
                resolvedTheme={resolvedTheme}
                className="h-6 w-36 rounded-full"
              />
              <Skeleton
                resolvedTheme={resolvedTheme}
                className="h-6 w-44 rounded-full"
              />
              <Skeleton
                resolvedTheme={resolvedTheme}
                className="h-6 w-32 rounded-full"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`flex-1 flex flex-col items-center justify-center gap-3 text-sm ${
          isLight ? "bg-white text-[#64748b]" : "bg-[#101214] text-[#8b949e]"
        }`}
      >
        <p>{error}</p>
        <button
          type="button"
          onClick={() => router.push("/research")}
          className="px-4 py-2 rounded-xl bg-[#0d9488] text-white text-xs font-medium cursor-pointer"
        >
          Start New Research
        </button>
      </div>
    );
  }

  return (
    <MultiTurnThreadView
      key={id}
      initialSessionId={sessionId}
      initialTurns={initialTurns}
      autoStartQuery={autoStartQuery}
      autoStartMode={autoStartMode}
      autoStartDocCodes={autoStartDocCodes}
      resolvedTheme={resolvedTheme}
      onResetToNew={() => router.push("/research")}
    />
  );
}
