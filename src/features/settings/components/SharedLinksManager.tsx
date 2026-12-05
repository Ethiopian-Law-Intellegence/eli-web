"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Globe,
  Trash2,
} from "lucide-react";
import {
  fetchMySharedLinks,
  revokeSharedLink,
  type SharedResearchLinkItem,
} from "@/lib/eli-api";
import { SeberLoader } from "@/components/SeberLogo";

const PAGE_SIZE = 8;

export function SharedLinksManager({
  isLight,
  cardClass,
}: {
  isLight: boolean;
  cardClass: string;
}) {
  const [links, setLinks] = useState<SharedResearchLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [revokingToken, setRevokingToken] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMySharedLinks()
      .then((items) => {
        if (!cancelled) setLinks(items);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(links.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return links.slice(start, start + PAGE_SIZE);
  }, [links, safePage]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleCopy = async (item: SharedResearchLinkItem) => {
    try {
      await navigator.clipboard.writeText(item.share_url);
      setCopiedToken(item.token);
      setTimeout(() => setCopiedToken(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleRevoke = async (token: string) => {
    setRevokingToken(token);
    try {
      const ok = await revokeSharedLink(token);
      if (ok) {
        setLinks((prev) => prev.filter((item) => item.token !== token));
      }
    } finally {
      setRevokingToken(null);
    }
  };

  return (
    <div className={cardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-[#64748b]" />
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Shared links
          </h2>
        </div>
        {!loading && links.length > 0 && (
          <span className="text-[12px] text-[#64748b]">
            {links.length} active
          </span>
        )}
      </div>
      <p
        className={`mt-0.5 text-[13.5px] ${
          isLight ? "text-[#6b7280]" : "text-[#8b949e]"
        }`}
      >
        Manage research conversations you have shared from Web or Telegram
      </p>

      <div className="mt-4">
        {loading ? (
          <div className="flex items-center gap-2 py-6 text-xs text-[#64748b]">
            <SeberLoader
              size={14}
              className={isLight ? "text-[#1C2429]" : "text-white"}
            />
            <span>Loading shared links...</span>
          </div>
        ) : links.length === 0 ? (
          <p className="text-[13px] text-[#64748b] py-3">
            You have no active shared links.
          </p>
        ) : (
          <>
            <div className="space-y-2.5">
              {pageItems.map((item) => (
                <div
                  key={item.token}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-3 ${
                    isLight
                      ? "border-[#eaecf0] bg-white"
                      : "border-[#272a2e] bg-[#101214]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13.5px] font-medium truncate ${
                        isLight ? "text-[#111827]" : "text-white"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[11.5px] text-[#64748b] mt-0.5">
                      Shared {new Date(item.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                        isLight
                          ? "border-[#e2e8f0] text-[#334155] hover:bg-[#f8fafc]"
                          : "border-[#2a2e35] text-[#cbd5e1] hover:bg-[#1e2126]"
                      }`}
                    >
                      {copiedToken === item.token ? (
                        <Check className="size-3.5 text-[#10b981]" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>
                        {copiedToken === item.token ? "Copied" : "Copy"}
                      </span>
                    </button>
                    <a
                      href={item.share_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center rounded-lg border p-1.5 ${
                        isLight
                          ? "border-[#e2e8f0] text-[#334155] hover:bg-[#f8fafc]"
                          : "border-[#2a2e35] text-[#cbd5e1] hover:bg-[#1e2126]"
                      }`}
                      title="Open shared link"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRevoke(item.token)}
                      disabled={revokingToken === item.token}
                      className="inline-flex items-center justify-center rounded-lg p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Stop sharing"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div
                className={`mt-4 pt-3.5 border-t flex items-center justify-between text-[12.5px] ${
                  isLight
                    ? "border-[#eaecf0] text-[#475569]"
                    : "border-[#23262b] text-[#9ca3af]"
                }`}
              >
                <span>
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? "border-[#e2e8f0] bg-white hover:bg-[#f8fafc]"
                        : "border-[#2a2e35] bg-[#101214] hover:bg-[#1e2126]"
                    }`}
                  >
                    <ChevronLeft className="size-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? "border-[#e2e8f0] bg-white hover:bg-[#f8fafc]"
                        : "border-[#2a2e35] bg-[#101214] hover:bg-[#1e2126]"
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
