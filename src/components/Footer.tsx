"use client";

import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <svg className="size-5" fill="none" viewBox="65 315 390 370" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M256.82,318.8l-190.96,102.86v238.1l190.01,101.43,194.29-102.38v-237.15l-193.34-102.86ZM417.78,641.19l-160.01,83.81-160.96-83.81v-200.48l159.05-85.24,161.91,85.24v200.48Z"
                  fill="#1E3A8A"
                />
                <polygon
                  fill="#1E3A8A"
                  points="170.63 480.71 288.73 416.9 255.87 399.76 137.29 462.62 136.82 616.43 168.25 633.1 170.63 480.71"
                />
              </svg>
              <span className="font-serif text-lg font-bold text-foreground">ELI</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Ethiopian Legal Intelligence: Bilingual statutory research and verified citations.
            </p>
            <p className="text-[11px] text-muted-foreground/80">
              Bole Sub-City, Addis Ababa, Ethiopia
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><a href="#statutes" className="hover:text-foreground transition-colors">Covered Laws</a></li>
              <li><a href="#the-shift" className="hover:text-foreground transition-colors">Why ELI</a></li>
              <li><a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a></li>
              <li><a href="#roadmap" className="hover:text-foreground transition-colors">Roadmap</a></li>
            </ul>
          </div>

          {/* Practice Areas */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Practice Areas
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><a href="#practice-areas" className="hover:text-foreground transition-colors">Corporate & Commercial</a></li>
              <li><a href="#practice-areas" className="hover:text-foreground transition-colors">Arbitration & ADR</a></li>
              <li><a href="#practice-areas" className="hover:text-foreground transition-colors">Labor & Employment</a></li>
              <li><a href="#practice-areas" className="hover:text-foreground transition-colors">Tax Administration</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Contact & Privacy
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><a href="#faq" className="hover:text-foreground transition-colors">Client Confidentiality</a></li>
              <li><a href="#faq" className="hover:text-foreground transition-colors">Evidentiary Standards</a></li>
              <li><a href="mailto:contact@eli-law.et" className="hover:text-foreground transition-colors">contact@eli-law.et</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-12 pt-6 border-t text-[11px] text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ELI. All rights reserved.</p>
          <p className="max-w-md text-center sm:text-right text-[10px] text-muted-foreground/80">
            ELI provides legal information and research support grounded in Ethiopian primary sources and does not constitute formal legal representation.
          </p>
        </div>
      </div>
    </footer>
  );
};
