"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Coins, Gift, Sparkles } from "lucide-react";
import {
  fetchCreditPackages,
  fetchCreditTransactions,
  fetchCreditWallet,
  redeemPromoCode,
  type CreditPackageItem,
  type CreditTransactionItem,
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

function formatTxDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function formatTxLabel(tx: CreditTransactionItem): string {
  switch (tx.reason) {
    case "research_fast":
      return "Legal research";
    case "research_deep":
      return "Deep research";
    case "monthly_grant":
    case "monthly_reset":
      return "Monthly credits";
    case "promo_redeem":
      return tx.note || "Promo code";
    case "promo_expired":
      return "Expired bonus credits";
    default:
      return tx.note || "Credit update";
  }
}

export function BillingSettingsPanel() {
  const { isLight, resolvedTheme } = useEliTheme();
  const [wallet, setWallet] = useState<CreditWalletSummary | null>(null);
  const [transactions, setTransactions] = useState<CreditTransactionItem[]>([]);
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
      const [w, txs, pkgs] = await Promise.all([
        fetchCreditWallet(),
        fetchCreditTransactions(15),
        fetchCreditPackages(),
      ]);
      setWallet(w);
      setTransactions(txs);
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
    } catch (err) {
      setPromoMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Invalid promo code.",
      });
    } finally {
      setRedeeming(false);
    }
  };

  const cardClass = `rounded-2xl border p-5 sm:p-6 ${
    isLight
      ? "border-[#eceef1] bg-[#f9fafb]"
      : "border-[#232528] bg-[#141618]"
  }`;

  if (loading) {
    return (
      <div className={cardClass}>
        <div className="space-y-3">
          <Skeleton resolvedTheme={resolvedTheme} className="h-5 w-32" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-9 w-24" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-2.5 w-full" />
        </div>
      </div>
    );
  }

  const total = wallet?.total_credits ?? 0;
  const monthlyBase = Math.max(1, wallet?.monthly_free_amount ?? 100);
  const progressPct = Math.min(100, Math.round((total / monthlyBase) * 100));

  return (
    <div className="space-y-4">
      {/* Plan & Balance */}
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Coins className="size-4 text-[#f59e0b]" />
            <h2
              className={`text-[15px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Your Balance
            </h2>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${
              isLight
                ? "bg-[#f0fdfa] border-[#ccfbf1] text-[#0f766e]"
                : "bg-[#132221] border-[#1f3b38] text-[#2dd4bf]"
            }`}
          >
            Free Plan
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span
              className={`text-[32px] font-bold tracking-tight tabular-nums ${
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
              credits remaining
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
          className={`mt-3 h-2 w-full rounded-full overflow-hidden ${
            isLight ? "bg-[#e5e7eb]" : "bg-[#23262b]"
          }`}
        >
          <div
            className="h-full rounded-full bg-[#0d9488] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-3.5 flex justify-end">
          <Link
            href="/settings/billing/how-credits-work"
            className={`inline-flex items-center gap-1 text-[12.5px] font-medium transition-colors ${
              isLight
                ? "text-[#0f766e] hover:text-[#0d9488]"
                : "text-[#2dd4bf] hover:text-[#5eead4]"
            }`}
          >
            <span>How credits work</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Promo Code */}
      <div className={cardClass}>
        <div className="flex items-center gap-2">
          <Gift className="size-4 text-[#0d9488]" />
          <h2
            className={`text-[15px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Promo Code
          </h2>
        </div>

        <form onSubmit={handleRedeem} className="mt-3 flex gap-2">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="Enter promo code"
            maxLength={64}
            className={`flex-1 rounded-xl border px-3.5 py-2 text-[13.5px] font-mono uppercase tracking-wide outline-none transition-colors ${
              isLight
                ? "bg-white border-[#d1d5db] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#0d9488]"
                : "bg-[#101214] border-[#2c3036] text-white placeholder:text-[#6e7681] focus:border-[#2dd4bf]"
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
      </div>

      {/* Credit Packages (shown automatically when active packages/holiday offers exist) */}
      {packages.length > 0 && (
        <div className={cardClass}>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-[#0d9488]" />
            <h2
              className={`text-[15px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Credit Packages
            </h2>
          </div>
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-2 ${
                  isLight
                    ? "bg-white border-[#e5e7eb]"
                    : "bg-[#101214] border-[#232528]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold">
                      {pkg.name_en}
                    </span>
                    {pkg.badge && (
                      <span className="rounded-full bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-[10.5px] font-semibold px-2 py-0.5">
                        {pkg.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[20px] font-bold tabular-nums">
                    {pkg.total_credits} credits
                  </p>
                </div>
                <div className="flex items-baseline gap-2 text-[13.5px] font-medium">
                  <span>{pkg.price_etb.toLocaleString()} ETB</span>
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
        </div>
      )}

      {/* Billing History */}
      {transactions.length > 0 && (
        <div className={cardClass}>
          <h2
            className={`text-[15px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            History
          </h2>
          <div
            className={`mt-3 divide-y ${
              isLight ? "divide-[#e5e7eb]" : "divide-[#232528]"
            }`}
          >
            {transactions.slice(0, 10).map((tx) => (
              <div
                key={tx.id}
                className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
              >
                <div className="min-w-0">
                  <p
                    className={`font-medium truncate ${
                      isLight ? "text-[#111827]" : "text-[#e6edf3]"
                    }`}
                  >
                    {formatTxLabel(tx)}
                  </p>
                  <p
                    className={`text-[11.5px] ${
                      isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                    }`}
                  >
                    {formatTxDate(tx.created_at)}
                  </p>
                </div>
                <span
                  className={`font-semibold tabular-nums shrink-0 ${
                    tx.delta >= 0
                      ? "text-[#0d9488]"
                      : isLight
                      ? "text-[#4b5563]"
                      : "text-[#9ca3af]"
                  }`}
                >
                  {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
