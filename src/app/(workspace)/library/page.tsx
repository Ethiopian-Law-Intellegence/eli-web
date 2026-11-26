"use client";

import React from "react";
import { GazetteLibraryView } from "@/features/gazettes/components/GazetteLibraryView";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";

export default function LibraryPage() {
  const { resolvedTheme, isLight } = useEliTheme();

  return (
    <div
      className={`relative flex flex-1 h-full min-w-0 overflow-hidden ${
        isLight ? "bg-white" : "bg-[#101214]"
      }`}
    >
      <GazetteLibraryView resolvedTheme={resolvedTheme} />
    </div>
  );
}
