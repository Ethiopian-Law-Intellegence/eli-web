"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Gift, RefreshCw, Sparkles } from "lucide-react";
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
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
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
        fetchCreditTransactions(20),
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
        text: err instanceof Error ? err.message : "Could not redeem promo code.",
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
          <Skeleton resolvedTheme={resolvedTheme} className="h-5 w-36" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-10 w-28" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-4 w-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Credit Balance Overview */}
      <div className={cardClass}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className={`text-[12px] font-medium uppercase tracking-wider ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Available Credits
            </p>
            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span
                className={`text-[34px] font-bold tracking-tight tabular-nums ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                {wallet?.total_credits ?? 0}
              </span>
              <span
                className={`text-[13.5px] ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                credits
              </span>
            </div>
          </div>

          {wallet && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium ${
                isLight
                  ? "bg-white border-[#e5e7eb] text-[#374151]"
                  : "bg-[#1a1d21] border-[#272a2e] text-[#cbd5e1]"
              }`}
            >
              <RefreshCw className="size-3 text-[#0d9488]" />
              <span>Resets {formatResetDate(wallet.free_reset_at)}</span>
            </div>
          )}
        </div>

        {/* 3-Bucket Breakdown */}
        {wallet && (
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              {
                label: "Monthly free",
                value: wallet.free_credits,
                sub: `of ${wallet.monthly_free_amount}`,
              },
              {
                label: "Promo",
                value: wallet.promo_credits,
                sub: wallet.promo_expires_at
                  ? `Exp ${formatResetDate(wallet.promo_expires_at)}`
                  : "Bonus",
              },
              {
                label: "Purchased",
                value: wallet.purchased_credits,
                sub: "Never expires",
              },
            ].map((b) => (
              <div
                key={b.label}
                className={`rounded-xl border px-3.5 py-3 ${
                  isLight
                    ? "bg-white border-[#e5e7eb]"
                    : "bg-[#101214] border-[#232528]"
                }`}
              >
                <p
                  className={`text-[11.5px] font-medium ${
                    isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                  }`}
                >
                  {b.label}
                </p>
                <p
                  className={`mt-1 text-[19px] font-semibold tabular-nums ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  {b.value}
                </p>
                <p
                  className={`mt-0.5 text-[11px] truncate ${
                    isLight ? "text-[#9ca3af]" : "text-[#6e7681]"
                  }`}
                >
                  {b.sub}
                </p>
              </div>
            ))}
          </div>
        )}

        {wallet && (
          <p
            className={`mt-4 text-[12.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Fast research uses <strong className={isLight ? "text-[#111827]" : "text-white"}>{wallet.cost_fast_query} credit</strong> · Deep research uses{" "}
            <strong className={isLight ? "text-[#111827]" : "text-white"}>{wallet.cost_deep_query} credits</strong>. Failed or empty searches cost 0 credits.
          </p>
        )}
      </div>

      {/* Redeem Promo Code */}
      <div className={cardClass}>
        <div className="flex items-center gap-2">
          <Gift className="size-4 text-[#0d9488]" />
          <h2
            className={`text-[15px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Redeem Promo Code
          </h2>
        </div>
        <p
          className={`mt-1 text-[13px] ${
            isLight ? "text-[#6b7280]" : "text-[#8b949e]"
          }`}
        >
          Have a launch or holiday promo code? Enter it below to add bonus credits instantly.
        </p>

        <form onSubmit={handleRedeem} className="mt-3.5 flex gap-2">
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
            {redeeming ? "Applying..." : "Redeem"}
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

      {/* Active Credit Packages (only rendered when Admin activates packages / holiday offers) */}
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
                    {pkg.bonus_credits > 0 && (
                      <span className="ml-1.5 text-[12px] font-medium text-[#0d9488]">
                        (+{pkg.bonus_credits} bonus)
                      </span>
                    )}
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

      {/* Recent Activity Ledger */}
      {transactions.length > 0 && (
        <div className={cardClass}>
          <h2
            className={`text-[15px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Recent Credit Activity
          </h2>
          <div className="mt-3 divide-y divide-[#e5e7eb]/60 dark:divide-[#232528]">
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
                    {tx.note || tx.reason}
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
