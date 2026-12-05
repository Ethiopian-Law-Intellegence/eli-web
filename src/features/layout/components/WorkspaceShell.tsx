"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/features/layout/components/Sidebar";
import { Header } from "@/features/layout/components/Header";
import { SearchCommandDialog } from "@/features/layout/components/SearchCommandDialog";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";
import { fetchResearchSessions, type ResearchSessionSummary } from "@/lib/eli-api";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/research";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSessions, setRecentSessions] = useState<ResearchSessionSummary[]>([]);

  // Global Ctrl+K / Cmd+K shortcut for Claude-style Search Dialog
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const { resolvedTheme, isLight } = useEliTheme();

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const loadHistory = useCallback(async () => {
    try {
      const items = await fetchResearchSessions(30);
      setRecentSessions(items);
    } catch {
      // Keep current list if API is temporarily unreachable
    } finally {
      setLoadingSessions(false);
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

  const activeSessionTitle = activeQueryId
    ? recentSessions.find((s) => s.session_id === activeQueryId)?.title
    : undefined;

  const mobileTitle =
    activeSessionTitle ||
    (currentTab === "statutes"
      ? "Library"
      : currentTab === "settings"
      ? "Settings"
      : "Seber AI");

  return (
    <AuthProvider resolvedTheme={resolvedTheme}>
      <div
        className={`flex h-[100dvh] w-full overflow-hidden ${
          isLight ? "bg-white text-[#111827]" : "bg-[#101214] text-[#e6edf3]"
        }`}
      >
        {/* Desktop Sidebar (permanently expanded) */}
        <div className="hidden md:flex shrink-0">
          <Sidebar
            onOpenSearch={() => setSearchOpen(true)}
            currentTab={currentTab}
            recentSessions={recentSessions}
            loadingSessions={loadingSessions}
            activeSessionId={activeQueryId}
            resolvedTheme={resolvedTheme}
          />
        </div>

        {/* Mobile Slide-Over Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-0 z-50 flex md:hidden"
          >
            <div className="relative z-10 flex w-[86vw] max-w-[320px] h-full shadow-2xl">
              <Sidebar
                onCloseDrawer={() => setMobileMenuOpen(false)}
                onNavigate={() => setMobileMenuOpen(false)}
                onOpenSearch={() => setSearchOpen(true)}
                isMobileDrawer
                currentTab={currentTab}
                recentSessions={recentSessions}
                loadingSessions={loadingSessions}
                activeSessionId={activeQueryId}
                resolvedTheme={resolvedTheme}
              />
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 bg-black/45 backdrop-blur-[1.5px] cursor-pointer"
            />
          </div>
        )}

        <SearchCommandDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          recentSessions={recentSessions}
          resolvedTheme={resolvedTheme}
        />

        <div
          className={`flex flex-col flex-1 min-w-0 h-[100dvh] overflow-hidden relative ${
            isLight ? "bg-white" : "bg-[#101214]"
          }`}
        >
          <Header
            resolvedTheme={resolvedTheme}
            mobileTitle={mobileTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />

          <div
            className={`flex flex-1 min-h-0 min-w-0 overflow-hidden ${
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
