"use client";

import React, { KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  AtSign,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronDown,
  Scale,
  Sparkles,
  Square,
  X,
  Zap,
} from "lucide-react";
import type { CorpusDocumentItem, ResearchMode } from "@/lib/eli-api";
import { MAX_QUERY_LENGTH } from "@/lib/api/research";
import { LawPickerCommand } from "./LawPickerCommand";

interface ResearchInputBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  isStreaming?: boolean;
  mode?: ResearchMode;
  onModeChange?: (mode: ResearchMode) => void;
  attachedDocs?: CorpusDocumentItem[];
  onAttachedDocsChange?: (docs: CorpusDocumentItem[]) => void;
  placeholder?: string;
  disabled?: boolean;
  resolvedTheme?: "dark" | "light";
}

const MODE_OPTIONS: Array<{
  value: ResearchMode;
  label: string;
  description: string;
  Icon: typeof Sparkles;
}> = [
  {
    value: "auto",
    label: "Auto",
    description: "Smart routing based on legal complexity",
    Icon: Sparkles,
  },
  {
    value: "fast",
    label: "Fast",
    description: "Direct single-step statute & Cassation lookup",
    Icon: Zap,
  },
  {
    value: "deep",
    label: "Deep Research",
    description: "Multi-issue plan + 7-Judge & repeal audit",
    Icon: BrainCircuit,
  },
];

