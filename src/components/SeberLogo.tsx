"use client";

import React from "react";

export const SEBER_MARK_PATH =
  "M 24.50 8.00 L 53.00 8.00 L 44.00 17.00 L 24.50 17.00 A 3.00 3.00 0 0 0 23.19 22.70 L 44.76 33.21 A 12.00 12.00 0 0 1 39.50 56.00 L 11.00 56.00 L 20.00 47.00 L 39.50 47.00 A 3.00 3.00 0 0 0 40.81 41.30 L 19.24 30.79 A 12.00 12.00 0 0 1 24.50 8.00 Z";

interface SeberLogoProps {
  /** Pixel size of the Seber Ribbon "S" mark (default 26) */
  size?: number;
  /** Show the `Seber` wordmark beside the mark */
  showWordmark?: boolean;
  /** Visual surface theme for mark and wordmark colors */
  theme?: "light" | "dark" | "auto";
  /** Optional className for wrapper */
  className?: string;
}

/**
 * Seber AI Unbroken Unified Ribbon "S" flat 2D trademark logo.
 * Constructed from concentric tangent circles with 45-degree precision tips.
 */
export function SeberLogo({
  size = 26,
  showWordmark = false,
  theme = "auto",
  className = "",
}: SeberLogoProps) {
  const markColor =
    theme === "light"
      ? "text-[#1C2429]"
      : theme === "dark"
        ? "text-white"
        : "text-[#1C2429] dark:text-white";

  const wordColor =
    theme === "light"
      ? "text-[#1C2429]"
      : theme === "dark"
        ? "text-white"
        : "text-[#1C2429] dark:text-white";

  return (
    <span className={`group inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="6 6 52 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 transition-transform duration-200 ease-out group-hover:scale-[1.04] ${markColor}`}
        aria-hidden="true"
      >
        <path d={SEBER_MARK_PATH} fill="currentColor" />
      </svg>

      {showWordmark && (
        <span
          className={`text-[18px] font-semibold leading-none tracking-[-0.03em] ${wordColor}`}
        >
          Seber
        </span>
      )}
    </span>
  );
}

interface SeberLoaderProps {
  /** Pixel size of the animated Seber mark (default 16) */
  size?: number;
  /** Optional label shown beside or below the animated mark */
  label?: string;
  /** Layout direction when label is provided */
  layout?: "inline" | "centered";
  /** Optional className for outer wrapper or svg */
  className?: string;
}

/**
 * Branded Seber AI loading indicator using the Unified Ribbon "S" mark
 * with a smooth breathing pulse instead of generic spinner icons.
 */
export function SeberLoader({
  size = 16,
  label,
  layout = "inline",
  className = "",
}: SeberLoaderProps) {
  const svg = (
    <svg
      width={size}
      height={size}
      viewBox="6 6 52 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 seber-loader-breathe ${!label ? className : ""}`}
      aria-hidden="true"
    >
      <path d={SEBER_MARK_PATH} fill="currentColor" />
    </svg>
  );

  if (!label) {
    return svg;
  }

  if (layout === "centered") {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 ${className}`}
        role="status"
        aria-live="polite"
      >
        {svg}
        <span className="text-xs font-medium tracking-wide opacity-70">
          {label}
        </span>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      {svg}
      <span>{label}</span>
    </span>
  );
}
