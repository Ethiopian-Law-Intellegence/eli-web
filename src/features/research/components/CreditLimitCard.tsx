"use client";

import React from "react";
import Link from "next/link";

interface CreditLimitCardProps {
  variant: "out_of_credits" | "deep_needs_more";
  resetDateIso?: string | null;
  onSwitchToFast?: () => void;
  resolvedTheme?: "dark" | "light";
}

function formatResetDate(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

export function CreditLimitCard({
  variant,
  resetDateIso,
  onSwitchToFast,
  resolvedTheme = "light",
}: CreditLimitCardProps) {
  const isLight = resolvedTheme === "light";
  const resetLabel = formatResetDate(resetDateIso);

  const isDeepShort = variant === "deep_needs_more";

  return (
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
            {isDeepShort
              ? "Not enough credits for Deep Research"
              : "You're out of credits"}
          </p>
          <p
            className={`mt-0.5 text-[13px] leading-relaxed ${
              isLight ? "text-[#64748b]" : "text-[#9ca3af]"
            }`}
          >
            {isDeepShort
              ? "Switch to Fast mode to continue this research, or visit Billing."
              : resetLabel
              ? `Your monthly credits refresh on ${resetLabel}. Visit Billing to apply a promo code.`
              : "Your monthly credits will refresh next cycle. Visit Billing to apply a promo code."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isDeepShort && onSwitchToFast && (
            <button
              type="button"
              onClick={onSwitchToFast}
              className="inline-flex items-center justify-center rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white px-4 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              Switch to Fast
            </button>
          )}
          <Link
            href="/settings/billing"
            className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-[13.5px] font-medium transition-colors ${
              isDeepShort && onSwitchToFast
                ? isLight
                  ? "border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[#111827]"
                  : "border-[#2c3036] border bg-[#101214] hover:bg-[#1f2227] text-white"
                : "bg-[#0d9488] hover:bg-[#0f766e] text-white"
            }`}
          >
            Open Billing
          </Link>
        </div>
      </div>
    </div>
  );
}
