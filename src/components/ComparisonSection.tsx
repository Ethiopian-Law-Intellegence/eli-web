"use client";

import React from "react";

export const ComparisonSection: React.FC = () => {
  const rows = [
    {
      capability: "Legal Corpus",
      generic: "Scattered, unverified web snippets",
      manual: "Paper gazettes and unindexed PDFs",
      eli: "17 audited modern codes (1,782+ articles)",
    },
    {
      capability: "Citation Accuracy",
      generic: "Frequently invents fake proclamation numbers",
      manual: "Accurate, but takes hours of physical searching",
      eli: "100% verified to official Negarit Gazetta text",
    },
    {
      capability: "Language Support",
      generic: "English only or flawed machine translation",
      manual: "Requires reading both paper editions manually",
      eli: "Side-by-side controlling Amharic and official English",
    },
    {
      capability: "In-Force Check",
      generic: "Unaware of recent amendments or repeals",
      manual: "Requires checking decades of amending acts",
      eli: "Instant verification of active statutory status",
    },
    {
      capability: "Research Speed",
      generic: "Fast, but dangerous to cite before a judge",
      manual: "3 to 5 hours per complex legal inquiry",
      eli: "Under 5 seconds to verified, court-ready text",
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-brand text-xs font-semibold uppercase tracking-wider">
          How It Compares
        </p>
        <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
          Why Ethiopian lawyers choose Seber AI over generic AI
        </h2>
        <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
          Generic AI tools invent case citations. Manual searching is slow and exhausting. Seber AI gives you both speed and real authority.
        </p>
      </div>

      <div className="sm:hidden flex items-center justify-end gap-1 text-[11px] text-muted-foreground mt-8 mb-2">
        <span>Scroll table horizontally</span>
        <span>→</span>
      </div>

      <div className="mt-2 sm:mt-8 w-full max-w-full overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
        <table className="min-w-[560px] w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b bg-muted/20">
              <th className="p-3 sm:p-3.5 font-semibold text-muted-foreground uppercase tracking-wider text-[11px]">
                Capability
              </th>
              <th className="p-3 sm:p-3.5 font-semibold text-muted-foreground uppercase tracking-wider text-[11px]">
                Generic Chatbots
              </th>
              <th className="p-3 sm:p-3.5 font-semibold text-muted-foreground uppercase tracking-wider text-[11px]">
                Manual Gazette Search
              </th>
              <th className="p-3 sm:p-3.5 font-semibold text-brand uppercase tracking-wider bg-brand-muted/40 text-[11px]">
                Seber AI Legal Engine
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.capability} className="hover:bg-muted/20 transition-colors">
                <td className="p-3 sm:p-3.5 font-semibold text-foreground">
                  {r.capability}
                </td>
                <td className="p-3 sm:p-3.5 text-muted-foreground">
                  {r.generic}
                </td>
                <td className="p-3 sm:p-3.5 text-muted-foreground">
                  {r.manual}
                </td>
                <td className="p-3 sm:p-3.5 font-medium text-foreground bg-brand-muted/20">
                  {r.eli}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
