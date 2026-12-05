"use client";

import React from "react";

export const WhyEliGrid: React.FC = () => {
  const features = [
    {
      title: "Search by Legal Issue",
      description:
        "Ask questions by legal concept or factual scenario, not exact keywords. Seber AI identifies governing articles across the 2021 Commercial Code and Civil Code instantly.",
      tag: "Intelligent Search",
    },
    {
      title: "Controlling Amharic Parity",
      description:
        "Article 106 of the FDRE Constitution gives the Amharic text final legal authority. Seber AI displays both languages side-by-side so your research is always court-ready.",
      tag: "Constitutional Fidelity",
    },
    {
      title: "No Made-Up Laws",
      description:
        "Seber AI only answers from audited Negarit Gazetta texts. If Ethiopian statutory law does not address an issue, Seber AI tells you directly rather than inventing citations.",
      tag: "Zero Hallucination",
    },
    {
      title: "In-Force Law Checks",
      description:
        "Know whether a provision is active, amended, or repealed before citing it in a petition, commercial contract, or formal legal advice.",
      tag: "Currency & Validity",
    },
    {
      title: "Pinpoint Citations",
      description:
        "Every retrieved paragraph links to the exact proclamation, chapter, and article. Click once to verify the primary source text.",
      tag: "Verified Authority",
    },
    {
      title: "Strict Confidentiality",
      description:
        "Your legal queries, client facts, and research memos are completely private. We never share your data or use it to train public models.",
      tag: "Client Privacy",
    },
  ];

  return (
    <section id="methodology" className="bg-muted/30 border-b">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-brand text-xs font-semibold uppercase tracking-wider">
            Why Seber AI
          </p>
          <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
            Built for how Ethiopian lawyers actually work
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
            Speed is helpful, but authority you can defend before the bench is essential.
          </p>
        </div>

        <div className="mt-8 sm:mt-12 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm hover:border-brand/40 transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold text-brand uppercase tracking-wider bg-brand/10 px-2.5 py-0.5 rounded-full mb-3">
                  {f.tag}
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground tracking-tight">
                  {f.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                  {f.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
