"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Globe, Send } from "lucide-react";
import { SeberLoader, SeberLogo } from "@/components/SeberLogo";
import { TELEGRAM_BOT_URL } from "@/lib/api/config";
import {
  fetchPublicSharedResearch,
  type PublicSharedResearchDetail,
  type SavedResearchDetail,
} from "@/lib/eli-api";
import {
  EvidenceSplitPanel,
  LiveResearchView,
  type SelectedEvidence,
} from "@/features/research/components/LiveResearchView";

export function PublicSharedResearchView({ token }: { token: string }) {
  const [data, setData] = useState<PublicSharedResearchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedEvidence, setSelectedEvidence] =
    useState<SelectedEvidence | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    fetchPublicSharedResearch(token)
      .then((res) => {
        if (cancelled) return;
        if (!res) {
          setNotFound(true);
        } else {
          setData(res);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <SeberLoader
          size={32}
          layout="centered"
          label="Loading shared research..."
          className="text-[#1C2429]"
        />
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-[#FAF9F8] flex flex-col items-center justify-center px-6 text-center">
        <SeberLogo size={36} showWordmark theme="light" />
        <h1 className="mt-6 text-xl font-semibold text-[#1C2429]">
          This shared research link is no longer available
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#64748b]">
          The link may have been revoked by its owner or may not exist. You can start your own legal research on Seber AI anytime.
        </p>
        <Link
          href="/research"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1C2429] hover:bg-[#2c3840] text-white text-sm font-medium px-5 py-2.5 transition-colors"
        >
          <span>Open Seber AI</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1C2429] flex flex-col">
      {/* Top Read-Only Brand Header */}
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <SeberLogo size={24} showWordmark theme="light" />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] border border-[#e2e8f0] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
              <Globe className="size-3" />
              <span>Shared research</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2429] hover:bg-[#2c3840] text-white text-xs font-medium px-3.5 py-2 transition-colors"
            >
              <span>Continue in Seber AI</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content + Split Evidence Drawer */}
      <div className="flex-1 flex overflow-hidden">
        <main
          className={`flex-1 overflow-y-auto px-4 sm:px-6 py-8 ${
            selectedEvidence ? "hidden lg:block lg:w-1/2" : "w-full"
          }`}
        >
          <div className="max-w-[760px] mx-auto space-y-10">
            <div className="pb-4 border-b border-[#f1f5f9]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Verified Ethiopian Legal Research
              </p>
              <h1 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-[#111827]">
                {data.title}
              </h1>
              <p className="mt-1.5 text-xs text-[#64748b]">
                Shared on {new Date(data.created_at).toLocaleDateString()} ·{" "}
                {data.turns.length}{" "}
                {data.turns.length === 1 ? "answer" : "answers"}
              </p>
            </div>

            {data.turns.map((turn) => {
              const saved: SavedResearchDetail = {
                query_id: turn.query_id,
                query: turn.query,
                query_language: turn.query_language,
                corpus_version: turn.corpus_version,
                model_name: turn.model_name,
                abstained: turn.abstained,
                abstention_reason: turn.abstention_reason,
                answer_markdown: turn.answer_markdown,
                latency_ms: turn.latency_ms,
                created_at: turn.created_at,
                attached_doc_codes: turn.attached_doc_codes,
                citations: turn.citations,
              };
              return (
                <div key={turn.query_id}>
                  <LiveResearchView
                    query={turn.query}
                    attachedDocCodes={turn.attached_doc_codes}
                    isStreaming={false}
                    statusStep={null}
                    streamedAuthorities={[]}
                    retrievalMs={turn.latency_ms}
                    answer={saved}
                    error={null}
                    onNewResearch={() => {}}
                    onSelectEvidence={setSelectedEvidence}
                    resolvedTheme="light"
                  />
                </div>
              );
            })}

            {/* Bottom Conversion CTA */}
            <div className="rounded-2xl border border-[#e2e8f0] bg-[#FAF9F8] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#1C2429]">
                  Research over 1,000+ official Ethiopian laws with Seber AI
                </p>
                <p className="text-xs text-[#64748b] mt-1">
                  Federal Proclamations, Codes, Directives, and binding Supreme Court Cassation decisions in Amharic &amp; English.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/research"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C2429] hover:bg-[#2c3840] text-white text-xs font-medium px-4 py-2.5 transition-colors"
                >
                  <span>Start Research</span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <a
                  href={TELEGRAM_BOT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-[#1C2429] text-xs font-medium px-3.5 py-2.5 transition-colors"
                >
                  <Send className="size-3.5 text-[#229ED9]" />
                  <span>Telegram</span>
                </a>
              </div>
            </div>
          </div>
        </main>

        {selectedEvidence && (
          <EvidenceSplitPanel
            evidence={selectedEvidence}
            onClose={() => setSelectedEvidence(null)}
            resolvedTheme="light"
          />
        )}
      </div>
    </div>
  );
}
