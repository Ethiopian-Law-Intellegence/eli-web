"use client";

import React from "react";
import { MultiTurnThreadView } from "@/features/research/components/MultiTurnThreadView";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";

export default function ResearchWelcomePage() {
  const { resolvedTheme } = useEliTheme();
  return <MultiTurnThreadView resolvedTheme={resolvedTheme} />;
}
