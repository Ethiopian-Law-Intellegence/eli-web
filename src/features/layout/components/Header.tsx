"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Menu,
  Send,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { CreditIcon } from "@/components/icons/CreditIcon";
import { useAuth } from "@/features/auth/context/AuthContext";
import { fetchCreditWallet } from "@/lib/eli-api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  resolvedTheme?: "dark" | "light";
  mobileTitle?: string;
  onOpenMobileMenu?: () => void;
  onOpenSearch?: () => void;
}

export function Header({
  resolvedTheme = "light",
  mobileTitle = "Seber AI",
  onOpenMobileMenu,
}: HeaderProps) {
  const isLight = resolvedTheme === "light";
  const router = useRouter();
  const { user, authenticated, loading, openLoginModal, logout } = useAuth();
  const [creditBalance, setCreditBalance] = useState<number | null>(null);

  const loadCredits = useCallback(async () => {
    if (!authenticated) {
      setCreditBalance(null);
      return;
    }
    const wallet = await fetchCreditWallet();
    if (wallet) {
      setCreditBalance(wallet.total_credits);
    }
  }, [authenticated]);

  useEffect(() => {
    loadCredits();
    const handler = () => {
      loadCredits();
    };
    window.addEventListener("seber-credits-updated", handler);
    window.addEventListener("eli-history-updated", handler);
    return () => {
      window.removeEventListener("seber-credits-updated", handler);
      window.removeEventListener("eli-history-updated", handler);
    };
  }, [loadCredits]);

  const initials = (user?.full_name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const showMobileTitle =
    mobileTitle && mobileTitle !== "Seber AI" && mobileTitle !== "ELI";

  return (
    <header
      className={`flex items-center justify-between md:justify-end h-14 md:h-auto px-4 sm:px-7 md:py-3.5 shrink-0 relative z-30 ${
        isLight
          ? "bg-white/95 backdrop-blur-sm"
          : "bg-[#101214]/95 backdrop-blur-sm"
      }`}
    >
      {/* Mobile Left: Clean Hamburger Menu (+ subtle title only on inner pages) */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1 md:hidden">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className={`size-9 inline-flex items-center justify-center -ml-1.5 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isLight
                ? "text-[#374151] active:bg-[#f3f4f6] hover:bg-[#f3f4f6]"
                : "text-[#9ca3af] active:bg-[#1f2124] hover:bg-[#1f2124]"
            }`}
          >
            <Menu className="size-5" strokeWidth={1.75} />
          </button>
        )}
        {showMobileTitle && (
          <span
            className={`text-[15px] font-medium tracking-tight truncate ${
              isLight ? "text-[#111827]" : "text-[#e6edf3]"
            }`}
          >
            {mobileTitle}
          </span>
        )}
      </div>

      {/* Right (Mobile & Desktop): Credit Balance Pill + Profile Avatar Dropdown / Sign In */}
      <div className="flex items-center gap-2.5 shrink-0">
        {!loading && authenticated && creditBalance !== null && (
          <Link
            href="/settings/billing"
            title="Billing"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold tabular-nums transition-colors ${
              creditBalance === 0
                ? isLight
                  ? "bg-red-50 border-red-200 text-red-700 hover:border-red-300"
                  : "bg-red-950/40 border-red-900/70 text-red-300 hover:border-red-700"
                : creditBalance <= 10
                ? isLight
                  ? "bg-amber-50 border-amber-200 text-amber-800 hover:border-amber-300"
                  : "bg-amber-950/35 border-amber-900/60 text-amber-300 hover:border-amber-700"
                : isLight
                ? "bg-[#f8f9fa] border-[#e2e8f0] text-[#111827] hover:border-[#0d9488]"
                : "bg-[#16181a] border-[#26292e] text-white hover:border-[#2dd4bf]"
            }`}
          >
            <CreditIcon
              className={`size-4 shrink-0 ${
                creditBalance === 0
                  ? "text-red-500"
                  : creditBalance <= 10
                  ? "text-amber-500"
                  : "text-[#f59e0b]"
              }`}
            />
            <span>{creditBalance}</span>
          </Link>
        )}
        {!loading &&
          (authenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className={`size-9 rounded-full overflow-hidden bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13px] font-semibold inline-flex items-center justify-center transition-all cursor-pointer ring-2 ring-transparent focus:outline-none ${
                    isLight
                      ? "hover:ring-[#0d9488]/25"
                      : "hover:ring-[#2dd4bf]/30"
                  }`}
                >
                  {user.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="size-full object-cover"
                    />
                  ) : (
                    initials || "U"
                  )}
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className={
                  isLight
                    ? "bg-white border-[#e2e8f0] text-[#111827]"
                    : "bg-[#16181a] border-[#272a2e] text-[#e6edf3]"
                }
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13.5px] font-semibold truncate max-w-[170px]">
                        {user.full_name}
                      </span>
                      {user.kyc_status === "FAYDA_VERIFIED" && (
                        <ShieldCheck className="size-3.5 text-[#0d9488] shrink-0" />
                      )}
                    </div>
                    <span
                      className={`text-[12px] truncate max-w-[180px] ${
                        isLight ? "text-[#64748b]" : "text-[#8b949e]"
                      }`}
                    >
                      {user.telegram_username
                        ? `@${user.telegram_username}`
                        : user.email || "Telegram Account"}
                    </span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator
                  className={isLight ? "bg-[#eaecf0]" : "bg-[#232528]"}
                />

                <DropdownMenuItem
                  onSelect={() => router.push("/settings/accounts")}
                  className={
                    isLight
                      ? "text-[#374151] focus:bg-[#f3f4f6] focus:text-[#111827]"
                      : "text-[#d1d5db] focus:bg-[#22262c] focus:text-white"
                  }
                >
                  <Settings className="size-4 opacity-80" />
                  <span>Settings</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator
                  className={isLight ? "bg-[#eaecf0]" : "bg-[#232528]"}
                />

                <DropdownMenuItem
                  onSelect={() => {
                    logout();
                  }}
                  className={
                    isLight
                      ? "text-[#dc2626] focus:bg-[#fef2f2] focus:text-[#b91c1c]"
                      : "text-[#f87171] focus:bg-[#2a1618] focus:text-[#fca5a5]"
                  }
                >
                  <LogOut className="size-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#229ED9] hover:bg-[#1e8cc2] text-white px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-medium transition-colors cursor-pointer shadow-xs"
            >
              <Send className="size-3.5" />
              <span className="sm:hidden">Sign in</span>
              <span className="hidden sm:inline">Continue with Telegram</span>
            </button>
          ))}
      </div>
    </header>
  );
}
