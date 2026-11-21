"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";

export type ThemeMode = "dark" | "light" | "system";

export const THEME_STORAGE_KEY = "eli_theme_mode";

interface EliThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: "dark" | "light";
  isLight: boolean;
  handleThemeChange: (newTheme: ThemeMode) => void;
}

const EliThemeContext = createContext<EliThemeContextValue | null>(null);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function writeThemeCookie(mode: ThemeMode) {
  if (typeof document !== "undefined") {
    document.cookie = `${THEME_STORAGE_KEY}=${mode}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export function EliThemeProvider({
  initialTheme = "dark",
  children,
}: {
  initialTheme?: ThemeMode;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);
  const [systemPrefersLight, setSystemPrefersLight] = useState<boolean>(false);

  useIsomorphicLayoutEffect(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    if (saved === "dark" || saved === "light" || saved === "system") {
      setTheme(saved);
      writeThemeCookie(saved);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, initialTheme);
      writeThemeCookie(initialTheme);
    }

    const mq = window.matchMedia("(prefers-color-scheme: light)");
    setSystemPrefersLight(mq.matches);

    const mqListener = (e: MediaQueryListEvent) => {
      setSystemPrefersLight(e.matches);
    };
    mq.addEventListener("change", mqListener);
    return () => mq.removeEventListener("change", mqListener);
  }, [initialTheme]);

  const handleThemeChange = useCallback((newTheme: ThemeMode) => {
    setTheme(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    writeThemeCookie(newTheme);
  }, []);

  const resolvedTheme: "dark" | "light" =
    theme === "system" ? (systemPrefersLight ? "light" : "dark") : theme;

  return React.createElement(
    EliThemeContext.Provider,
    {
      value: {
        theme,
        resolvedTheme,
        isLight: resolvedTheme === "light",
        handleThemeChange,
      },
    },
    children
  );
}

export function useEliTheme(): EliThemeContextValue {
  const ctx = useContext(EliThemeContext);
  if (!ctx) {
    throw new Error("useEliTheme must be used within an EliThemeProvider");
  }
  return ctx;
}
