"use client";

import React, { useState } from "react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    {
      q: "Is Seber AI legal advice?",
      a: "No. Seber AI is a legal research assistant for legal professionals. It cuts down research time by locating controlling articles and citations, but legal strategy, interpretation, and court appearances remain entirely with the advocate.",
    },
    {
      q: "Where does Seber AI's information come from?",
      a: "Every answer comes directly from verified Federal Negarit Gazetta proclamations and codes. Seber AI does not pull unverified data from general websites or forums.",
    },
    {
      q: "Which Ethiopian laws are currently included?",
      a: "Phase 1 includes 17 landmark modern enactments (1,782+ articles), including the 2021 Commercial Code, Civil Code, Labor Proclamation, Arbitration Proclamation, Tax Administration, and Federal Courts Proclamation.",
    },
    {
      q: "How does Seber AI handle Amharic vs English differences?",
      a: "Under Article 106 of the FDRE Constitution, the Amharic text controls in case of conflict. Seber AI displays both the controlling Amharic text and official English side-by-side so you can cross-verify immediately.",
    },
    {
      q: "When will Federal Supreme Court Cassation judgments be added?",
      a: "Cassation Division rulings (Volumes 1 to 28) are currently being processed under Phase 2 of our roadmap to support binding precedent research under Proclamation No. 1234/2021 (Article 10).",
    },
    {
      q: "Is my client information private?",
      a: "Yes. Your research queries, documents, and notes are encrypted and completely confidential. We never share your data or use it to train public AI models.",
    },
    {
      q: "How do I get early access?",
      a: "Click 'Request Access' above to join our early cohort. We onboard advocates, law firms, and legal counsel on a rolling basis.",
    },
  ];

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 border-b">
      <div className="text-center">
        <p className="text-brand text-xs font-semibold uppercase tracking-wider">
          FAQ
        </p>
        <h2 className="font-serif mt-2 text-balance text-2xl tracking-tight sm:text-3xl md:text-4xl text-foreground">
          Frequently asked questions
        </h2>
        <p className="text-muted-foreground mt-3 text-pretty text-sm sm:text-base leading-relaxed">
          Clear answers about how Seber AI works and how it supports your legal practice.
        </p>
      </div>

      <div className="mt-8 sm:mt-12 space-y-3">
        {faqs.map((f, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-xl border border-border bg-card overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                className="w-full flex items-center justify-between p-4 text-left font-medium text-sm text-foreground hover:bg-muted/30 transition-colors"
              >
                <span>{f.q}</span>
                <span className="text-muted-foreground ml-3 text-base leading-none">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-muted-foreground leading-relaxed border-t border-border/40">
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
