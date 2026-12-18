"use client";

import { useCallback, useEffect, useState } from "react";
import { updateUserPreferences } from "@/lib/eli-api";

export type ResponseLanguage =
  | "auto"
  | "en"
  | "am"
  | "om"
  | "ti"
  | "so"
  | "sid"
  | "aa"
  | "wal";

export interface LanguageOption {
  readonly code: ResponseLanguage;
  readonly label: string;
  readonly nativeLabel?: string;
  readonly available: boolean;
}

export const ETHIOPIAN_LANGUAGES: readonly LanguageOption[] = [
  { code: "auto", label: "Auto (Match my question)", available: true },
  { code: "en", label: "English", available: true },
  { code: "am", label: "Amharic", nativeLabel: "አማርኛ", available: true },
  { code: "om", label: "Afaan Oromo", available: true },
  { code: "ti", label: "Tigrigna", nativeLabel: "ትግርኛ", available: true },
  { code: "so", label: "Somali", nativeLabel: "Af-Soomaali", available: true },
  { code: "sid", label: "Sidama", nativeLabel: "Sidaamu Afoo", available: true },
  { code: "aa", label: "Afar", nativeLabel: "Qafaraf", available: true },
  { code: "wal", label: "Wolaytta", available: true },
];

const STORAGE_KEY = "eli-response-language";
const CHANGE_EVENT = "eli-language-changed";
const VALID_CODES = new Set<ResponseLanguage>([
  "auto",
  "en",
  "am",
  "om",
  "ti",
  "so",
  "sid",
  "aa",
  "wal",
]);

export function getStoredResponseLanguage(): ResponseLanguage {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)?.trim().toLowerCase();
    if (raw && VALID_CODES.has(raw as ResponseLanguage)) {
      return raw as ResponseLanguage;
    }
  } catch {
    // ignore storage errors
  }
  return "auto";
}

export function syncResponseLanguageFromServer(code?: string | null): void {
  if (typeof window === "undefined" || !code) return;
  const norm = code.trim().toLowerCase() as ResponseLanguage;
  if (!VALID_CODES.has(norm)) return;
  try {
    if (window.localStorage.getItem(STORAGE_KEY) !== norm) {
      window.localStorage.setItem(STORAGE_KEY, norm);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

export function useResponseLanguage() {
  const [responseLanguage, setResponseLanguageState] =
    useState<ResponseLanguage>("auto");

  useEffect(() => {
    setResponseLanguageState(getStoredResponseLanguage());

    const sync = () => setResponseLanguageState(getStoredResponseLanguage());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setResponseLanguage = useCallback((code: string) => {
    const norm = code.trim().toLowerCase() as ResponseLanguage;
    const safe: ResponseLanguage = VALID_CODES.has(norm) ? norm : "auto";
    setResponseLanguageState(safe);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, safe);
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
    // Persist to DB when signed in so Telegram & Web stay 100% synced
    void updateUserPreferences(safe).catch(() => {
      // Guest users stay on localStorage until sign-in
    });
  }, []);

  return { responseLanguage, setResponseLanguage };
}
