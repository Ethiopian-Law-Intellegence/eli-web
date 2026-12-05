"use client";

import React from "react";

export const PracticeAreasSection: React.FC = () => {
  const areas = [
    {
      title: "Corporate & Commercial Law",
      description:
        "2021 Commercial Code (Proc. 1243/2021), Share Companies, PLCs, corporate governance, share transfers, and business licensing.",
      laws: "Proc. 1243/2021 · Proc. 980/2016",
    },
    {
      title: "Arbitration & ADR",
      description:
        "Arbitration and Conciliation Proclamation No. 1237/2021, agreement validity, arbitral tribunals, interim measures, and award enforcement.",
      laws: "Proc. 1237/2021",
    },
    {
      title: "Labor & Employment",
      description:
        "Labor Proclamation No. 1156/2019, probation rules, unlawful termination remedies, severance calculations, and collective bargaining.",
      laws: "Proc. 1156/2019",
    },
    {
      title: "Tax Administration",
      description:
        "Federal Tax Administration Proclamation No. 983/2016, tax assessments, appeal deadlines, and Tax Appeal Tribunal powers.",
      laws: "Proc. 983/2016",
    },
    {
      title: "Civil Obligations & Contracts",
      description:
        "Civil Code of Ethiopia (Proc. 165/1960), contract validity, breach of contract, tort liability, and statutory limitation periods.",
      laws: "Proc. 165/1960",
    },
    {
      title: "Federal Courts & Procedure",
      description:
        "Federal Courts Proclamation No. 1234/2021, court jurisdiction, appeal tiers, and Federal Supreme Court Cassation rulings.",
      laws: "Proc. 1234/2021",
    },
  ];

  return (
    <section id="practice-areas" className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-brand text-xs font-semibold uppercase tracking-wider">
          Practice Areas
        </p>
        <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
          Built for key areas of Ethiopian legal practice
        </h2>
        <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
          From corporate advisory to courtroom litigation, Seber AI is grounded in the laws governing each field.
        </p>
      </div>

      <div className="mt-8 sm:mt-12 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((a) => (
          <div
            key={a.title}
            className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm hover:border-brand/40 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-[11px] font-mono text-muted-foreground bg-muted/40 inline-block px-2 py-0.5 rounded border mb-3">
                {a.laws}
              </p>
              <h3 className="font-serif text-lg font-bold text-foreground">
                {a.title}
              </h3>
              <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                {a.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
