"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Coins, Infinity as InfinityIcon } from "lucide-react";
import {
  fetchCreditWallet,
  type CreditWalletSummary,
} from "@/lib/eli-api";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";

export function HowCreditsWorkView() {
  const { isLight } = useEliTheme();
  const [wallet, setWallet] = useState<CreditWalletSummary | null>(null);

  useEffect(() => {
    fetchCreditWallet().then(setWallet);
  }, []);

  const fastCost = wallet?.cost_fast_query ?? 1;
  const deepCost = wallet?.cost_deep_query ?? 3;
  const monthlyFree = wallet?.monthly_free_amount ?? 100;

  const cardClass = `rounded-2xl border p-5 ${
    isLight
      ? "border-[#eceef1] bg-[#f9fafb]"
      : "border-[#232528] bg-[#141618]"
  }`;

  const actions = [
    {
      label: "Fast research",
      detail: "Quick legal lookup with verified Ethiopian statutory citations",
      cost: fastCost,
    },
    {
      label: "Deep research",
      detail: "Multi-step legal analysis across statutes, directives, and Cassation precedents",
      cost: deepCost,
    },
  ];

  return (
    <div className="space-y-5">
      <Link
        href="/settings/billing"
        className={`inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
          isLight
            ? "text-[#6b7280] hover:text-[#111827]"
            : "text-[#9ca3af] hover:text-white"
        }`}
      >
        <ArrowLeft className="size-3.5" />
        <span>Back to billing</span>
      </Link>

      <div>
        <h2
          className={`text-[22px] font-semibold tracking-tight ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          How credits work
        </h2>
        <p
          className={`mt-1 text-[13.5px] leading-relaxed ${
            isLight ? "text-[#6b7280]" : "text-[#8b949e]"
          }`}
        >
          Every completed research query on Seber AI uses credits. Here is how
          your balance refreshes and what each action uses.
        </p>
      </div>

      {/* Two Credit Pools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className={cardClass}>
          <div className="flex items-center gap-2">
            <Coins className="size-4 text-[#0d9488]" />
            <h3
              className={`text-[14.5px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Monthly credits
            </h3>
          </div>
          <div
            className={`mt-3 flex items-center gap-1.5 text-[12.5px] font-medium ${
              isLight ? "text-[#374151]" : "text-[#cbd5e1]"
            }`}
          >
            <Clock className="size-3.5 text-[#0d9488] shrink-0" />
            <span>Refresh every 30 days ({monthlyFree} credits)</span>
          </div>
          <p
            className={`mt-2 text-[12.5px] leading-relaxed ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Unused monthly credits reset at the start of each cycle and do not
            roll over.
          </p>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-2">
            <InfinityIcon className="size-4 text-[#0d9488]" />
            <h3
              className={`text-[14.5px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Top-up credits
            </h3>
          </div>
          <div
            className={`mt-3 flex items-center gap-1.5 text-[12.5px] font-medium ${
              isLight ? "text-[#374151]" : "text-[#cbd5e1]"
            }`}
          >
            <InfinityIcon className="size-3.5 text-[#0d9488] shrink-0" />
            <span>Never expire. Keep until used.</span>
          </div>
          <p
            className={`mt-2 text-[12.5px] leading-relaxed ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Purchased top-up credits are spent only after your monthly credits
            run out.
          </p>
        </div>
      </div>

      {/* Spend-Order Callout */}
      <div
        className={`rounded-xl border px-4 py-3 text-[13px] leading-relaxed ${
          isLight
            ? "bg-[#f0fdfa] border-[#ccfbf1] text-[#0f766e]"
            : "bg-[#132221] border-[#1f3b38] text-[#5eead4]"
        }`}
      >
        Monthly credits are always spent first. Your top-up balance is only
        touched once your monthly pool is empty, so nothing you pay for is
        wasted.
      </div>

      {/* Action Costs Table */}
      <div className={cardClass}>
        <h3
          className={`text-[15px] font-semibold ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          What each action uses
        </h3>
        <p
          className={`mt-0.5 text-[12.5px] ${
            isLight ? "text-[#6b7280]" : "text-[#8b949e]"
          }`}
        >
          Credits are charged only when an answer completes. Failed requests are
          never charged.
        </p>

        <div
          className={`mt-4 divide-y ${
            isLight ? "divide-[#e5e7eb]" : "divide-[#232528]"
          }`}
        >
          {actions.map((item) => (
            <div
              key={item.label}
              className="py-3 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p
                  className={`text-[13.5px] font-medium ${
                    isLight ? "text-[#111827]" : "text-[#e6edf3]"
                  }`}
                >
                  {item.label}
                </p>
                <p
                  className={`mt-0.5 text-[12px] ${
                    isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                  }`}
                >
                  {item.detail}
                </p>
              </div>
              <span
                className={`text-[14px] font-semibold tabular-nums shrink-0 ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                {item.cost}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
