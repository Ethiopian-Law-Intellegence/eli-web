"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Landmark, MapPin, Scale } from "lucide-react";
import {
  fetchCorpusDocuments,
  type CorpusDocumentItem,
} from "@/lib/eli-api";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETHIOPIAN_REGIONS,
  isFederalJurisdiction,
  matchRegionCode,
} from "@/features/gazettes/lib/libraryFormatters";
import { useDefaultJurisdiction } from "@/features/settings/hooks/useDefaultJurisdiction";

let cachedDocs: CorpusDocumentItem[] | null = null;
let inflightDocsPromise: Promise<CorpusDocumentItem[]> | null = null;

export function loadCorpusDocsOnce(): Promise<CorpusDocumentItem[]> {
  if (cachedDocs) return Promise.resolve(cachedDocs);
  if (!inflightDocsPromise) {
    inflightDocsPromise = fetchCorpusDocuments()
      .then((docs) => {
        cachedDocs = docs;
        return docs;
      })
      .finally(() => {
        inflightDocsPromise = null;
      });
  }
  return inflightDocsPromise;
}

interface LawPickerCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDocs: CorpusDocumentItem[];
  onToggleDoc: (doc: CorpusDocumentItem) => void;
  onClearAll?: () => void;
  resolvedTheme?: "dark" | "light";
  trigger: React.ReactNode;
}