export function ResearchInputBox({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming = false,
  mode = "auto",
  onModeChange,
  attachedDocs = [],
  onAttachedDocsChange,
  placeholder = "Ask an Ethiopian legal question...",
  disabled = false,
  resolvedTheme = "light",
}: ResearchInputBoxProps) {
  const isLight = resolvedTheme === "light";
  const [menuOpen, setMenuOpen] = useState(false);
  const [lawPickerOpen, setLawPickerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggeredByAtRef = useRef(false);

  const handleToggleDoc = (doc: CorpusDocumentItem) => {
    if (!onAttachedDocsChange) return;
    const exists = attachedDocs.some((d) => d.doc_code === doc.doc_code);
    const next = exists
      ? attachedDocs.filter((d) => d.doc_code !== doc.doc_code)
      : [...attachedDocs, doc];
    onAttachedDocsChange(next);
    if (triggeredByAtRef.current && value.endsWith("@")) {
      onChange(value.slice(0, -1));
      triggeredByAtRef.current = false;
    }
  };

  const handleTextChange = (nextVal: string) => {
    const clamped =
      nextVal.length > MAX_QUERY_LENGTH
        ? nextVal.slice(0, MAX_QUERY_LENGTH)
        : nextVal;
    onChange(clamped);
    if (
      onAttachedDocsChange &&
      clamped.length > value.length &&
      (clamped === "@" || /\s@$/.test(clamped))
    ) {
      triggeredByAtRef.current = true;
      setLawPickerOpen(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && value.trim()) {
        onSubmit();
      }
    }
  };

  const activeOption =
    MODE_OPTIONS.find((opt) => opt.value === mode) || MODE_OPTIONS[0];
  const ActiveIcon = activeOption.Icon;

  return (
    <div className="w-full max-w-[740px] mx-auto">
      <div
        className={`relative w-full rounded-2xl border px-3 sm:px-4 pt-3 sm:pt-3.5 pb-2 sm:pb-2.5 transition-all ${
          isLight
            ? "border-[#e2e5ea] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] focus-within:border-[#cbd5e1] focus-within:shadow-[0_4px_18px_rgba(15,23,42,0.07)]"
            : "border-[#272a2f] bg-[#16181b] shadow-[0_2px_12px_rgba(0,0,0,0.25)] focus-within:border-[#3b4048]"
        }`}
      >
        {/* Attached Laws Pills */}
        {attachedDocs.length > 0 && onAttachedDocsChange && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {attachedDocs.map((doc) => {
              const title = doc.title_en || doc.title_am || doc.doc_code;
              return (
                <span
                  key={doc.doc_code}
                  className={`inline-flex items-center gap-1.5 max-w-[240px] pl-2 pr-1.5 py-0.5 rounded-lg text-[12px] font-medium border ${
                    isLight
                      ? "bg-[#f0fdfa] border-[#99f6e4] text-[#0f766e]"
                      : "bg-[#132221] border-[#1f4d49] text-[#5eead4]"
                  }`}
                >
                  {doc.hierarchy_level === 5 ? (
                    <Scale className="size-3 shrink-0" />
                  ) : (
                    <BookOpen className="size-3 shrink-0" />
                  )}
                  <span className="truncate">{title}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleDoc(doc)}
                    aria-label={`Remove ${title}`}
                    className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {/* Text Area (16px on mobile prevents iOS Safari focus zoom) */}
        <textarea
          rows={2}
          value={value}
          maxLength={MAX_QUERY_LENGTH}
          onChange={(e) => handleTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full resize-none bg-transparent pr-2 pl-0.5 text-[16px] sm:text-[15.5px] focus:outline-none leading-relaxed min-h-[48px] sm:min-h-[50px] ${
            isLight
              ? "text-[#111827] placeholder:text-[#94a3b8]"
              : "text-[#e6edf3] placeholder:text-[#636b76]"
          }`}
        />

        {/* Claude-Style Integrated Composer Toolbar */}
        <div className="mt-2 flex items-center justify-between pt-1.5">
          {/* Left: Subtle Mode Dropdown + Quick Deep Research Toggle */}
          <div className="flex items-center gap-1.5" ref={menuRef}>
            {onModeChange && (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      isLight
                        ? "text-[#374151] hover:bg-[#f3f4f6]"
                        : "text-[#cbd5e1] hover:bg-[#23262b]"
                    }`}
                  >
                    <ActiveIcon className="size-3.5 text-[#0d9488]" />
                    <span>{activeOption.label}</span>
                    <ChevronDown className="size-3 opacity-60" />
                  </button>

                {menuOpen && (
                    <div
                      className={`absolute left-0 bottom-full mb-2 w-[260px] rounded-xl border p-1.5 z-50 shadow-lg ${
                        isLight
                          ? "bg-white border-[#e2e5ea]"
                          : "bg-[#1a1d21] border-[#2c3038]"
                      }`}
                    >
                      {MODE_OPTIONS.map((opt) => {
                        const Icon = opt.Icon;
                        const isSelected = mode === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              onModeChange(opt.value);
                              setMenuOpen(false);
                            }}
                            className={`w-full flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? isLight
                                  ? "bg-[#f3f4f6]"
                                  : "bg-[#252930]"
                                : isLight
                                ? "hover:bg-[#f8f9fa]"
                                : "hover:bg-[#22262c]"
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <Icon
                                className={`size-4 mt-0.5 shrink-0 ${
                                  isSelected
                                    ? "text-[#0d9488]"
                                    : isLight
                                    ? "text-[#64748b]"
                                    : "text-[#8b949e]"
                                }`}
                              />
                              <div className="min-w-0">
                                <p
                                  className={`text-[13px] font-medium leading-tight ${
                                    isLight ? "text-[#111827]" : "text-white"
                                  }`}
                                >
                                  {opt.label}
                                </p>
                                <p
                                  className={`text-[11.5px] mt-0.5 leading-snug ${
                                    isLight ? "text-[#64748b]" : "text-[#8b949e]"
                                  }`}
                                >
                                  {opt.description}
                                </p>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="size-3.5 text-[#0d9488] shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {onAttachedDocsChange && (
              <LawPickerCommand
                open={lawPickerOpen}
                onOpenChange={(open) => {
                  setLawPickerOpen(open);
                  if (!open) triggeredByAtRef.current = false;
                }}
                selectedDocs={attachedDocs}
                onToggleDoc={handleToggleDoc}
                onClearAll={() => onAttachedDocsChange([])}
                resolvedTheme={resolvedTheme}
                trigger={
                  <button
                    type="button"
                    title="Attach Ethiopian laws or proclamations (or type @)"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      attachedDocs.length > 0
                        ? isLight
                          ? "border-teal-200 bg-teal-50 text-teal-800"
                          : "border-teal-800 bg-teal-950/60 text-teal-300"
                        : isLight
                        ? "border-transparent text-[#64748b] hover:bg-[#f3f4f6] hover:text-[#111827]"
                        : "border-transparent text-[#8b949e] hover:bg-[#23262b] hover:text-white"
                    }`}
                  >
                    <AtSign className="size-3.5" />
                    <span>
                      {attachedDocs.length > 0 ? (
                        `${attachedDocs.length} ${
                          attachedDocs.length === 1 ? "Law" : "Laws"
                        }`
                      ) : (
                        <>
                          <span className="sm:hidden">Attach</span>
                          <span className="hidden sm:inline">Attach Law</span>
                        </>
                      )}
                    </span>
                  </button>
                }
              />
            )}
          </div>

          {/* Right: Character Counter (near cap) + Send or Stop Button */}
          <div className="flex items-center gap-2">
            {value.length >= Math.floor(MAX_QUERY_LENGTH * 0.85) && (
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  value.length >= MAX_QUERY_LENGTH
                    ? "text-amber-600 dark:text-amber-400"
                    : isLight
                    ? "text-[#64748b]"
                    : "text-[#8b949e]"
                }`}
                title={`Maximum ${MAX_QUERY_LENGTH.toLocaleString()} characters`}
              >
                {value.length.toLocaleString()} / {MAX_QUERY_LENGTH.toLocaleString()}
              </span>
            )}
            {isStreaming && onStop ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generation"
                title="Stop generation"
                className={`size-9 sm:size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isLight
                    ? "bg-[#111827] text-white hover:bg-[#374151]"
                    : "bg-white text-black hover:bg-neutral-200"
                }`}
              >
                <Square className="size-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                disabled={!value.trim() || disabled}
                aria-label="Submit message"
                className={`size-9 sm:size-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  value.trim() && !disabled
                    ? "bg-[#0d9488] text-white hover:bg-[#0f766e]"
                    : isLight
                    ? "bg-[#eef0f3] text-[#94a3b8] cursor-not-allowed"
                    : "bg-[#24272c] text-[#555d68] cursor-not-allowed"
                }`}
              >
                <ArrowUp className="size-4" strokeWidth={2.25} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Legal Disclaimer */}
      <p
        className={`mt-2.5 px-2 text-center text-[11.5px] leading-relaxed ${
          isLight ? "text-[#94a3b8]" : "text-[#636b76]"
        }`}
      >
        Seber AI is AI and can make mistakes. Please verify legal advice with a
        qualified advocate.
      </p>
    </div>
  );
}
