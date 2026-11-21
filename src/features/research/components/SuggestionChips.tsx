"use client";

import React from "react";

interface SuggestionChipsProps {
  onSelectQuery: (query: string) => void;
  resolvedTheme?: "dark" | "light";
}

const ETHIOPIAN_STARTER_PROMPTS = [
  {
    label: "Civil Code Art. 2024 & Bank Loans",
    query:
      "Under Ethiopian Civil Code Article 2024, does the 2-year prescription period apply to bank loans?",
  },
  {
    label: "ሰ/መ/ቁ 29181 (7-Judge Bench)",
    query: "ሰ/መ/ቁ 29181 ምን ወሰነ?",
  },
  {
    label: "FDRE Constitution Art. 40 Land",
    query:
      "Under Article 40 of the FDRE Constitution, who owns land in Ethiopia and can it be sold?",
  },
  {
    label: "Labour Proc. 1156/2019 Probation",
    query:
      "What is the maximum probation period for an employee under Ethiopian Labour Proclamation No. 1156/2019?",
  },
  {
    label: "Bank Foreclosure Proc. 97/1998",
    query:
      "Under Proclamation No. 97/1998, what notice period must a bank give before selling mortgaged property by auction?",
  },
  {
    label: "በአማርኛ · አንቀጽ 2024 እና ባንክ ብድር",
    query:
      "በፍትሐ ብሔር ሕግ አንቀጽ 2024 መሠረት የ2 ዓመት ይርጋ በባንክ ብድር ላይ ይፈጸማል?",
  },
];

export function SuggestionChips({
  onSelectQuery,
  resolvedTheme = "light",
}: SuggestionChipsProps) {
  const isLight = resolvedTheme === "light";

  const chipClass = `cursor-pointer inline-flex items-center rounded-full border px-4 py-2 text-[13.5px] font-normal transition-colors shadow-none ${
    isLight
      ? "border-[#e2e8f0] bg-[#f8f9fa] text-[#374151] hover:border-[#cbd5e1] hover:bg-[#eef0f3] hover:text-[#111827]"
      : "border-[#23262a] bg-[#16181a] text-[#9ca3af] hover:border-[#383d46] hover:bg-[#1e2023] hover:text-white"
  }`;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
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