export function LawPickerCommand({
  open,
  onOpenChange,
  selectedDocs,
  onToggleDoc,
  onClearAll,
  resolvedTheme = "light",
  trigger,
}: LawPickerCommandProps) {
  const isLight = resolvedTheme === "light";
  const { defaultJurisdiction } = useDefaultJurisdiction();
  const [docs, setDocs] = useState<CorpusDocumentItem[]>(cachedDocs ?? []);
  const [loading, setLoading] = useState(!cachedDocs);
  const [selectedJurisdiction, setSelectedJurisdiction] =
    useState<string>(defaultJurisdiction);

  useEffect(() => {
    setSelectedJurisdiction(defaultJurisdiction);
  }, [defaultJurisdiction]);

  useEffect(() => {
    if (!open) return;
    if (cachedDocs) {
      setDocs(cachedDocs);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    loadCorpusDocsOnce()
      .then((items) => {
        if (!cancelled) {
          setDocs(items);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const { federalCount, regionCounts } = useMemo(() => {
    let federal = 0;
    const byRegion = new Map<string, number>();
    for (const d of docs) {
      if (isFederalJurisdiction(d.jurisdiction_code)) {
        federal += 1;
      } else {
        const rCode = matchRegionCode(d.jurisdiction_code);
        if (rCode) byRegion.set(rCode, (byRegion.get(rCode) ?? 0) + 1);
      }
    }
    return { federalCount: federal, regionCounts: byRegion };
  }, [docs]);

  const scopedDocs = useMemo(() => {
    return docs.filter((d) => {
      if (selectedJurisdiction === "FDRE") {
        return isFederalJurisdiction(d.jurisdiction_code);
      }
      return matchRegionCode(d.jurisdiction_code) === selectedJurisdiction;
    });
  }, [docs, selectedJurisdiction]);

  const selectedCodes = useMemo(
    () => new Set(selectedDocs.map((d) => d.doc_code)),
    [selectedDocs]
  );

  const grouped = useMemo(() => {
    const constitution: CorpusDocumentItem[] = [];
    const codesAndProcs: CorpusDocumentItem[] = [];
    const regsAndDirs: CorpusDocumentItem[] = [];
    const cassation: CorpusDocumentItem[] = [];

    for (const d of scopedDocs) {
      if (d.hierarchy_level === 1) constitution.push(d);
      else if (d.hierarchy_level === 2) codesAndProcs.push(d);
      else if (d.hierarchy_level === 3 || d.hierarchy_level === 4)
        regsAndDirs.push(d);
      else if (d.hierarchy_level === 5) cassation.push(d);
    }

    return [
      { label: "Constitution", items: constitution },
      { label: "Codes & Proclamations", items: codesAndProcs },
      { label: "Regulations & Directives", items: regsAndDirs },
      { label: "Cassation Decisions", items: cassation },
    ].filter((g) => g.items.length > 0);
  }, [scopedDocs]);

  const itemClass = isLight
    ? "text-[#111827] data-[selected=true]:bg-[#f0fdfa] data-[selected=true]:text-[#0f766e]"
    : "text-[#e6edf3] data-[selected=true]:bg-[#1f2937] data-[selected=true]:text-[#2dd4bf]";

  const selectItemClass = isLight
    ? "focus:bg-[#f0fdfa] focus:text-[#0f766e]"
    : "focus:bg-[#1f2937] focus:text-[#2dd4bf]";

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={8}
        collisionPadding={16}
        avoidCollisions
        className={`w-[min(calc(100vw-24px),400px)] max-h-[min(360px,calc(var(--radix-popover-content-available-height)-8px))] flex flex-col overflow-hidden ${
          isLight
            ? "bg-white border-[#e2e5ea] text-[#111827]"
            : "bg-[#1a1d21] border-[#2c3038] text-[#e6edf3]"
        }`}
      >
        {/* Jurisdiction Selector (Federal default + Regional Coming soon) */}
        <div
          className={`px-2.5 py-2 border-b ${
            isLight
              ? "border-[#eaecf0] bg-[#f8fafc]"
              : "border-[#272a2f] bg-[#14171a]"
          }`}
        >
          <Select
            value={selectedJurisdiction}
            onValueChange={setSelectedJurisdiction}
          >
            <SelectTrigger
              className={`h-8 text-[12.5px] ${
                isLight
                  ? "bg-white border-[#e2e8f0] text-[#111827] hover:border-[#0d9488] focus:border-[#0d9488]"
                  : "bg-[#16181a] border-[#272a2e] text-white hover:border-[#2dd4bf] focus:border-[#2dd4bf]"
              }`}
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

        <Command className="bg-transparent flex-1 min-h-0">
          <div
            className={
              isLight
                ? "[&_[data-slot=command-input-wrapper]]:border-[#eaecf0]"
                : "[&_[data-slot=command-input-wrapper]]:border-[#272a2f]"
            }
          >
            <CommandInput placeholder="Search laws, proclamations, or Cassation vols..." />
          </div>

          <CommandList className="max-h-[220px] flex-1">
            {loading ? (
              <div className="p-3 space-y-2.5">
                {["w-4/5", "w-3/4", "w-11/12", "w-2/3"].map((w, i) => (
                  <Skeleton
                    key={i}
                    resolvedTheme={resolvedTheme}
                    className={`h-4 ${w}`}
                  />
                ))}
              </div>
            ) : (
              <>
                <CommandEmpty>No matching Ethiopian laws found.</CommandEmpty>
                {grouped.map((group) => (
                  <CommandGroup key={group.label} heading={group.label}>
                    {group.items.map((doc) => {
                      const isSelected = selectedCodes.has(doc.doc_code);
                      const title = doc.title_en || doc.title_am || doc.doc_code;
                      const searchValue = [
                        doc.title_en,
                        doc.title_am,
                        doc.official_number,
                        doc.doc_code,
                      ]
                        .filter(Boolean)
                        .join(" ");

                      return (
                        <CommandItem
                          key={doc.id}
                          value={searchValue}
                          onSelect={() => onToggleDoc(doc)}
                          className={itemClass}
                        >
                          {doc.hierarchy_level === 5 ? (
                            <Scale className="size-3.5 shrink-0 text-[#0d9488]" />
                          ) : (
                            <BookOpen className="size-3.5 shrink-0 text-[#0d9488]" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium leading-snug">
                              {title}
                            </p>
                            {doc.official_number && (
                              <p
                                className={`text-[11px] truncate ${
                                  isLight ? "text-[#64748b]" : "text-[#8b949e]"
                                }`}
                              >
                                {doc.official_number}
                              </p>
                            )}
                          </div>
                          {isSelected && (
                            <Check className="size-4 shrink-0 text-[#0d9488]" />
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                ))}
              </>
            )}
          </CommandList>

          {selectedDocs.length > 0 && onClearAll && (
            <div
              className={`flex items-center justify-between px-3 py-2 border-t text-[11.5px] ${
                isLight
                  ? "border-[#eaecf0] bg-[#f8fafc] text-[#64748b]"
                  : "border-[#272a2f] bg-[#14171a] text-[#8b949e]"
              }`}
            >
              <span>
                {selectedDocs.length}{" "}
                {selectedDocs.length === 1 ? "law" : "laws"} attached
              </span>
              <button
                type="button"
                onClick={onClearAll}
                className="font-medium text-[#0d9488] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
