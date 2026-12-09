"use client";

import React from "react";

interface SuggestionChipsProps {
  onSelectQuery: (query: string) => void;
  resolvedTheme?: "dark" | "light";
}

const ETHIOPIAN_STARTER_PROMPTS = [
  {
    label: "Constitution Amendment",
    query:
      "What is the constitutional procedure for amending the FDRE Constitution under Articles 104 and 105?",
  },
  {
    label: "Capital Market",
    query:
      "What are the powers of the Ethiopian Capital Market Authority and licensing requirements under Proclamation No. 1248/2021?",
  },
  {
    label: "Land Rights Art. 40",
    query:
      "Under Article 40 of the FDRE Constitution, who owns land in Ethiopia and can it be sold?",
  },
  {
    label: "Bank Foreclosure",
    query:
      "Under Proclamation No. 97/1998, what notice period must a bank give before selling mortgaged property by auction?",
  },
  {
    label: "Foreign Exchange Rules",
    query:
      "What are the key rules for foreign currency accounts and remittances under NBE Foreign Exchange Directive FXD/01/2024 and its 2026 amendments?",
  },
  {
    label: "Cassation 29181",
    query: "ሰ/መ/ቁ 29181 ምን ወሰነ?",
  },
  {
    label: "በአማርኛ · ንግድ ሕግ (PLC)",
    query:
      "በአዲሱ የኢትዮጵያ ንግድ ሕግ (አዋጅ ቁጥር 1243/2013) መሠረት ኃላፊነቱ የተወሰነ የግል ማኅበር (PLC) ለማቋቋም የሚያስፈልጉ መስፈርቶች ምንድን ናቸው?",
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
