"use client";

import React, { KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  BrainCircuit,
  Check,
  ChevronDown,
  Sparkles,
  Square,
  Zap,
} from "lucide-react";
import type { ResearchMode } from "@/lib/eli-api";

interface ResearchInputBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  isStreaming?: boolean;
  mode?: ResearchMode;
  onModeChange?: (mode: ResearchMode) => void;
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
  placeholder = "Ask an Ethiopian legal question...",
  disabled = false,
  resolvedTheme = "light",
}: ResearchInputBoxProps) {
  const isLight = resolvedTheme === "light";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
        className={`relative w-full rounded-2xl border px-4 pt-3.5 pb-2.5 transition-all ${
          isLight
            ? "border-[#e2e5ea] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] focus-within:border-[#cbd5e1] focus-within:shadow-[0_4px_18px_rgba(15,23,42,0.07)]"
            : "border-[#272a2f] bg-[#16181b] shadow-[0_2px_12px_rgba(0,0,0,0.25)] focus-within:border-[#3b4048]"
        }`}
      >
        {/* Text Area */}
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full resize-none bg-transparent pr-2 pl-0.5 text-[15px] sm:text-[15.5px] focus:outline-none leading-relaxed min-h-[50px] ${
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

                <button
                  type="button"
                  onClick={() =>
                    onModeChange(mode === "deep" ? "auto" : "deep")
                  }
                  title="Toggle multi-step Deep Research mode"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    mode === "deep"
                      ? isLight
                        ? "border-teal-200 bg-teal-50 text-teal-800"
                        : "border-teal-800 bg-teal-950/60 text-teal-300"
                      : isLight
                      ? "border-transparent text-[#64748b] hover:bg-[#f3f4f6] hover:text-[#111827]"
                      : "border-transparent text-[#8b949e] hover:bg-[#23262b] hover:text-white"
                  }`}
                >
                  <BrainCircuit className="size-3.5" />
                  <span className="hidden sm:inline">Deep Research</span>
                </button>
              </>
            )}
          </div>

          {/* Right: Send or Stop Button */}
          <div className="flex items-center gap-2">
            {isStreaming && onStop ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generation"
                title="Stop generation"
                className={`size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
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
                className={`size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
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
        className={`mt-2 text-center text-[11.5px] ${
          isLight ? "text-[#94a3b8]" : "text-[#555d68]"
        }`}
      >
        ELI is an AI legal research assistant grounded in Ethiopian statutes and
        Cassation precedents. Verify advice with a qualified advocate.
      </p>
    </div>
  );
}
