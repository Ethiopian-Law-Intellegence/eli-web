"use client";

import React from "react";

export const MetricsStrip: React.FC = () => {
  const metrics = [
    { label: "Articles Indexed", value: "1,782+" },
    { label: "Primary Enactments", value: "17" },
    { label: "Bilingual Texts", value: "100%" },
    { label: "Hallucinated Citations", value: "Zero" },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 md:py-16 border-b">
      <dl className="grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="flex flex-col text-center">
            <dt className="text-muted-foreground order-2 mt-2 text-[11px] sm:text-xs font-medium uppercase tracking-wide">
              {m.label}
            </dt>
            <dd className="font-serif order-1 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
