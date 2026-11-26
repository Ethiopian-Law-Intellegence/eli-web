"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  User,
  Info,
  LogOut,
  ChevronDown,
  Check,
  ShieldCheck,
  CreditCard,
  Download,
  Send,
  Loader2,
  Landmark,
  MapPin,
  Languages,
} from "lucide-react";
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
export type SettingsTab = "general" | "accounts" | "billings";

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
  const { authenticated, logout, openLoginModal } = useAuth();

  const activeSection: SettingsTab =
    pathname.includes("/account")
      ? "accounts"
      : pathname.includes("/billing")
      ? "billings"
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
              Manage your account, billing, and preferences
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

            {/* Billing -> /settings/billings */}
            <Link
              href="/settings/billings"
              className={navLinkClass(activeSection === "billings")}
            >
              <Info className="size-[16px] md:size-[17px] shrink-0" />
              <span>Billing</span>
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
              Controls the language ELI uses when answering your research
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

  if (activeSection === "accounts") {
    if (loading) {
      return (
        <div className={cardClass}>
          <div className="flex items-center gap-2 py-6 text-sm text-[#64748b]">
            <Loader2 className="size-4 animate-spin text-[#0d9488]" />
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
            Your authenticated ELI account details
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
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                    isLight
                      ? "bg-teal-50 text-teal-800 border-teal-200"
                      : "bg-teal-950/50 text-teal-300 border-teal-800"
                  }`}
                >
                  {roleLabel(user.role)}
                </span>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  className={`block text-[13.5px] font-medium mb-1.5 ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                >
                  Designation
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Advocate & Legal Consultant"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  className={`block text-[13.5px] font-medium mb-1.5 ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                >
                  Bar license number
                </label>
                <input
                  type="text"
                  value={barNumber}
                  onChange={(e) => setBarNumber(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            </div>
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

  return (
    <>
      <div className={cardClass}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className={`text-[16px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Credits balance
            </h2>
            <p
              className={`mt-0.5 text-[13.5px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Available credits for legal research, drafting, and translations
            </p>
          </div>
          <div
            className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${
              isLight
                ? "border-[#eaecf0] bg-white"
                : "border-[#272a2e] bg-[#1a1c1e]"
            }`}
          >
            <svg
              className="size-[16px] text-[#e5a038] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="8" cy="15" r="4.5" />
              <path d="M10.5 7.5a5 5 0 0 1 8.5 3.5c0 1.6-.7 3-1.8 4" />
              <path d="M4.2 10A4.5 4.5 0 0 1 8 5.5" />
              <polyline points="6.2 4.5 8.5 5.5 7.2 7.8" />
              <path d="M18.8 16.5a4.5 4.5 0 0 1-5.3 2" />
              <polyline points="15.2 20 13 18.4 15 16.8" />
            </svg>
            <span
              className={`text-[15px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              23 credits
            </span>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-[13px] mb-2">
            <span className={isLight ? "text-[#4b5563]" : "text-[#9ca3af]"}>
              Monthly allocation used
            </span>
            <span
              className={`font-medium ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              23 / 50 remaining
            </span>
          </div>
          <div
            className={`w-full h-2 rounded-full overflow-hidden ${
              isLight ? "bg-[#eaecf0]" : "bg-[#232528]"
            }`}
          >
            <div
              className="h-full bg-[#0ea5e9] rounded-full"
              style={{ width: "46%" }}
            />
          </div>
        </div>

        <div
          className={`mt-6 flex items-center justify-between pt-4 border-t border-dashed ${
            isLight ? "border-[#eaecf0]" : "border-[#272a2e]"
          }`}
        >
          <span
            className={`text-[13px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Each deep research query uses 7 credits
          </span>
          <button
            type="button"
            className={`inline-flex items-center gap-1.5 rounded-xl text-white font-medium text-[13.5px] px-4 py-2 transition-colors cursor-pointer ${
              isLight
                ? "bg-[#0066cc] hover:bg-[#0052a3]"
                : "bg-[#0ea5e9] hover:bg-[#0284c7]"
            }`}
          >
            <CreditCard className="size-4" />
            <span>Top up credits</span>
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between">
          <div>
            <h2
              className={`text-[16px] font-semibold ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              Current subscription
            </h2>
            <p
              className={`mt-0.5 text-[13.5px] ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Your active plan and billing cycle
            </p>
          </div>
          <span
            className={`text-[12px] font-semibold px-3 py-1 rounded-full border ${
              isLight
                ? "border-[#60a5fa] bg-[#e6f0fa] text-[#1565c0]"
                : "border-[#0284c7] bg-[#0c2135] text-[#38bdf8]"
            }`}
          >
            Advocate Starter
          </span>
        </div>

        <div
          className={`mt-5 rounded-xl border p-4 flex items-center justify-between ${
            isLight
              ? "border-[#eaecf0] bg-white"
              : "border-[#272a2e] bg-[#101214]"
          }`}
        >
          <div>
            <p
              className={`text-[14px] font-medium ${
                isLight ? "text-[#111827]" : "text-white"
              }`}
            >
              ELI Professional Plan
            </p>
            <p
              className={`text-[13px] mt-0.5 ${
                isLight ? "text-[#6b7280]" : "text-[#8b949e]"
              }`}
            >
              Unlimited Gazette lookups, 500 monthly AI research credits
            </p>
          </div>
          <button
            type="button"
            className={`px-3.5 py-2 rounded-xl text-[13.5px] font-medium border transition-colors cursor-pointer ${
              isLight
                ? "border-[#eaecf0] bg-[#f8f9fa] text-[#111827] hover:bg-[#eef0f3]"
                : "border-[#272a2e] bg-[#1a1c1e] text-white hover:bg-[#22252a]"
            }`}
          >
            Upgrade plan
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <h2
          className={`text-[16px] font-semibold ${
            isLight ? "text-[#111827]" : "text-white"
          }`}
        >
          Billing history
        </h2>
        <p
          className={`mt-0.5 text-[13.5px] ${
            isLight ? "text-[#6b7280]" : "text-[#8b949e]"
          }`}
        >
          Download past receipts and invoices
        </p>

        <div
          className={`mt-4 rounded-xl border px-4 py-3 flex items-center justify-between text-[13.5px] ${
            isLight
              ? "border-[#eaecf0] bg-white text-[#4b5563]"
              : "border-[#272a2e] bg-[#101214] text-[#9ca3af]"
          }`}
        >
          <span>Nov 2026 · Starter Credit Allocation</span>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[#0ea5e9] hover:underline cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Receipt</span>
          </button>
        </div>
      </div>
    </>
  );
}
