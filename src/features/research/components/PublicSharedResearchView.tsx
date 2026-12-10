"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Link2,
  Scale,
  Send,
  ShieldCheck,
} from "lucide-react";
import { SeberLogo } from "@/components/SeberLogo";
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

function formatShareDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function PublicSharedResearchView({ token }: { token: string }) {
  const [data, setData] = useState<PublicSharedResearchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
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

  const totalUniqueCitations = useMemo(() => {
    if (!data) return 0;
    const keys = new Set<string>();
    for (const t of data.turns) {
      for (const c of t.citations) {
        keys.add(`${c.doc_code}::${c.passage_id}`);
      }
    }
    return keys.size;
  }, [data]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="h-dvh overflow-hidden bg-white text-[#111827] flex flex-col font-sans">
        <header className="shrink-0 z-40 h-16 border-b border-[#e5e7eb] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center shrink-0">
              <SeberLogo size={24} showWordmark theme="light" />
            </Link>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-10">
          <div className="max-w-[760px] mx-auto space-y-6 animate-pulse">
            <div className="h-3.5 w-44 rounded bg-[#f1f5f9]" />
            <div className="h-7 w-3/4 rounded bg-[#f1f5f9]" />
            <div className="h-4 w-56 rounded bg-[#f1f5f9]" />
            <div className="border-t border-[#e5e7eb] pt-8 space-y-3">
              <div className="h-4 w-full rounded bg-[#f1f5f9]" />
              <div className="h-4 w-11/12 rounded bg-[#f1f5f9]" />
              <div className="h-4 w-4/5 rounded bg-[#f1f5f9]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-dvh bg-white text-[#111827] flex flex-col font-sans">
        <header className="shrink-0 h-16 border-b border-[#e5e7eb] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center shrink-0">
              <SeberLogo size={24} showWordmark theme="light" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13px] font-medium px-4 py-2 shadow-xs transition-colors"
            >
              <span>Open Seber AI</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="size-12 rounded-2xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0d9488] flex items-center justify-center">
            <Scale className="size-5" />
          </div>
          <h1 className="mt-5 text-[20px] font-semibold tracking-tight text-[#111827]">
            This shared research link is no longer available
          </h1>
          <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#6b7280]">
            The link may have been revoked by its owner or may not exist. You can
            start your own Ethiopian legal research on Seber AI anytime.
          </p>
          <Link
            href="/research"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13.5px] font-medium px-5 py-2.5 shadow-xs transition-colors"
          >
            <span>Start Legal Research</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-[#fafafa] text-[#111827] flex flex-col font-sans">
      {/* Fixed Top Navigation Bar (never scrolls) */}
      <header className="shrink-0 z-40 h-16 border-b border-[#e5e7eb] bg-white">
        <div className="max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="inline-flex items-center shrink-0">
              <SeberLogo size={24} showWordmark theme="light" />
            </Link>
            <span
              className="hidden sm:block h-4 w-px bg-[#e5e7eb]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#f0fdfa] border border-[#ccfbf1] px-2.5 py-0.5 text-[11.5px] font-medium text-[#0f766e]">
              <ShieldCheck className="size-3.5 shrink-0" />
              <span>Shared Research</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e5ea] bg-white hover:bg-[#f8fafc] hover:border-[#cbd5e1] text-[#111827] text-[13px] font-medium px-3 sm:px-3.5 py-2 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="size-3.5 text-[#0d9488]" />
                  <span className="text-[#0f766e]">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="size-3.5 text-[#6b7280]" />
                  <span className="hidden sm:inline">Copy link</span>
                </>
              )}
            </button>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13px] font-medium px-3.5 sm:px-4 py-2 shadow-xs transition-colors"
            >
              <span>Open Seber AI</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Independent Scroll Workspace + Pinned Split Evidence Viewer (bounded on large screens) */}
      <div className="flex-1 min-h-0 w-full max-w-[1280px] mx-auto flex overflow-hidden bg-white xl:border-x xl:border-[#e5e7eb]">
        <main
          className={`h-full overflow-y-auto ${
            selectedEvidence ? "hidden lg:block lg:w-1/2" : "w-full"
          }`}
        >
          <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-14">
            {/* Formal Research Brief Header */}
            <div className="pb-6 border-b border-[#e5e7eb]">
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#0f766e]">
                <span className="uppercase tracking-wider text-[11px] font-semibold">
                  Verified Ethiopian Legal Research
                </span>
              </div>
              <h1 className="mt-2.5 text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#111827] leading-[1.3]">
                {data.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#6b7280]">
                <span>Shared {formatShareDate(data.created_at)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {data.turns.length}{" "}
                  {data.turns.length === 1 ? "question" : "questions"}
                </span>
                {totalUniqueCitations > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {totalUniqueCitations}{" "}
                      {totalUniqueCitations === 1
                        ? "cited authority"
                        : "cited authorities"}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Research Thread Turns */}
            <div className="mt-6 space-y-8">
              {data.turns.map((turn, idx) => {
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
                  <div
                    key={turn.query_id}
                    className={
                      idx > 0 ? "pt-8 border-t border-[#e5e7eb]" : ""
                    }
                  >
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
            </div>

            {/* Bottom Callout (consistent with About page) */}
            <section className="mt-12 border-t border-[#e5e7eb] pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="text-[15.5px] font-semibold text-[#111827]">
                  Verify and continue this research with Seber AI
                </p>
                <p className="mt-1 text-[13.5px] text-[#6b7280]">
                  Search official Ethiopian statutes, directives, and Supreme
                  Court Cassation decisions in Amharic and English.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/research"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13.5px] font-medium px-4 py-2.5 shadow-xs transition-colors"
                >
                  <span>Start Research</span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <a
                  href={TELEGRAM_BOT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e5ea] bg-white hover:bg-[#f8fafc] hover:border-[#cbd5e1] text-[#111827] text-[13.5px] font-medium px-4 py-2.5 transition-colors"
                >
                  <Send className="size-3.5 text-[#0d9488]" />
                  <span>Open in Telegram</span>
                </a>
              </div>
            </section>

            {/* Clean Footer */}
            <footer className="mt-10 pt-6 border-t border-[#f1f5f9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[#6b7280]">
              <p>© {new Date().getFullYear()} Seber AI. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <Link
                  href="/about"
                  className="hover:text-[#111827] transition-colors"
                >
                  About
                </Link>
                <Link
                  href="/privacy"
                  className="hover:text-[#111827] transition-colors"
                >
                  Privacy
                </Link>
                <Link
                  href="/terms"
                  className="hover:text-[#111827] transition-colors"
                >
                  Terms
                </Link>
                <Link
                  href="/contact"
                  className="hover:text-[#111827] transition-colors"
                >
                  Contact
                </Link>
              </div>
            </footer>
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
