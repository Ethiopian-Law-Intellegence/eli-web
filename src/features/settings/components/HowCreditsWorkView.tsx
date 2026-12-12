"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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

  const divider = isLight ? "border-[#e5e7eb]" : "border-[#232528]";
  const heading = isLight ? "text-[#111827]" : "text-white";
  const muted = isLight ? "text-[#6b7280]" : "text-[#8b949e]";

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/settings/billing"
          className={`inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${muted} ${
            isLight ? "hover:text-[#111827]" : "hover:text-white"
          }`}
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to billing</span>
        </Link>

        <h2
          className={`mt-4 text-[20px] font-semibold tracking-tight ${heading}`}
        >
          How credits work
        </h2>
      </div>

      {/* Credit Types */}
      <section className={`divide-y border-t border-b ${divider}`}>
        <div className="py-4">
          <p className={`text-[14px] font-medium ${heading}`}>
            Monthly credits
          </p>
          <p className={`mt-1 text-[13.5px] leading-relaxed ${muted}`}>
            You receive {monthlyFree} free credits every 30 days. Unused monthly
            credits reset at the start of each cycle.
          </p>
        </div>

        <div className="py-4">
          <p className={`text-[14px] font-medium ${heading}`}>
            Top-up &amp; promo credits
          </p>
          <p className={`mt-1 text-[13.5px] leading-relaxed ${muted}`}>
            Never expire. Monthly credits are always used first before touching
            your top-up balance.
          </p>
        </div>
      </section>

      {/* Credit Usage */}
      <section>
        <h3 className={`text-[14px] font-semibold ${heading}`}>
          Credits per question
        </h3>

        <div className={`mt-3 divide-y border-t border-b ${divider}`}>
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className={`text-[14px] font-medium ${heading}`}>Fast</p>
              <p className={`text-[12.5px] ${muted}`}>Standard legal answer</p>
            </div>
            <span className={`text-[14px] font-medium tabular-nums ${heading}`}>
              {fastCost} {fastCost === 1 ? "credit" : "credits"}
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className={`text-[14px] font-medium ${heading}`}>Deep</p>
              <p className={`text-[12.5px] ${muted}`}>In-depth legal research</p>
            </div>
            <span className={`text-[14px] font-medium tabular-nums ${heading}`}>
              {deepCost} {deepCost === 1 ? "credit" : "credits"}
            </span>
          </div>
        </div>

        <p className={`mt-3 text-[12.5px] ${muted}`}>
          You are only charged when an answer is delivered.
        </p>
      </section>
    </div>
  );
}
