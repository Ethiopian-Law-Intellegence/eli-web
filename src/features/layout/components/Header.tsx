"use client";

import React from "react";
import { Scale } from "lucide-react";

interface HeaderProps {
  resolvedTheme?: "dark" | "light";
}

export function Header({ resolvedTheme = "light" }: HeaderProps) {
  const isLight = resolvedTheme === "light";

  return (
    <header
      className={`flex items-center justify-end px-7 py-3.5 shrink-0 relative z-30 ${
        isLight ? "bg-white" : "bg-[#101214]"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium ${
            isLight
              ? "border-[#eaecf0] bg-[#f8f9fa] text-[#374151]"
              : "border-[#272a2e] bg-[#16181a] text-[#cbd5e1]"
          }`}
        >
          <span className="size-2 rounded-full bg-[#10b981]" />
          <Scale className="size-3.5 text-[#0d9488]" />
          <span>FDRE Legal Database</span>
        </div>
      </div>
    </header>
  );
}
