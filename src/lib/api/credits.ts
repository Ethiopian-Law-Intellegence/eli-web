/**
 * Credits, wallet balance, promo code redemption, and package API helpers.
 */

import { ELI_API_BASE } from "./config";

export interface CreditWalletSummary {
  total_credits: number;
  free_credits: number;
  promo_credits: number;
  purchased_credits: number;
  monthly_free_amount: number;
  monthly_reset_mode: string;
  free_reset_at: string;
  promo_expires_at: string | null;
  cost_fast_query: number;
  cost_deep_query: number;
  credits_enabled: boolean;
}

export interface CreditTransactionItem {
  id: string;
  bucket: string;
  delta: number;
  balance_after: number;
  reason: string;
  note: string | null;
  reference_id: string | null;
  created_at: string;
}

export interface CreditPackageItem {
  id: string;
  slug: string;
  name_en: string;
  name_am: string | null;
  badge: string | null;
  credits_amount: number;
  bonus_credits: number;
  total_credits: number;
  price_etb: number;
  original_price_etb: number | null;
  starts_at: string | null;
  ends_at: string | null;
}

export interface PromoRedeemResult {
  ok: boolean;
  message: string;
  credits_granted: number;
  wallet: CreditWalletSummary | null;
}

export async function fetchCreditWallet(): Promise<CreditWalletSummary | null> {
  try {
    const res = await fetch(`${ELI_API_BASE}/credits/wallet`, {
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) return null;
    return (await res.json()) as CreditWalletSummary;
  } catch {
    return null;
  }
}

export async function fetchCreditTransactions(
  limit = 25
): Promise<CreditTransactionItem[]> {
  try {
    const res = await fetch(`${ELI_API_BASE}/credits/transactions?limit=${limit}`, {
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) return [];
    return (await res.json()) as CreditTransactionItem[];
  } catch {
    return [];
  }
}

export async function fetchCreditPackages(): Promise<CreditPackageItem[]> {
  try {
    const res = await fetch(`${ELI_API_BASE}/credits/packages`, {
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) return [];
    return (await res.json()) as CreditPackageItem[];
  } catch {
    return [];
  }
}

export async function redeemPromoCode(
  code: string
): Promise<PromoRedeemResult> {
  const res = await fetch(`${ELI_API_BASE}/credits/promo/redeem`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: code.trim() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Could not redeem promo code. Please check the code and try again."
    );
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("seber-credits-updated"));
  }
  return data as PromoRedeemResult;
}
