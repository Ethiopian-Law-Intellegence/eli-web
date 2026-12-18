"use client";

import React, { useCallback, useRef, useState } from "react";
import { ArrowDown, Share2 } from "lucide-react";
import { CreditLimitCard } from "@/features/research/components/CreditLimitCard";
import {
  EvidenceSplitPanel,
  LiveResearchView,
  type SelectedEvidence,
} from "@/features/research/components/LiveResearchView";
import { ResearchEmptyState } from "@/features/research/components/ResearchEmptyState";
import { ResearchInputBox } from "@/features/research/components/ResearchInputBox";
import { ShareResearchModal } from "@/features/research/components/ShareResearchModal";
import {
  useResearchThread,
  type ThreadTurn,
} from "@/features/research/hooks/useResearchThread";
import type { ResearchMode } from "@/lib/eli-api";

export type { ThreadTurn };

interface MultiTurnThreadViewProps {
  initialSessionId?: string | null;
  initialTurns?: ThreadTurn[];
  autoStartQuery?: string | null;
  autoStartMode?: ResearchMode;
  autoStartDocCodes?: string[];
  resolvedTheme?: "dark" | "light";
  onResetToNew?: () => void;
}

export function MultiTurnThreadView({
  initialSessionId = null,
  initialTurns,
  autoStartQuery = null,
  autoStartMode = "auto",
  autoStartDocCodes,
  resolvedTheme = "light",
  onResetToNew,
}: MultiTurnThreadViewProps) {
  const isLight = resolvedTheme === "light";
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] =
    useState<SelectedEvidence | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const clearEvidence = useCallback(() => {
    setSelectedEvidence(null);
  }, []);

  const handleThreadScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 140);
  }, []);

  const {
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
  } = useResearchThread({
    initialSessionId,
    initialTurns,
    autoStartQuery,
    autoStartMode,
    autoStartDocCodes,
    onResetToNew,
    onScrollToBottom: scrollToBottom,
    onClearEvidence: clearEvidence,
  });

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
              onClick={scrollToBottom}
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
          onClose={clearEvidence}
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
