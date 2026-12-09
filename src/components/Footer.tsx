"use client";

import React from "react";
import { SeberLogo } from "@/components/SeberLogo";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center">
              <SeberLogo size={24} showWordmark theme="auto" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Seber AI: Ethiopian legal research and verified official citations.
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
              <li><a href="#the-shift" className="hover:text-foreground transition-colors">Why Seber AI</a></li>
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
              <li><a href="mailto:contact@seberai.com" className="hover:text-foreground transition-colors">contact@seberai.com</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-12 pt-6 border-t text-[11px] text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Seber AI. All rights reserved.</p>
          <p className="max-w-md text-center sm:text-right text-[10px] text-muted-foreground/80">
            Seber AI provides legal information and research support grounded in Ethiopian primary sources and does not constitute formal legal representation.
          </p>
        </div>
      </div>
    </footer>
  );
};
