"use client";

import React from "react";
import { BookOpen, FolderTree, Landmark, MapPin, Search, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ETHIOPIAN_REGIONS, type LibraryTab } from "../lib/libraryFormatters";

interface LibraryToolbarProps {
  activeTab: LibraryTab;
  onTabChange: (tab: LibraryTab) => void;
  lawsCount: number;
  topicsCount: number;
  selectedJurisdiction: string;
  onJurisdictionChange: (jurisdiction: string) => void;
  federalCount: number;
  regionCounts: Map<string, number>;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  isLight: boolean;
}

export function LibraryToolbar({
  activeTab,
  onTabChange,
  lawsCount,
  topicsCount,
  selectedJurisdiction,
  onJurisdictionChange,
  federalCount,
  regionCounts,
  searchTerm,
  onSearchChange,
  isLight,
}: LibraryToolbarProps) {
  const tabClass = (isActive: boolean) =>
    `inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13.5px] font-medium cursor-pointer transition-colors ${
      isActive
        ? "bg-[#0d9488] text-white"
        : isLight
        ? "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]"
        : "bg-[#1c1e20] text-[#9ca3af] hover:text-white"
    }`;

  const selectItemClass = isLight
    ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
    : "focus:bg-[#1f2937] focus:text-[#2dd4bf]";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => onTabChange("laws")}
          className={tabClass(activeTab === "laws")}
        >
          <BookOpen className="size-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">Laws ({lawsCount})</span>
            <span className="hidden sm:inline">
              Laws &amp; Decisions ({lawsCount})
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange("topics")}
          className={tabClass(activeTab === "topics")}
        >
          <FolderTree className="size-4 shrink-0" />
          <span className="truncate">Practice Areas ({topicsCount})</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full sm:w-auto">
        <div className="w-full sm:w-56">
          <Select
            value={selectedJurisdiction}
            onValueChange={onJurisdictionChange}
          >
            <SelectTrigger
              className={
                isLight
                  ? "bg-white border-[#e2e8f0] text-[#111827] hover:border-[#0d9488] focus:border-[#0d9488]"
                  : "bg-[#16181a] border-[#272a2e] text-white hover:border-[#2dd4bf] focus:border-[#2dd4bf]"
              }
            >
              <div className="flex items-center gap-2 min-w-0 truncate">
                {selectedJurisdiction === "FDRE" ? (
                  <Landmark className="size-3.5 text-[#0d9488] shrink-0" />
                ) : (
                  <MapPin className="size-3.5 text-[#0d9488] shrink-0" />
                )}
                <SelectValue placeholder="Select jurisdiction" />
              </div>
            </SelectTrigger>
            <SelectContent
              className={
                isLight
                  ? "bg-white border-[#e2e8f0] text-[#111827]"
                  : "bg-[#16181a] border-[#272a2e] text-white"
              }
            >
              <SelectGroup>
                <SelectLabel>Federal</SelectLabel>
                <SelectItem value="FDRE" className={selectItemClass}>
                  Federal ({federalCount})
                </SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Regional</SelectLabel>
                {ETHIOPIAN_REGIONS.map((region) => {
                  const count = regionCounts.get(region.code) ?? 0;
                  const hasData = count > 0;
                  return (
                    <SelectItem
                      key={region.code}
                      value={region.code}
                      disabled={!hasData}
                      className={selectItemClass}
                    >
                      {hasData
                        ? `${region.label} (${count})`
                        : `${region.label} (Coming soon)`}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              activeTab === "laws"
                ? "Search by law name or proclamation no..."
                : "Search practice areas or topics..."
            }
            className={`w-full pl-9 pr-8 py-2 rounded-xl border text-[16px] sm:text-[13.5px] outline-none ${
              isLight
                ? "bg-white border-[#e2e8f0] text-[#111827] focus:border-[#0d9488]"
                : "bg-[#16181a] border-[#272a2e] text-white focus:border-[#2dd4bf]"
            }`}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer ${
                isLight
                  ? "text-[#64748b] hover:text-[#111827]"
                  : "text-[#8b949e] hover:text-white"
              }`}
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
