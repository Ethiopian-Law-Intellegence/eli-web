"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  User,
  LogOut,
  ChevronDown,
  Check,
  ShieldCheck,
  Globe,
  Send,
  Landmark,
  MapPin,
  Languages,
} from "lucide-react";
import { SeberLoader } from "@/components/SeberLogo";
import { SharedLinksManager } from "@/features/settings/components/SharedLinksManager";
import { useEliTheme, ThemeMode } from "@/features/settings/hooks/useEliTheme";
import { useDefaultJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";
import {
  ETHIOPIAN_LANGUAGES,
  useResponseLanguage,
} from "@/features/settings/hooks/useResponseLanguage";
import { useAuth } from "@/features/auth/context/AuthContext";
import { ETHIOPIAN_REGIONS } from "@/features/gazettes/lib/libraryFormatters";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type { ThemeMode };
export type SettingsTab = "general" | "accounts" | "shared";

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
            className={`w-full md:w-[196px] shrink-0 md:sticky md:top-2 self-start grid grid-cols-3 gap-1 p-1 rounded-xl md:p-0 md:rounded-none md:bg-transparent md:flex md:flex-col md:space-y-1 md:gap-0 ${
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

            {/* Shared links -> /settings/shared */}
            <Link
              href="/settings/shared"
              className={navLinkClass(activeSection === "shared")}
            >
              <Globe className="size-[16px] md:size-[17px] shrink-0" />
              <span className="truncate">Shared links</span>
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
 * Right-hand content for each Settings tab (/settings/general, /settings/accounts, /settings/billings)
 */
export function SettingsTabContent({
  activeSection,
}: {
  activeSection: SettingsTab;
}) {
  const { theme, isLight, handleThemeChange } = useEliTheme();
  const { defaultJurisdiction, setDefaultJurisdiction } =
    useDefaultJurisdiction();
  const { responseLanguage, setResponseLanguage } = useResponseLanguage();
  const { user, authenticated, loading, openLoginModal } = useAuth();
  const [savedToast, setSavedToast] = useState(false);

  // Account page form state synced from real authenticated user
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [barNumber, setBarNumber] = useState("");

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
    }
  }, [user]);

  const initials = (user?.full_name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const roleLabel = (role: string) =>
    role
      .toLowerCase()
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const cardClass = `rounded-2xl border p-6 ${
    isLight
      ? "border-[#eceef1] bg-[#f9fafb]"
      : "border-[#232528] bg-[#141618]"
  }`;

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-[14px] focus:outline-none ${
    isLight
      ? "border-[#eaecf0] bg-white text-[#111827] focus:border-[#60a5fa]"
      : "border-[#272a2e] bg-[#101214] text-white focus:border-[#38bdf8]"
  }`;

  if (activeSection === "general") {
    return (
      <>
        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Display
          </h2>
          <p
            className={`mt-0.5 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Jurisdiction, theme, and language
          </p>

          {/* Default jurisdiction */}
          <div className="mt-5">
            <label
              className={`block text-[13.5px] font-medium mb-2 ${
                isLight ? "text-[#374151]" : "text-[#d1d5db]"
              }`}
            >
              Default jurisdiction
            </label>
            <Select
              value={defaultJurisdiction}
              onValueChange={setDefaultJurisdiction}
            >
              <SelectTrigger
                className={`w-full h-11 rounded-xl text-[14px] ${
                  isLight
                    ? "bg-white border-[#eaecf0] text-[#111827] hover:border-[#0d9488] focus:border-[#0d9488]"
                    : "bg-[#101214] border-[#272a2e] text-white hover:border-[#2dd4bf] focus:border-[#2dd4bf]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 truncate">
                  {defaultJurisdiction === "FDRE" ? (
                    <Landmark className="size-4 text-[#0d9488] shrink-0" />
                  ) : (
                    <MapPin className="size-4 text-[#0d9488] shrink-0" />
                  )}
                  <SelectValue placeholder="Select jurisdiction" />
                </div>
              </SelectTrigger>
              <SelectContent
                className={
                  isLight
                    ? "bg-white border-[#e2e8f0] text-[#111827]"
                    : "bg-[#16181a] border-[#272a2e] text-white"
                }
              >
                <SelectGroup>
                  <SelectLabel>Federal</SelectLabel>
                  <SelectItem
                    value="FDRE"
                    className={
                      isLight
                        ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
                        : "focus:bg-[#1f2937] focus:text-[#2dd4bf]"
                    }
                  >
                    Federal
                  </SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Regional</SelectLabel>
                  {ETHIOPIAN_REGIONS.map((region) => (
                    <SelectItem
                      key={region.code}
                      value={region.code}
                      disabled
                      className={
                        isLight
                          ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
                          : "focus:bg-[#1f2937] focus:text-[#2dd4bf]"
                      }
                    >
                      {region.label} (Coming soon)
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p
              className={`mt-1.5 text-[12px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Applied automatically to Research, Attach Law, and Library.
            </p>
          </div>

          {/* Select theme */}
          <div className="mt-5">
            <label
              className={`block text-[13.5px] font-medium mb-2.5 ${
                isLight ? "text-[#374151]" : "text-[#d1d5db]"
              }`}
            >
              Select theme:
            </label>
            <div className="flex items-center gap-2.5">
              {(["dark", "light", "system"] as ThemeMode[]).map((mode) => {
                const isSelected = theme === mode;
                const label =
                  mode === "dark"
                    ? "Dark"
                    : mode === "light"
                    ? "Light"
                    : "System";
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleThemeChange(mode)}
                    className={`px-4 py-2 rounded-xl text-[13.5px] font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? isLight
                          ? "border-[#60a5fa] bg-[#e6f0fa] text-[#1565c0]"
                          : "border-[#0284c7] bg-[#0c2135] text-[#38bdf8]"
                        : isLight
                        ? "border-[#eaecf0] bg-white text-[#4b5563] hover:text-[#111827] hover:bg-[#f3f4f6]"
                        : "border-[#272a2e] bg-[#1a1c1e] text-[#9ca3af] hover:text-white hover:bg-[#22252a]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div className="mt-5">
            <label
              className={`block text-[13.5px] font-medium mb-2 ${
                isLight ? "text-[#374151]" : "text-[#d1d5db]"
              }`}
            >
              Response language
            </label>
            <Select
              value={responseLanguage}
              onValueChange={setResponseLanguage}
            >
              <SelectTrigger
                className={`w-full h-11 rounded-xl text-[14px] ${
                  isLight
                    ? "bg-white border-[#eaecf0] text-[#111827] hover:border-[#0d9488] focus:border-[#0d9488]"
                    : "bg-[#101214] border-[#272a2e] text-white hover:border-[#2dd4bf] focus:border-[#2dd4bf]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <Languages className="size-4 text-[#0d9488] shrink-0" />
                  <SelectValue placeholder="Select language" />
                </div>
              </SelectTrigger>
              <SelectContent
                className={
                  isLight
                    ? "bg-white border-[#e2e8f0] text-[#111827]"
                    : "bg-[#16181a] border-[#272a2e] text-white"
                }
              >
                <SelectGroup>
                  <SelectLabel>Available</SelectLabel>
                  {ETHIOPIAN_LANGUAGES.filter((l) => l.available).map((lang) => (
                    <SelectItem
                      key={lang.code}
                      value={lang.code}
                      className={
                        isLight
                          ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
                          : "focus:bg-[#1f2937] focus:text-[#2dd4bf]"
                      }
                    >
                      {lang.nativeLabel
                        ? `${lang.label} (${lang.nativeLabel})`
                        : lang.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Other Ethiopian Languages</SelectLabel>
                  {ETHIOPIAN_LANGUAGES.filter((l) => !l.available).map((lang) => (
                    <SelectItem
                      key={lang.code}
                      value={lang.code}
                      disabled
                      className={
                        isLight
                          ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
                          : "focus:bg-[#1f2937] focus:text-[#2dd4bf]"
                      }
                    >
                      {lang.nativeLabel
                        ? `${lang.label} / ${lang.nativeLabel} (Coming soon)`
                        : `${lang.label} (Coming soon)`}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p
              className={`mt-1.5 text-[12px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Controls the language Seber AI uses when answering your research
              questions.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 rounded-xl text-white font-medium text-[13.5px] px-4 py-2 transition-colors cursor-pointer ${
              isLight
                ? "bg-[#0066cc] hover:bg-[#0052a3]"
                : "bg-[#0ea5e9] hover:bg-[#0284c7]"
            }`}
          >
            {savedToast && <Check className="size-4" />}
            <span>{savedToast ? "Preferences saved" : "Save preferences"}</span>
          </button>
        </div>
      </>
    );
  }

  if (activeSection === "shared") {
    return (
      <div className="space-y-5">
        <SharedLinksManager isLight={isLight} cardClass={cardClass} />
      </div>
    );
  }

  if (activeSection === "accounts") {
    if (loading) {
      return (
        <div className={cardClass}>
          <div className="flex items-center gap-2.5 py-6 text-sm text-[#64748b]">
            <SeberLoader size={16} className={isLight ? "text-[#1C2429]" : "text-white"} />
            <span>Loading account...</span>
          </div>
        </div>
      );
    }

    if (!authenticated || !user) {
      return (
        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Sign in to your account
          </h2>
          <p
            className={`mt-1 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Connect with Telegram to save your private legal research history
            and sync across Web and Telegram.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1e8cc2] text-white font-medium text-[13.5px] px-4 py-2.5 transition-colors cursor-pointer"
            >
              <Send className="size-4" />
              <span>Continue with Telegram</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Profile
          </h2>
          <p
            className={`mt-0.5 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Your authenticated Seber AI account details
          </p>

          <div className="mt-5 flex items-center gap-4">
            <div className="size-14 rounded-full font-semibold text-[18px] flex items-center justify-center shrink-0 bg-[#0d9488] text-white">
              {initials || "U"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p
                  className={`text-[15px] font-semibold truncate ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  {user.full_name}
                </p>
              </div>
              <p
                className={`text-[13px] mt-0.5 ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                {user.telegram_username
                  ? `@${user.telegram_username}`
                  : user.email || "Telegram Account"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                className={`block text-[13.5px] font-medium mb-1.5 ${
                  isLight ? "text-[#374151]" : "text-[#d1d5db]"
                }`}
              >
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>

            {user.telegram_username && (
              <div>
                <label
                  className={`block text-[13.5px] font-medium mb-1.5 ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                >
                  Telegram handle
                </label>
                <input
                  type="text"
                  value={`@${user.telegram_username}`}
                  disabled
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-[14px] opacity-75 cursor-not-allowed ${
                    isLight
                      ? "border-[#eaecf0] bg-[#f3f4f6] text-[#6b7280]"
                      : "border-[#272a2e] bg-[#101214] text-[#8b949e]"
                  }`}
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-xl text-white font-medium text-[13.5px] px-4 py-2 transition-colors cursor-pointer ${
                isLight
                  ? "bg-[#0066cc] hover:bg-[#0052a3]"
                  : "bg-[#0ea5e9] hover:bg-[#0284c7]"
              }`}
            >
              {savedToast && <Check className="size-4" />}
              <span>{savedToast ? "Account saved" : "Save changes"}</span>
            </button>
          </div>
        </div>

        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Authentication
          </h2>
          <p
            className={`mt-0.5 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Connected login providers and active security status
          </p>

          <div
            className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 ${
              isLight
                ? "border-[#eaecf0] bg-white"
                : "border-[#272a2e] bg-[#101214]"
            }`}
          >
            <div className="flex items-center gap-3">
              <Send className="size-5 text-[#229ED9]" />
              <div>
                <p
                  className={`text-[14px] font-medium ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  Telegram Account
                </p>
                <p
                  className={`text-[12.5px] ${
                    isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                  }`}
                >
                  {user.telegram_username
                    ? `@${user.telegram_username}`
                    : user.full_name}
                </p>
              </div>
            </div>
            <span
              className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${
                isLight
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : "bg-[#14291d] text-[#4ade80]"
              }`}
            >
              Connected
            </span>
          </div>

          {user.kyc_status === "FAYDA_VERIFIED" && (
            <div
              className={`mt-3 flex items-center justify-between rounded-xl border px-4 py-3 ${
                isLight
                  ? "border-[#eaecf0] bg-white"
                  : "border-[#272a2e] bg-[#101214]"
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-5 text-[#0d9488]" />
                <div>
                  <p
                    className={`text-[14px] font-medium ${
                      isLight ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    Fayda National ID (eKYC)
                  </p>
                  <p
                    className={`text-[12.5px] ${
                      isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                    }`}
                  >
                    Verified Ethiopian national identity
                  </p>
                </div>
              </div>
              <span
                className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${
                  isLight
                    ? "bg-[#dcfce7] text-[#15803d]"
                    : "bg-[#14291d] text-[#4ade80]"
                }`}
              >
                Verified
              </span>
            </div>
          )}
        </div>
      </>
    );
  }

  return null;
}
