"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Globe,
  LogOut,
  Send,
  Settings,
  User,
} from "lucide-react";
import { SeberLoader } from "@/components/SeberLogo";
import {
  useEliTheme,
  type ThemeMode,
} from "@/features/settings/hooks/useEliTheme";
import { useAuth } from "@/features/auth/context/AuthContext";
import { SharedLinksManager } from "@/features/settings/components/SharedLinksManager";
import { GeneralSettingsPanel } from "@/features/settings/components/GeneralSettingsPanel";
import { AccountSettingsPanel } from "@/features/settings/components/AccountSettingsPanel";
import { BillingSettingsPanel } from "@/features/settings/components/BillingSettingsPanel";

export type { ThemeMode };
export type SettingsTab = "general" | "accounts" | "billing" | "shared";

/**
 * Persistent Settings Sub-Layout (keeps Settings title + General/Account/Billing sub-sidebar mounted across tabs)
 */
export function SettingsSubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/settings/general";
  const { isLight } = useEliTheme();
  const { authenticated, loading: authLoading, logout, openLoginModal } = useAuth();

  if (authLoading) {
    return (
      <div
        className={`flex-1 flex items-center justify-center ${
          isLight ? "bg-white" : "bg-[#101214]"
        }`}
      >
        <SeberLoader
          size={28}
          layout="centered"
          label="Loading..."
          className={isLight ? "text-[#1C2429]" : "text-white"}
        />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div
        className={`flex-1 flex items-center justify-center px-4 ${
          isLight ? "bg-white text-[#111827]" : "bg-[#101214] text-white"
        }`}
      >
        <div
          className={`w-full max-w-sm rounded-2xl border p-6 text-center ${
            isLight
              ? "bg-[#f9fafb] border-[#e5e7eb]"
              : "bg-[#16181a] border-[#26292e]"
          }`}
        >
          <h1 className="text-[18px] font-semibold">Sign in to view Settings</h1>
          <p
            className={`mt-1.5 text-[13.5px] leading-relaxed ${
              isLight ? "text-[#6b7280]" : "text-[#9ca3af]"
            }`}
          >
            Sign in with your Telegram account to manage preferences, shared links, and your Seber AI profile.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1e8cc2] text-white font-medium text-[14px] py-2.5 px-4 transition-colors cursor-pointer"
            >
              <Send className="size-4" />
              <span>Sign in with Telegram</span>
            </button>
            <Link
              href="/research"
              className={`text-[13px] font-medium py-1.5 ${
                isLight
                  ? "text-[#6b7280] hover:text-[#111827]"
                  : "text-[#9ca3af] hover:text-white"
              }`}
            >
              Back to research
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeSection: SettingsTab =
    pathname.includes("/account")
      ? "accounts"
      : pathname.includes("/credits") || pathname.includes("/billing")
      ? "billing"
      : pathname.includes("/shared")
      ? "shared"
      : "general";

  const navLinkClass = (isActive: boolean) =>
    `w-full flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2.5 md:px-3.5 py-2 md:py-2.5 rounded-lg md:rounded-xl text-[13.5px] md:text-[14px] transition-colors cursor-pointer ${
      isActive
        ? isLight
          ? "bg-white md:bg-[#e6f0fa] text-[#111827] md:text-[#1565c0] font-medium shadow-xs md:shadow-none"
          : "bg-[#1e2228] md:bg-[#0c2135] text-white md:text-[#38bdf8] font-medium shadow-xs md:shadow-none"
        : isLight
        ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#f3f4f6] font-normal"
        : "text-[#9ca3af] hover:text-white hover:bg-[#16181a] font-normal"
    }`;

  return (
    <div
      className={`flex-1 overflow-y-auto ${
        isLight ? "bg-white" : "bg-[#101214]"
      }`}
    >
      <div className="w-full max-w-[860px] pt-3 md:pt-2 pb-10 px-4 sm:px-8 lg:pl-10">
        {/* Top Heading */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1
              className={`text-[22px] sm:text-[26px] font-semibold tracking-tight ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Settings
            </h1>
            <p
              className={`mt-0.5 sm:mt-1 text-[13.5px] sm:text-[14px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Manage your account and preferences
            </p>
          </div>

          {/* Mobile Sign out / Sign in compact action */}
          <div className="md:hidden shrink-0 pt-0.5">
            {authenticated ? (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLoginModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-[#229ED9] hover:bg-[#229ED9]/10 transition-colors cursor-pointer"
              >
                <Send className="size-3.5" />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Two-Column Settings Layout */}
        <div className="mt-5 md:mt-6 flex flex-col md:flex-row gap-5 md:gap-8 items-start">
          {/* Mobile Segmented Tab Bar / Desktop Sticky Left Sub-Navigation */}
          <nav
            className={`w-full md:w-[196px] shrink-0 md:sticky md:top-2 self-start grid grid-cols-4 gap-1 p-1 rounded-xl md:p-0 md:rounded-none md:bg-transparent md:flex md:flex-col md:space-y-1 md:gap-0 ${
              isLight ? "bg-[#f3f4f6]" : "bg-[#15171a]"
            }`}
          >
            {/* General -> /settings/general */}
            <Link
              href="/settings/general"
              className={navLinkClass(activeSection === "general")}
            >
              <Settings className="size-[16px] md:size-[17px] shrink-0" />
              <span>General</span>
            </Link>

            {/* Account -> /settings/accounts */}
            <Link
              href="/settings/accounts"
              className={navLinkClass(activeSection === "accounts")}
            >
              <User className="size-[16px] md:size-[17px] shrink-0" />
              <span>Account</span>
            </Link>

            {/* Credits -> /settings/credits */}
            <Link
              href="/settings/credits"
              className={navLinkClass(activeSection === "billing")}
            >
              <CreditCard className="size-[16px] md:size-[17px] shrink-0" />
              <span>Credits</span>
            </Link>

            {/* Shared links -> /settings/shared */}
            <Link
              href="/settings/shared"
              className={navLinkClass(activeSection === "shared")}
            >
              <Globe className="size-[16px] md:size-[17px] shrink-0" />
              <span className="truncate">Shared</span>
            </Link>

            {/* Desktop-only Divider + Sign out / Sign in */}
            <div
              className={`hidden md:block my-2.5 border-t ${
                isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
              }`}
            />

            {authenticated ? (
              <button
                type="button"
                onClick={logout}
                className="hidden md:flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-normal text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors cursor-pointer"
              >
                <LogOut className="size-[17px] shrink-0" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLoginModal()}
                className="hidden md:flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-[#229ED9] hover:bg-[#229ED9]/10 transition-colors cursor-pointer"
              >
                <Send className="size-[17px] shrink-0" />
                <span>Sign in</span>
              </button>
            )}
          </nav>

          {/* Right Content Column Slot */}
          <div className="flex-1 w-full max-w-[580px] space-y-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}


/**
 * Right-hand content for each Settings tab (/settings/general, /settings/accounts, /settings/shared)
 */
export function SettingsTabContent({
  activeSection,
}: {
  activeSection: SettingsTab;
}) {
  const { isLight } = useEliTheme();

  if (activeSection === "general") {
    return <GeneralSettingsPanel />;
  }

  if (activeSection === "shared") {
    const cardClass = `rounded-2xl border p-6 ${
      isLight
        ? "border-[#eceef1] bg-[#f9fafb]"
        : "border-[#232528] bg-[#141618]"
    }`;
    return <SharedLinksManager isLight={isLight} cardClass={cardClass} />;
  }

  if (activeSection === "accounts") {
    return <AccountSettingsPanel />;
  }

  if (activeSection === "billing") {
    return <BillingSettingsPanel />;
  }

  return null;
}
