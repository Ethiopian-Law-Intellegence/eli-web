"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import {
  createResearchShare,
  revokeSharedLink,
  type SharedResearchLinkItem,
} from "@/lib/eli-api";
import { SeberLoader } from "@/components/SeberLogo";

interface ShareResearchModalProps {
  open: boolean;
  onClose: () => void;
  sessionId: string;
  activeShare: SharedResearchLinkItem | null;
  hasNewerTurns?: boolean;
  onShareChange: (item: SharedResearchLinkItem | null) => void;
  singleQueryId?: string | null;
  isLight: boolean;
}

export function ShareResearchModal({
  open,
  onClose,
  sessionId,
  activeShare,
  hasNewerTurns = false,
  onShareChange,
  singleQueryId = null,
  isLight,
}: ShareResearchModalProps) {
  const [working, setWorking] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [updatedNotice, setUpdatedNotice] = useState(false);

  useEffect(() => {
    if (!open) {
      setHasError(false);
      setCopied(false);
      setUpdatedNotice(false);
    }
  }, [open, sessionId]);

  if (!open) return null;

  const handleCreateOrUpdate = async (isUpdate = false) => {
    setWorking(true);
    setHasError(false);
    try {
      const item = await createResearchShare(sessionId, singleQueryId);
      onShareChange(item);
      if (isUpdate) {
        setUpdatedNotice(true);
        setTimeout(() => setUpdatedNotice(false), 2200);
      } else {
        try {
          await navigator.clipboard.writeText(item.share_url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2200);
        } catch {
          // Clipboard optional
        }
      }
    } catch {
      setHasError(true);
    } finally {
      setWorking(false);
    }
  };

  const handleCopy = async () => {
    if (!activeShare) return;
    try {
      await navigator.clipboard.writeText(activeShare.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleStopSharing = async () => {
    if (!activeShare) return;
    setStopping(true);
    setHasError(false);
    try {
      const ok = await revokeSharedLink(activeShare.token);
      if (ok) {
        onShareChange(null);
        onClose();
      } else {
        setHasError(true);
      }
    } catch {
      setHasError(true);
    } finally {
      setStopping(false);
    }
  };

  const telegramShareHref = activeShare
    ? `https://t.me/share/url?url=${encodeURIComponent(
        activeShare.share_url
      )}&text=${encodeURIComponent(activeShare.title)}`
    : "#";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[3px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
    >
      <div
        className={`w-full max-w-[440px] rounded-2xl border p-6 shadow-2xl transition-all ${
          isLight
            ? "bg-white border-[#e5e7eb] text-[#111827]"
            : "bg-[#16181a] border-[#26292e] text-white"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="share-dialog-title"
                className="text-[17px] font-semibold tracking-[-0.015em]"
              >
                {activeShare ? "Link is live" : "Share research"}
              </h2>
              {activeShare && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>Active</span>
                </span>
              )}
            </div>
            <p
              className={`mt-1 text-[13.5px] leading-relaxed ${
                isLight ? "text-[#6b7280]" : "text-[#9ca3af]"
              }`}
            >
              {activeShare
                ? "Anyone with this link can read this conversation. Your name is never shown."
                : "Create a link so anyone can read this conversation. Your name won't be shown."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`-mr-1 -mt-1 p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? "text-[#9ca3af] hover:bg-[#f3f4f6] hover:text-[#111827]"
                : "text-[#6b7280] hover:bg-[#23262b] hover:text-white"
            }`}
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Main Body */}
        <div className="mt-5">
          {hasError ? (
            <div className="space-y-3">
              <p className="text-[13px] text-red-500">
                Something went wrong. Please try again.
              </p>
              <button
                type="button"
                onClick={() => handleCreateOrUpdate(Boolean(activeShare))}
                disabled={working}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-medium cursor-pointer transition-colors ${
                  isLight
                    ? "bg-[#1C2429] text-white hover:bg-[#2a353c]"
                    : "bg-white text-[#111619] hover:bg-[#e5e7eb]"
                }`}
              >
                <RefreshCw className="size-3.5" />
                <span>Try again</span>
              </button>
            </div>
          ) : !activeShare ? (
            <button
              type="button"
              onClick={() => handleCreateOrUpdate(false)}
              disabled={working}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium cursor-pointer transition-colors disabled:opacity-70 ${
                isLight
                  ? "bg-[#1C2429] text-white hover:bg-[#2a353c]"
                  : "bg-white text-[#111619] hover:bg-[#e5e7eb]"
              }`}
            >
              {working ? (
                <>
                  <SeberLoader
                    size={16}
                    className={isLight ? "text-white" : "text-[#111619]"}
                  />
                  <span>Creating link...</span>
                </>
              ) : (
                <>
                  <Link2 className="size-4" />
                  <span>Create share link</span>
                </>
              )}
            </button>
          ) : (
            <div className="space-y-3.5">
              {/* Link Field + Primary Copy */}
              <div
                className={`flex items-center gap-2 rounded-xl border pl-3.5 pr-1.5 py-1.5 ${
                  isLight
                    ? "bg-[#f9fafb] border-[#d1d5db]"
                    : "bg-[#101214] border-[#2d3138]"
                }`}
              >
                <input
                  type="text"
                  readOnly
                  value={activeShare.share_url}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Share link"
                  className={`w-full bg-transparent text-[13px] outline-none truncate ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium shrink-0 cursor-pointer transition-colors ${
                    copied
                      ? "bg-[#10b981] text-white"
                      : isLight
                        ? "bg-[#1C2429] text-white hover:bg-[#2a353c]"
                        : "bg-white text-[#111619] hover:bg-[#e5e7eb]"
                  }`}
                >
                  {copied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  <span>{copied ? "Copied" : "Copy link"}</span>
                </button>
              </div>

              {/* Optional Update Banner if user added new messages after sharing */}
              {hasNewerTurns && (
                <div
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[12.5px] ${
                    isLight
                      ? "bg-[#f8fafc] border-[#e2e8f0] text-[#475569]"
                      : "bg-[#1c1f24] border-[#2a2e35] text-[#cbd5e1]"
                  }`}
                >
                  <span>
                    {updatedNotice
                      ? "Link updated with your latest messages."
                      : "You added new messages since sharing."}
                  </span>
                  {!updatedNotice && (
                    <button
                      type="button"
                      onClick={() => handleCreateOrUpdate(true)}
                      disabled={working}
                      className={`shrink-0 font-medium hover:underline cursor-pointer ${
                        isLight ? "text-[#1C2429]" : "text-white"
                      }`}
                    >
                      {working ? "Updating..." : "Update link"}
                    </button>
                  )}
                </div>
              )}

              {/* Secondary Actions */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <a
                    href={telegramShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                      isLight
                        ? "border-[#e5e7eb] text-[#374151] hover:bg-[#f9fafb]"
                        : "border-[#2a2e35] text-[#d1d5db] hover:bg-[#1f2328]"
                    }`}
                  >
                    <Send className="size-3.5 text-[#229ED9]" />
                    <span>Telegram</span>
                  </a>
                  <a
                    href={activeShare.share_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                      isLight
                        ? "border-[#e5e7eb] text-[#374151] hover:bg-[#f9fafb]"
                        : "border-[#2a2e35] text-[#d1d5db] hover:bg-[#1f2328]"
                    }`}
                  >
                    <ExternalLink className="size-3.5" />
                    <span>Open</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleStopSharing}
                  disabled={stopping}
                  className="text-[12.5px] font-medium text-[#ef4444] hover:underline px-1.5 py-1 cursor-pointer disabled:opacity-60"
                >
                  {stopping ? "Stopping..." : "Stop sharing"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quiet Footer Note */}
        <p
          className={`mt-5 pt-4 border-t text-[12px] leading-relaxed ${
            isLight
              ? "border-[#f3f4f6] text-[#9ca3af]"
              : "border-[#23262b] text-[#6b7280]"
          }`}
        >
          Messages you add later stay private unless you update the link. Avoid sharing confidential client details.
        </p>
      </div>
    </div>
  );
}
