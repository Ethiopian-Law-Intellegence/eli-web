"use client";

import React from "react";

export const TrustStrip: React.FC = () => {
  const statutes = [
    { name: "2021 Commercial Code", id: "Proc. 1243/2021" },
    { name: "Civil Code", id: "Proc. 165/1960" },
    { name: "Arbitration Proclamation", id: "Proc. 1237/2021" },
    { name: "Labor Proclamation", id: "Proc. 1156/2019" },
    { name: "Tax Administration", id: "Proc. 983/2016" },
    { name: "Federal Courts", id: "Proc. 1234/2021" },
    { name: "Capital Markets", id: "Proc. 1248/2021" },
    { name: "Commercial Registration", id: "Proc. 980/2016" },
  ];

  return (
    <section id="statutes" className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 border-b">
      <div className="text-center">
        <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
          17 Primary Ethiopian Enactments Indexed & Audited
        </p>
        <p className="text-xs text-muted-foreground/80 mt-1">
          Full text verified directly against official Negarit Gazetta publications
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {statutes.map((s) => (
            <div
              key={s.name}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border bg-muted/20 text-[11px] sm:text-xs text-foreground/80 font-medium"
            >
              <span>{s.name}</span>
              <span className="text-[9px] sm:text-[10px] text-muted-foreground font-mono bg-background px-1.5 py-0.5 rounded border">
                {s.id}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
