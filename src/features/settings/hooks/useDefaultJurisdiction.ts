"use client";

import { useCallback, useEffect, useState } from "react";
import { ETHIOPIAN_REGIONS } from "@/features/gazettes/lib/libraryFormatters";
import { updateUserPreferences } from "@/lib/eli-api";

const STORAGE_KEY = "eli-default-jurisdiction";
const CHANGE_EVENT = "eli-jurisdiction-changed";
const VALID_CODES = new Set(["FDRE", ...ETHIOPIAN_REGIONS.map((r) => r.code)]);

export function getStoredJurisdiction(): string {
  if (typeof window === "undefined") return "FDRE";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)?.trim().toUpperCase();
    if (raw && VALID_CODES.has(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return "FDRE";
}

export function syncJurisdictionFromServer(code?: string | null): void {
  if (typeof window === "undefined" || !code) return;
  const normalized = code.trim().toUpperCase();
  if (!VALID_CODES.has(normalized)) return;
  try {
    if (window.localStorage.getItem(STORAGE_KEY) !== normalized) {
      window.localStorage.setItem(STORAGE_KEY, normalized);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

export function useDefaultJurisdiction() {
  const [defaultJurisdiction, setDefaultJurisdictionState] =
    useState<string>("FDRE");

  useEffect(() => {
    setDefaultJurisdictionState(getStoredJurisdiction());

    const sync = () => setDefaultJurisdictionState(getStoredJurisdiction());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setDefaultJurisdiction = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    const safeCode = VALID_CODES.has(normalized) ? normalized : "FDRE";
    setDefaultJurisdictionState(safeCode);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, safeCode);
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
    void updateUserPreferences({ default_jurisdiction: safeCode }).catch(() => {
      // Guest users stay on localStorage until sign-in
    });
  }, []);

  return { defaultJurisdiction, setDefaultJurisdiction };
}
