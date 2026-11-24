"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Send, Settings, ShieldCheck } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  resolvedTheme?: "dark" | "light";
}

export function Header({ resolvedTheme = "light" }: HeaderProps) {
  const isLight = resolvedTheme === "light";
  const router = useRouter();
  const { user, authenticated, loading, openLoginModal, logout } = useAuth();

  const initials = (user?.full_name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <header
      className={`flex items-center justify-end px-7 py-3.5 shrink-0 relative z-30 ${
        isLight ? "bg-white" : "bg-[#101214]"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {!loading &&
          (authenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className={`size-9 rounded-full bg-[#0d9488] hover:bg-[#0f766e] text-white text-[13px] font-semibold inline-flex items-center justify-center transition-all cursor-pointer ring-2 ring-transparent focus:outline-none ${
                    isLight
                      ? "hover:ring-[#0d9488]/25"
                      : "hover:ring-[#2dd4bf]/30"
                  }`}
                >
                  {initials || "U"}
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className={
                  isLight
                    ? "bg-white border-[#e2e8f0] text-[#111827]"
                    : "bg-[#16181a] border-[#272a2e] text-[#e6edf3]"
                }
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13.5px] font-semibold truncate max-w-[170px]">
                        {user.full_name}
                      </span>
                      {user.kyc_status === "FAYDA_VERIFIED" && (
                        <ShieldCheck className="size-3.5 text-[#0d9488] shrink-0" />
                      )}
                    </div>
                    <span
                      className={`text-[12px] truncate max-w-[180px] ${
                        isLight ? "text-[#64748b]" : "text-[#8b949e]"
                      }`}
                    >
                      {user.telegram_username
                        ? `@${user.telegram_username}`
                        : user.email || "Telegram Account"}
                    </span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator
                  className={isLight ? "bg-[#eaecf0]" : "bg-[#232528]"}
                />

                <DropdownMenuItem
                  onSelect={() => router.push("/settings/accounts")}
                  className={
                    isLight
                      ? "text-[#374151] focus:bg-[#f3f4f6] focus:text-[#111827]"
                      : "text-[#d1d5db] focus:bg-[#22262c] focus:text-white"
                  }
                >
                  <Settings className="size-4 opacity-80" />
                  <span>Settings</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator
                  className={isLight ? "bg-[#eaecf0]" : "bg-[#232528]"}
                />

                <DropdownMenuItem
                  onSelect={() => {
                    logout();
                  }}
                  className={
                    isLight
                      ? "text-[#dc2626] focus:bg-[#fef2f2] focus:text-[#b91c1c]"
                      : "text-[#f87171] focus:bg-[#2a1618] focus:text-[#fca5a5]"
                  }
                >
                  <LogOut className="size-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#229ED9] hover:bg-[#1e8cc2] text-white px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer shadow-xs"
            >
              <Send className="size-3.5" />
              <span>Continue with Telegram</span>
            </button>
          ))}
      </div>
    </header>
  );
}
