"use client";

import React from "react";
import { GazetteLibraryView } from "@/features/gazettes/components/GazetteLibraryView";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";

export default function LibraryPage() {
  const { resolvedTheme, isLight } = useEliTheme();

  return (
    <div
      className={`relative flex flex-col flex-1 h-full overflow-y-auto ${
        isLight ? "bg-white" : "bg-[#101214]"
      }`}
    >
      <GazetteLibraryView resolvedTheme={resolvedTheme} />
    </div>
  );
}
