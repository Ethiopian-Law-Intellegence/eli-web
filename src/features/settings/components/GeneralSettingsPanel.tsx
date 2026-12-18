"use client";

import React, { useState } from "react";
import {
  Check,
  Landmark,
  Languages,
  MapPin,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";
import { useEliTheme, type ThemeMode } from "@/features/settings/hooks/useEliTheme";
import { ETHIOPIAN_REGIONS } from "@/features/gazettes/lib/libraryFormatters";
import { useDefaultJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";
import {
  ETHIOPIAN_LANGUAGES,
  useResponseLanguage,
} from "@/features/settings/hooks/useResponseLanguage";
import { useAuth } from "@/features/auth/context/AuthContext";
import { updateUserPreferences } from "@/lib/eli-api";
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

export function GeneralSettingsPanel() {
  const { theme, isLight, handleThemeChange } = useEliTheme();
  const { defaultJurisdiction, setDefaultJurisdiction } =
    useDefaultJurisdiction();
  const { responseLanguage, setResponseLanguage } = useResponseLanguage();
  const { authenticated } = useAuth();
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const cardClass = `rounded-2xl border p-6 ${
    isLight
      ? "border-[#eceef1] bg-[#f9fafb]"
      : "border-[#232528] bg-[#141618]"
  }`;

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
                  <SelectLabel>Response Languages</SelectLabel>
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
                {ETHIOPIAN_LANGUAGES.some((l) => !l.available) && (
                  <>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>Other Ethiopian Languages</SelectLabel>
                      {ETHIOPIAN_LANGUAGES.filter((l) => !l.available).map(
                        (lang) => (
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
                        )
                      )}
                    </SelectGroup>
                  </>
                )}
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
