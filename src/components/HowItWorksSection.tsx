"use client";

import React from "react";

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      step: "01",
      title: "Ask your question",
      description:
        "Type your legal question in Amharic or English. Describe client facts, a commercial issue, or specific proclamations.",
    },
    {
      step: "02",
      title: "Seber AI scans the law",
      description:
        "Our engine retrieves the in-force Negarit Gazetta provisions, checks their current validity, and extracts the governing articles.",
    },
    {
      step: "03",
      title: "Verify and cite",
      description:
        "Read the clear answer and copy verified citations directly into your court brief, legal opinion, or client advisory memo.",
    },
  ];

  return (
    <section id="how-it-works" className="bg-muted/30 scroll-mt-20 border-b">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-brand text-xs font-semibold uppercase tracking-wider">
            How It Works
          </p>
          <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
            From legal question to verified authority in 3 steps
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
            Seber AI accelerates legal research without ever cutting you off from the primary source text.
          </p>
        </div>

        <div className="mt-8 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.step}
              className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="font-serif text-3xl font-bold text-brand">
                  {s.step}
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground mt-3">
                  {s.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                  {s.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
