"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
            query: t.query,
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
              query: single.query,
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
        className={`flex-1 flex items-center justify-center gap-2 text-sm ${
          isLight ? "bg-white text-[#64748b]" : "bg-[#101214] text-[#8b949e]"
        }`}
      >
        <Loader2 className="size-4 animate-spin text-[#0d9488]" />
        <span>Loading multi-turn research thread...</span>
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
      resolvedTheme={resolvedTheme}
      onResetToNew={() => router.push("/research")}
    />
  );
}
