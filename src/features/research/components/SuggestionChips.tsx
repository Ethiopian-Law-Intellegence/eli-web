"use client";

import React from "react";

interface SuggestionChipsProps {
  onSelectQuery: (query: string) => void;
  resolvedTheme?: "dark" | "light";
}

const ETHIOPIAN_STARTER_PROMPTS = [
  {
    label: "Startup Tax Exemptions",
    query:
      "What tax exemptions and incentives are available for designated startups under Ethiopian Startup Proclamation No. 1396/2024?",
  },
  {
    label: "NBE Foreign Exchange Rules",
    query:
      "What are the key rules for foreign currency accounts and remittances under NBE Foreign Exchange Directive FXD/01/2024 and its 2026 amendments?",
  },
  {
    label: "Cassation: Legitimate Defense",
    query:
      "What are the binding Federal Supreme Court Cassation Division requirements for legitimate defense and proportionality under the Ethiopian Criminal Code?",
  },
  {
    label: "በአማርኛ · ንግድ ሕግ (PLC)",
    query:
      "በአዲሱ የኢትዮጵያ ንግድ ሕግ (አዋጅ ቁጥር 1243/2013) መሠረት ኃላፊነቱ የተወሰነ የግል ማኅበር (PLC) ለማቋቋም የሚያስፈልጉ መስፈርቶች ምንድን ናቸው?",
  },
  {
    label: "What can Seber AI do?",
    query: "What can you do?",
  },
];

export function SuggestionChips({
  onSelectQuery,
  resolvedTheme = "light",
}: SuggestionChipsProps) {
  const isLight = resolvedTheme === "light";

  const chipClass = `cursor-pointer inline-flex items-center rounded-full border px-3.5 py-1.5 sm:px-4 sm:py-2 text-[12.5px] sm:text-[13.5px] font-normal transition-colors shadow-none ${
    isLight
      ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#374151] hover:border-[#cbd5e1] hover:bg-[#eef0f3] hover:text-[#111827]"
      : "border-[#24272c] bg-[#16181b] text-[#b4bcc8] hover:border-[#383d46] hover:bg-[#1e2023] hover:text-white"
  }`;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
      {ETHIOPIAN_STARTER_PROMPTS.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelectQuery(item.query)}
          className={chipClass}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
