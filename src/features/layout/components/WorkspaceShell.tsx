"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/features/layout/components/Sidebar";
import { Header } from "@/features/layout/components/Header";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";
import { fetchResearchSessions, type ResearchSessionSummary } from "@/lib/eli-api";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/research";
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [recentSessions, setRecentSessions] = useState<ResearchSessionSummary[]>([]);
  const { resolvedTheme, isLight } = useEliTheme();

  const loadHistory = useCallback(async () => {
    try {
      const items = await fetchResearchSessions(30);
      setRecentSessions(items);
    } catch {
      // Keep current list if API is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory, pathname]);

  useEffect(() => {
    const handler = () => {
      loadHistory();
    };
    window.addEventListener("eli-history-updated", handler);
    return () => window.removeEventListener("eli-history-updated", handler);
  }, [loadHistory]);

  const currentTab: "search" | "statutes" | "settings" = pathname.startsWith(
    "/settings"
  )
    ? "settings"
    : pathname.startsWith("/library")
    ? "statutes"
    : "search";

  const activeQueryId =
    pathname.startsWith("/research/") && pathname.split("/")[2]
      ? pathname.split("/")[2]
      : undefined;

  return (
    <AuthProvider resolvedTheme={resolvedTheme}>
      <div
        className={`flex h-screen w-full overflow-hidden ${
          isLight ? "bg-white text-[#111827]" : "bg-[#101214] text-[#e6edf3]"
        }`}
      >
        <Sidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          currentTab={currentTab}
          recentSessions={recentSessions}
          activeSessionId={activeQueryId}
          resolvedTheme={resolvedTheme}
        />

        <div
          className={`flex flex-col flex-1 min-w-0 h-screen overflow-hidden relative ${
            isLight ? "bg-white" : "bg-[#101214]"
          }`}
        >
          <Header resolvedTheme={resolvedTheme} />

          <div
            className={`flex flex-1 min-h-0 overflow-hidden ${
              isLight ? "bg-white" : "bg-[#101214]"
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
