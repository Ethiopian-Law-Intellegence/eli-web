"use client";

import React from "react";

export const RoadmapSection: React.FC = () => {
  const phases = [
    {
      phase: "Phase 1: Live Today",
      badge: "In Early Access",
      badgeColor: "bg-brand/10 text-brand border-brand/20",
      title: "Statutory Intelligence Engine",
      items: [
        "1,782+ structured articles across 17 landmark modern enactments",
        "Full text of the 2021 Commercial Code, Civil Code, Labor, and Arbitration",
        "Side-by-side Amharic controlling text and official English Negarit text",
        "Zero hallucinated citations: every answer links to primary sources",
      ],
      active: true,
    },
    {
      phase: "Phase 2: In Progress",
      badge: "Ingestion",
      badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20",
      title: "Cassation Court Judgments",
      items: [
        "Federal Supreme Court Cassation Division Volumes 1 to 28",
        "Binding legal interpretation tracking under Proclamation No. 1234/2021 (Art. 10)",
        "Precedent history: followed, distinguished, or overruled by 5-judge benches",
        "Landmark decisions across commercial, civil, and labor disputes",
      ],
      active: false,
    },
    {
      phase: "Phase 3: Upcoming",
      badge: "Planned",
      badgeColor: "bg-muted text-muted-foreground border-border",
      title: "Drafting & Court Pleadings",
      items: [
        "Statement of claim and court memorial drafting templates",
        "Commercial contract clause review against the 2021 Commercial Code",
        "Statutory notice and employment termination compliance checkers",
        "Matter workspaces for team research and brief drafting",
      ],
      active: false,
    },
  ];

  return (
    <section id="roadmap" className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-brand text-xs font-semibold uppercase tracking-wider">
          Roadmap & Transparency
        </p>
        <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
          What is live today, and what is coming next
        </h2>
        <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
          We start with verified statutory law, then expand to binding judicial precedents and drafting tools.
        </p>
      </div>

      <div className="mt-8 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-3">
        {phases.map((p) => (
          <div
            key={p.phase}
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${
              p.active
                ? "bg-brand-gradient border-brand/30 shadow-sm"
                : "bg-card border-border shadow-sm"
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <span className="text-xs font-semibold text-foreground">
                  {p.phase}
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${p.badgeColor}`}
                >
                  {p.badge}
                </span>
              </div>

              <h3 className="font-serif text-lg font-bold text-foreground mt-4">
                {p.title}
              </h3>

              <ul className="mt-4 space-y-2.5">
                {p.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-foreground/80 leading-relaxed">
                    <span className="text-brand font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
