"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Library,
  Plus,
  Settings,
  X,
  LogOut,
  Send,
  MoreHorizontal,
  Pin,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  deleteResearchSession,
  updateResearchSession,
  type ResearchSessionSummary,
} from "@/lib/eli-api";
import { useAuth } from "@/features/auth/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  onCloseDrawer?: () => void;
  onNavigate?: () => void;
  onOpenSearch?: () => void;
  isMobileDrawer?: boolean;
  currentTab: "search" | "statutes" | "settings";
  onNewResearch?: () => void;
  recentSessions: ResearchSessionSummary[];
  loadingSessions?: boolean;
  activeSessionId?: string;
  resolvedTheme?: "dark" | "light";
}

export function Sidebar({
  onCloseDrawer,
  onNavigate,
  onOpenSearch,
  isMobileDrawer = false,
  currentTab,
  onNewResearch,
  recentSessions,
  loadingSessions = false,
  activeSessionId,
  resolvedTheme = "light",
}: SidebarProps) {
  const isLight = resolvedTheme === "light";
  const router = useRouter();
  const { user, authenticated, loading: authLoading, openLoginModal, logout } =
    useAuth();

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const initials = (user?.full_name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const handleTogglePin = async (item: ResearchSessionSummary) => {
    try {
      await updateResearchSession(item.session_id, {
        is_pinned: !item.is_pinned,
      });
      window.dispatchEvent(new Event("eli-history-updated"));
    } catch {
      // ignore transient error
    }
  };

  const handleStartRename = (item: ResearchSessionSummary) => {
    setRenamingId(item.session_id);
    setRenameValue(item.title);
  };

  const handleCommitRename = async (sessionId: string) => {
    const trimmed = renameValue.trim();
    setRenamingId(null);
    if (!trimmed) return;
    try {
      await updateResearchSession(sessionId, { title: trimmed });
      window.dispatchEvent(new Event("eli-history-updated"));
    } catch {
      // ignore transient error
    }
  };

  const handleDelete = async (sessionId: string) => {
    try {
      await deleteResearchSession(sessionId);
      window.dispatchEvent(new Event("eli-history-updated"));
      if (activeSessionId === sessionId) {
        onNavigate?.();
        router.push("/research");
      }
    } catch {
      // ignore transient error
    }
  };

  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center gap-3 rounded-xl transition-colors cursor-pointer ${
      isMobileDrawer ? "px-3 py-2.5 text-[15px]" : "px-3 py-2 text-[14.5px]"
    } ${
      isActive
        ? isLight
          ? "bg-[#eef0f3] text-[#111827] font-medium"
          : "bg-[#1f2124] text-white font-normal"
        : isLight
        ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#eef0f3]/60"
        : "text-[#9ca3af] hover:text-white hover:bg-[#181a1d]"
    }`;

  return (
    <aside
      className={`flex flex-col justify-between shrink-0 h-[100dvh] ${
        isLight
          ? "bg-[#f8f9fa] border-r border-[#eaecf0]"
          : "bg-[#101214] border-r border-[#1f2227]"
      } ${isMobileDrawer ? "w-full" : "w-[252px]"}`}
    >
      <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
        {/* 1. Header */}
        {isMobileDrawer ? (
          <div className="flex items-center justify-between px-4 pt-4 pb-2.5 shrink-0">
            <Link
              href="/research"
              onClick={onNavigate}
              className="flex items-center gap-2.5"
            >
              <svg
                className="size-[22px] shrink-0 text-[#0d9488]"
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
              <span
                className={`text-[19px] font-semibold tracking-tight leading-none ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                ELI
              </span>
            </Link>
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close navigation menu"
              className={`p-2 -mr-1 rounded-lg transition-colors cursor-pointer ${
                isLight
                  ? "text-[#4b5563] hover:bg-[#e5e7eb] hover:text-[#111827]"
                  : "text-[#9ca3af] hover:bg-[#1f2124] hover:text-white"
              }`}
            >
              <X className="size-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center px-3.5 pt-3.5 pb-1.5 shrink-0">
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
              <span
                className={`text-[19px] font-semibold tracking-tight leading-none ${
                  isLight ? "text-[#111827]" : "text-white"
                }`}
              >
                ELI
              </span>
            </Link>
          </div>
        )}

        {/* 2. Top Navigation Menu (Claude pattern: + New, Search, Library) */}
        <nav
          className={`space-y-1 shrink-0 pt-2 ${
            isMobileDrawer ? "px-3" : "px-2.5"
          }`}
        >
          <Link
            href="/research"
            onClick={() => {
              onNewResearch?.();
              onNavigate?.();
            }}
            className={navItemClass(false)}
          >
            <Plus className="size-[18px] shrink-0" />
            <span>New</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              onOpenSearch?.();
            }}
            className={navItemClass(false)}
          >
            <Search className="size-[18px] shrink-0" />
            <span>Search</span>
          </button>

          <Link
            href="/library"
            onClick={onNavigate}
            className={navItemClass(currentTab === "statutes")}
          >
            <Library className="size-[18px] shrink-0" />
            <span>Library</span>
          </Link>
        </nav>

        {/* 3. Divider Above Recents */}
        <div
          className={`mx-3 my-3 border-t shrink-0 ${
            isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
          }`}
        />

        {/* 4. Spaced Recents List with Claude-style ... Dropdown */}
        <div
          className={`${
            isMobileDrawer ? "px-3" : "px-2.5"
          } flex flex-col flex-1 min-h-0 overflow-hidden`}
        >
            <p
              className={`text-[12.5px] font-medium px-3 mb-2 shrink-0 ${
                isLight ? "text-[#6b7280]" : "text-[#6e7681]"
              }`}
            >
              Recents
            </p>
            <div className="space-y-1.5 overflow-y-auto no-scrollbar flex-1 pb-3">
              {loadingSessions ? (
                <div
                  className="px-3 py-1.5 space-y-3"
                  aria-busy="true"
                  aria-label="Loading recent threads"
                >
                  {["w-5/6", "w-3/4", "w-11/12", "w-2/3"].map((width, idx) => (
                    <Skeleton
                      key={idx}
                      resolvedTheme={resolvedTheme}
                      className={`h-4 rounded-md ${width}`}
                    />
                  ))}
                </div>
              ) : recentSessions.length === 0 ? (
                <p
                  className={`px-3 py-2 text-[13px] ${
                    isLight ? "text-[#9ca3af]" : "text-[#6e7681]"
                  }`}
                >
                  No research threads yet
                </p>
              ) : (
                recentSessions.map((item) => {
                  const isActive =
                    currentTab === "search" &&
                    activeSessionId === item.session_id;
                  const isRenaming = renamingId === item.session_id;

                  if (isRenaming) {
                    return (
                      <div key={item.session_id} className="px-1.5 py-0.5">
                        <input
                          type="text"
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => handleCommitRename(item.session_id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCommitRename(item.session_id);
                            } else if (e.key === "Escape") {
                              setRenamingId(null);
                            }
                          }}
                          className={`w-full rounded-lg border px-2.5 py-1.5 text-[13.5px] outline-none ${
                            isLight
                              ? "bg-white border-[#0d9488] text-[#111827]"
                              : "bg-[#1a1d21] border-[#2dd4bf] text-white"
                          }`}
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.session_id}
                      className={`group relative flex items-center rounded-xl transition-colors ${
                        isActive
                          ? isLight
                            ? "bg-[#eef0f3] text-[#111827] font-medium"
                            : "bg-[#1f2124] text-white font-normal"
                          : isLight
                          ? "text-[#4b5563] hover:text-[#111827] hover:bg-[#eef0f3]/65"
                          : "text-[#9ca3af] hover:text-white hover:bg-[#181a1d]"
                      }`}
                    >
                      <Link
                        href={`/research/${item.session_id}`}
                        onClick={onNavigate}
                        title={item.title}
                        className={`flex items-center gap-2 min-w-0 flex-1 ${
                          isMobileDrawer
                            ? "pl-3 pr-1 py-2.5 text-[14.5px]"
                            : "pl-3 pr-1 py-2 text-[13.5px]"
                        }`}
                      >
                        {item.is_pinned && (
                          <Pin className="size-3 shrink-0 text-[#0d9488]" />
                        )}
                        <span className="truncate flex-1">{item.title}</span>
                      </Link>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label="Thread options"
                            onClick={(e) => e.stopPropagation()}
                            className={`mr-1.5 p-1 rounded-lg transition-opacity cursor-pointer shrink-0 ${
                              isActive || isMobileDrawer
                                ? "opacity-75 hover:opacity-100"
                                : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                            } ${
                              isLight
                                ? "hover:bg-[#dde1e6] text-[#4b5563]"
                                : "hover:bg-[#2a2d33] text-[#9ca3af] hover:text-white"
                            }`}
                          >
                            <MoreHorizontal className="size-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          sideOffset={4}
                          className={`w-44 rounded-xl p-1.5 ${
                            isLight
                              ? "bg-white border-[#e2e8f0] text-[#111827]"
                              : "bg-[#1c1e22] border-[#2d3036] text-[#e6edf3]"
                          }`}
                        >
                          <DropdownMenuItem
                            onSelect={() => handleTogglePin(item)}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                              isLight
                                ? "focus:bg-[#f3f4f6] focus:text-[#111827]"
                                : "focus:bg-[#272a30] focus:text-white"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <Pin className="size-3.5 opacity-75" />
                              <span>{item.is_pinned ? "Unpin" : "Pin"}</span>
                            </span>
                            <span className="text-[11px] font-mono opacity-45">
                              P
                            </span>
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onSelect={() => handleStartRename(item)}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                              isLight
                                ? "focus:bg-[#f3f4f6] focus:text-[#111827]"
                                : "focus:bg-[#272a30] focus:text-white"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <Pencil className="size-3.5 opacity-75" />
                              <span>Rename</span>
                            </span>
                            <span className="text-[11px] font-mono opacity-45">
                              R
                            </span>
                          </DropdownMenuItem>

                          <DropdownMenuSeparator
                            className={
                              isLight ? "bg-[#eaecf0] my-1" : "bg-[#2a2d33] my-1"
                            }
                          />

                          <DropdownMenuItem
                            onSelect={() => handleDelete(item.session_id)}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] cursor-pointer ${
                              isLight
                                ? "text-[#dc2626] focus:bg-[#fef2f2] focus:text-[#b91c1c]"
                                : "text-[#f87171] focus:bg-[#2a1618] focus:text-[#fca5a5]"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <Trash2 className="size-3.5" />
                              <span>Delete</span>
                            </span>
                            <span className="text-[11px] font-mono opacity-55">
                              D
                            </span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  );
                })
              )}
            </div>
          </div>
      </div>

      {/* 5. Bottom Footer */}
      <div className="shrink-0">
        {isMobileDrawer ? (
          <div
            className={`px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t flex items-center justify-between gap-3 ${
              isLight
                ? "border-[#eaecf0] bg-[#f8f9fa]"
                : "border-[#1f2227] bg-[#101214]"
            }`}
          >
            {!authLoading && authenticated && user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    router.push("/settings/accounts");
                  }}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <span className="size-8 rounded-full bg-[#0d9488] text-white text-[12px] font-semibold inline-flex items-center justify-center shrink-0">
                    {initials || "U"}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-[13.5px] font-medium truncate ${
                        isLight ? "text-[#111827]" : "text-white"
                      }`}
                    >
                      {user.full_name}
                    </p>
                    <p
                      className={`text-[11.5px] truncate ${
                        isLight ? "text-[#64748b]" : "text-[#8b949e]"
                      }`}
                    >
                      {user.telegram_username
                        ? `@${user.telegram_username}`
                        : "Signed in"}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate?.();
                      router.push("/settings/accounts");
                    }}
                    aria-label="Settings"
                    className={`p-2 rounded-lg cursor-pointer ${
                      isLight
                        ? "text-[#4b5563] hover:bg-[#e5e7eb]"
                        : "text-[#9ca3af] hover:bg-[#1f2124]"
                    }`}
                  >
                    <Settings className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate?.();
                      logout();
                    }}
                    aria-label="Sign out"
                    className={`p-2 rounded-lg cursor-pointer ${
                      isLight
                        ? "text-[#dc2626] hover:bg-[#fef2f2]"
                        : "text-[#f87171] hover:bg-[#2a1618]"
                    }`}
                  >
                    <LogOut className="size-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between w-full gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    openLoginModal();
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0d9488] text-white text-[13.5px] font-medium cursor-pointer"
                >
                  <Send className="size-3.5" />
                  <span>Sign in with Telegram</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    router.push("/settings");
                  }}
                  aria-label="Settings"
                  className={`p-2 rounded-lg cursor-pointer ${
                    isLight
                      ? "text-[#4b5563] hover:bg-[#e5e7eb]"
                      : "text-[#9ca3af] hover:bg-[#1f2124]"
                  }`}
                >
                  <Settings className="size-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div
              className={`mx-3 mb-1.5 border-t ${
                isLight ? "border-[#eaecf0]" : "border-[#1f2227]"
              }`}
            />
            <div className="px-2.5 pb-3 pt-1">
              <Link
                href="/settings"
                className={navItemClass(currentTab === "settings")}
              >
                <Settings className="size-[18px] shrink-0" />
                <span>Settings</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
