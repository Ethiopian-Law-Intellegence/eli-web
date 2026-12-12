"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  fetchCreditPackages,
  fetchCreditWallet,
  redeemPromoCode,
  type CreditPackageItem,
  type CreditWalletSummary,
} from "@/lib/eli-api";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";
import { Skeleton } from "@/components/ui/skeleton";

function formatResetDate(iso: string): string {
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

export function BillingSettingsPanel() {
  const { isLight, resolvedTheme } = useEliTheme();
  const [wallet, setWallet] = useState<CreditWalletSummary | null>(null);
  const [packages, setPackages] = useState<CreditPackageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [promoCode, setPromoCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [promoMsg, setPromoMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [w, pkgs] = await Promise.all([
        fetchCreditWallet(),
        fetchCreditPackages(),
      ]);
      setWallet(w);
      setPackages(pkgs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const handler = () => {
      loadAll();
    };
    window.addEventListener("seber-credits-updated", handler);
    window.addEventListener("eli-history-updated", handler);
    return () => {
      window.removeEventListener("seber-credits-updated", handler);
      window.removeEventListener("eli-history-updated", handler);
    };
  }, [loadAll]);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promoCode.trim();
    if (!trimmed || redeeming) return;
    setRedeeming(true);
    setPromoMsg(null);
    try {
      const res = await redeemPromoCode(trimmed);
      setPromoCode("");
      if (res.wallet) setWallet(res.wallet);
      setPromoMsg({ type: "ok", text: res.message });
      loadAll();
    } catch {
      setPromoMsg({
        type: "err",
        text: "This promo code is invalid or expired.",
      });
    } finally {
      setRedeeming(false);
    }
  };

  const dividerClass = isLight ? "border-[#e5e7eb]" : "border-[#232528]";

  if (loading) {
    return (
      <div className="space-y-6 pt-1">
        <div className="space-y-3">
          <Skeleton resolvedTheme={resolvedTheme} className="h-4 w-24" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-9 w-36" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-1.5 w-full" />
        </div>
      </div>
    );
  }

  const total = wallet?.total_credits ?? 0;
  const monthlyBase = Math.max(1, wallet?.monthly_free_amount ?? 100);
  const bonusAndPurchased =
    (wallet?.promo_credits ?? 0) + (wallet?.purchased_credits ?? 0);
  const progressPct = Math.min(100, Math.round((total / monthlyBase) * 100));

  return (
    <div className={`divide-y ${dividerClass}`}>
      {/* Plan & Balance */}
      <section className="pb-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p
              className={`text-[12px] font-medium uppercase tracking-wider ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Current Plan
            </p>
            <h2
              className={`mt-1 text-[18px] font-semibold tracking-tight ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Free Plan
            </h2>
          </div>

          <Link
            href="/settings/billing/how-credits-work"
            className={`inline-flex items-center gap-1 text-[13px] font-medium transition-colors ${
              isLight
                ? "text-[#0f766e] hover:text-[#0d9488]"
                : "text-[#2dd4bf] hover:text-[#5eead4]"
            }`}
          >
            <span>How credits work</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-6 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span
              className={`text-[34px] font-semibold tracking-tight tabular-nums leading-none ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              {total}
            </span>
            <span
              className={`text-[13.5px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              credits available
            </span>
          </div>

          {wallet && (
            <span
              className={`text-[12.5px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Resets {formatResetDate(wallet.free_reset_at)}
            </span>
          )}
        </div>

        <div
          className={`mt-3.5 h-1.5 w-full rounded-full overflow-hidden ${
            isLight ? "bg-[#e5e7eb]" : "bg-[#23262b]"
          }`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              total === 0
                ? "bg-red-500"
                : total <= 10
                ? "bg-amber-500"
                : "bg-[#0d9488]"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {wallet && bonusAndPurchased > 0 && (
          <p
            className={`mt-2.5 text-[12.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            {wallet.free_credits} monthly · {bonusAndPurchased} bonus &amp; top-up
          </p>
        )}
      </section>

      {/* Promo Code */}
      <section className="py-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3
              className={`text-[14.5px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Promo code
            </h3>
            <p
              className={`mt-0.5 text-[13px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Apply a promo code to add credits to your balance.
            </p>
          </div>
        </div>

        <form onSubmit={handleRedeem} className="mt-3.5 flex gap-2 max-w-md">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="Enter code"
            maxLength={64}
            className={`flex-1 rounded-xl border px-3.5 py-2 text-[13.5px] font-mono uppercase tracking-wide outline-none transition-colors ${
              isLight
                ? "bg-white border-[#d1d5db] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#0d9488]"
                : "bg-[#141618] border-[#2c3036] text-white placeholder:text-[#6e7681] focus:border-[#2dd4bf]"
            }`}
          />
          <button
            type="submit"
            disabled={!promoCode.trim() || redeeming}
            className="rounded-xl bg-[#0d9488] hover:bg-[#0f766e] disabled:opacity-50 text-white text-[13.5px] font-medium px-4 py-2 transition-colors cursor-pointer shrink-0"
          >
            {redeeming ? "Applying..." : "Apply"}
          </button>
        </form>

        {promoMsg && (
          <p
            className={`mt-2.5 text-[12.5px] flex items-center gap-1.5 ${
              promoMsg.type === "ok"
                ? isLight
                  ? "text-[#0f766e]"
                  : "text-[#2dd4bf]"
                : isLight
                ? "text-red-600"
                : "text-red-400"
            }`}
          >
            {promoMsg.type === "ok" && <Check className="size-3.5 shrink-0" />}
            <span>{promoMsg.text}</span>
          </p>
        )}
      </section>

      {/* Credit Packages (automatically shown when active packages/holiday offers exist) */}
      {packages.length > 0 && (
        <section className="pt-7">
          <h3
            className={`text-[14.5px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Top-up packages
          </h3>
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-2 ${
                  isLight
                    ? "bg-white border-[#e5e7eb]"
                    : "bg-[#141618] border-[#232528]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[14px] font-semibold ${
                        isLight ? "text-[#111827]" : "text-white"
                      }`}
                    >
                      {pkg.name_en}
                    </span>
                    {pkg.badge && (
                      <span
                        className={`rounded-full border text-[10.5px] font-semibold px-2 py-0.5 ${
                          isLight
                            ? "bg-[#f0fdfa] border-[#ccfbf1] text-[#0f766e]"
                            : "bg-[#132221] border-[#1f3b38] text-[#2dd4bf]"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 text-[20px] font-semibold tabular-nums ${
                      isLight ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    {pkg.total_credits} credits
                  </p>
                </div>
                <div className="flex items-baseline gap-2 text-[13.5px] font-medium">
                  <span className={isLight ? "text-[#111827]" : "text-[#e6edf3]"}>
                    {pkg.price_etb.toLocaleString()} ETB
                  </span>
                  {pkg.original_price_etb &&
                    pkg.original_price_etb > pkg.price_etb && (
                      <span className="text-[12px] line-through opacity-55">
                        {pkg.original_price_etb.toLocaleString()} ETB
                      </span>
                    )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
