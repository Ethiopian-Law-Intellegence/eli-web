"use client";

import React from "react";
import Link from "next/link";
import {
  Search,
  Library,
  ChevronLeft,
  ChevronRight,
  Plus,
  Settings,
} from "lucide-react";
import type { ResearchSessionSummary } from "@/lib/eli-api";

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  currentTab: "search" | "statutes" | "settings";
  onNewResearch?: () => void;
  recentSessions: ResearchSessionSummary[];
  activeSessionId?: string;
  resolvedTheme?: "dark" | "light";
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  currentTab,
  onNewResearch,
  recentSessions,
  activeSessionId,
  resolvedTheme = "light",
}: SidebarProps) {
  const isLight = resolvedTheme === "light";

  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[14.5px] transition-colors cursor-pointer ${
      isActive
        ? isLight
          ? "bg-[#eef0f3] text-[#111827] font-medium"
          : "bg-[#1f2124] text-white font-normal"
        : isLight
        ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#eef0f3]/60"
        : "text-[#9ca3af] hover:text-white hover:bg-[#181a1d]"
    } ${isCollapsed ? "justify-center px-0" : ""}`;

  return (
    <aside
      className={`flex flex-col justify-between transition-all duration-200 shrink-0 h-screen ${
        isLight ? "bg-[#f8f9fa]" : "bg-[#101214]"
      } ${isCollapsed ? "w-16" : "w-[248px]"}`}
    >
      <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
        {/* 1. Header: Logo + ELI + Collapse Chevron */}
        <div className="flex items-center justify-between px-3.5 pt-3.5 pb-1 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <svg
              className="size-[24px] shrink-0 text-[#0d9488]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
              <path d="M12 22V12" />
              <path d="M21 7l-9 5" />
              <path d="M3 7l9 5" />
              <circle
                cx="12"
                cy="12"
                r="2.5"
                fill={isLight ? "#f8f9fa" : "#101214"}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            {!isCollapsed && (
              <span
                className={`text-[19px] font-semibold tracking-tight leading-none ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                ELI
              </span>
            )}
          </Link>

          <button
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`p-1 rounded-md transition-colors cursor-pointer ${
              isLight
                ? "text-[#6b7280] hover:text-[#111827]"
                : "text-[#6e7681] hover:text-white"
            }`}
          >
            {isCollapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
          </button>
        </div>

        {/* 2. New Research Button */}
        <div className="px-2.5 pt-2.5 pb-1 shrink-0">
          <Link
            href="/research"
            onClick={onNewResearch}
            className={`w-full cursor-pointer flex items-center gap-2.5 text-[14.5px] font-normal py-1 px-2.5 rounded-lg transition-colors ${
              isLight
                ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#eef0f3]/60"
                : "text-[#9ca3af] hover:text-white hover:bg-[#181a1d]"
            } ${isCollapsed ? "justify-center px-0" : ""}`}
          >
            <Plus className="size-[18px] shrink-0" />
            {!isCollapsed && <span>New Research</span>}
          </Link>
        </div>

        {/* 3. Main Navigation */}
        <nav className="space-y-0.5 px-2.5 shrink-0 pt-0.5">
          <Link
            href="/research"
            title={isCollapsed ? "Research" : undefined}
            className={navItemClass(currentTab === "search")}
          >
            <Search className="size-[18px] shrink-0" />
            {!isCollapsed && <span>Research</span>}
          </Link>

          <Link
            href="/library"
            title={isCollapsed ? "Library" : undefined}
            className={navItemClass(currentTab === "statutes")}
          >
            <Library className="size-[18px] shrink-0" />
            {!isCollapsed && <span>Library</span>}
          </Link>
        </nav>

        {/* 4. Divider Above Recents */}
        {!isCollapsed && (
          <div
            className={`mx-3 my-2 border-t shrink-0 ${
              isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
            }`}
          />
        )}

        {/* 5. Real Persisted Recents from PostgreSQL */}
        {!isCollapsed && (
          <div className="px-2.5 flex flex-col flex-1 min-h-0 overflow-hidden">
            <p
              className={`text-[12px] font-normal px-2.5 mb-1 shrink-0 ${
                isLight ? "text-[#6b7280]" : "text-[#6e7681]"
              }`}
            >
              Recents
            </p>
            <div className="space-y-0.5 overflow-y-auto no-scrollbar flex-1 pb-1">
              {recentSessions.length === 0 ? (
                <p
                  className={`px-2.5 py-2 text-[12.5px] ${
                    isLight ? "text-[#9ca3af]" : "text-[#6e7681]"
                  }`}
                >
                  No research threads yet
                </p>
              ) : (
                recentSessions.map((item) => {
                  const isActive =
                    currentTab === "search" && activeSessionId === item.session_id;
                  return (
                    <Link
                      key={item.session_id}
                      href={`/research/${item.session_id}`}
                      title={item.title}
                      className={`group w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
                        isActive
                          ? isLight
                            ? "bg-[#eef0f3] text-[#111827] font-medium"
                            : "bg-[#1f2124] text-white font-normal"
                          : isLight
                          ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#eef0f3]/60"
                          : "text-[#9ca3af] hover:text-white hover:bg-[#181a1d]"
                      }`}
                    >
                      <span className="truncate flex-1">{item.title}</span>
                      {item.turn_count > 1 && (
                        <span
                          className={`text-[10.5px] font-mono px-1.5 py-0.2 rounded-full shrink-0 ${
                            isLight
                              ? "bg-[#e5e7eb] text-[#4b5563]"
                              : "bg-[#26292e] text-[#9ca3af]"
                          }`}
                        >
                          {item.turn_count}
                        </span>
                      )}
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* 6. Minimal Settings Footer (No login/account until implemented later) */}
      <div className="shrink-0">
        {!isCollapsed && (
          <div
            className={`mx-3 mb-1.5 border-t ${
              isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
            }`}
          />
        )}
        <div className="px-2.5 pb-3 pt-1">
          <Link
            href="/settings/general"
            title={isCollapsed ? "Settings" : undefined}
            className={navItemClass(currentTab === "settings")}
          >
            <Settings className="size-[18px] shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Link>
        </div>
      </div>
    </aside>
  );
}
