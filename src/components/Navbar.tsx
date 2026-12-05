"use client";

import React, { useState } from "react";
import { SeberLogo } from "@/components/SeberLogo";
import Link from "next/link";

interface NavbarProps {
  onOpenBetaModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBetaModal }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const navLinks = [
    { label: "Covered Laws", href: "#statutes" },
    { label: "Why Seber AI", href: "#the-shift" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Roadmap", href: "#roadmap" },
    { label: "Practice Areas", href: "#practice-areas" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <>
      {/* 1. TOP ANNOUNCEMENT BANNER */}
      <div aria-label="Announcement" className="bg-brand text-brand-foreground" role="region">
        <p className="mx-auto flex flex-wrap max-w-6xl items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-center text-[11px] sm:text-xs">
          <span aria-hidden="true" className="inline-block size-1.5 shrink-0 rounded-full bg-white/80" />
          <span className="leading-tight">
            <span className="font-semibold">Seber AI Early Access:</span> 17 primary Ethiopian codes indexed.{" "}
            <button
              onClick={onOpenBetaModal}
              className="cursor-pointer font-medium underline underline-offset-4 hover:text-white inline-block ml-1"
            >
              Request access
            </button>
          </span>
        </p>
      </div>

      {/* 2. STICKY NAVIGATION HEADER */}
      <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-3 sm:py-3.5">
          <div className="flex items-center gap-6 sm:gap-8">
            <a aria-label="Seber AI home" className="flex items-center" href="/">
              <SeberLogo size={26} showWordmark theme="auto" />
            </a>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 text-sm text-muted-foreground">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="hover:bg-foreground/5 hover:text-foreground rounded-md px-3 py-1.5 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Desktop & Mobile Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/research"
              className="cursor-pointer inline-flex items-center justify-center text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground px-2 sm:px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>

            <button
              onClick={onOpenBetaModal}
              className="cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-[11px] sm:text-xs md:text-sm font-semibold bg-brand text-brand-foreground hover:bg-brand/90 h-8 sm:h-9 px-2.5 sm:px-4 rounded-full shadow-sm transition-all"
            >
              Request Access
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="md:hidden p-1.5 sm:p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t bg-background/95 backdrop-blur px-4 py-4 space-y-2 animate-in slide-in-from-top-2 duration-150">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={closeMobileMenu}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 border-t space-y-2">
              <Link
                href="/research"
                onClick={closeMobileMenu}
                className="w-full inline-flex items-center justify-center text-xs font-semibold border border-border bg-background hover:bg-muted text-foreground min-h-[40px] h-10 rounded-full shadow-sm transition-all"
              >
                Sign In to Workspace
              </Link>
              <button
                onClick={() => {
                  closeMobileMenu();
                  onOpenBetaModal();
                }}
                className="w-full inline-flex items-center justify-center text-xs font-semibold bg-brand text-brand-foreground hover:bg-brand/90 min-h-[42px] h-10 rounded-full shadow-sm transition-all"
              >
                Request Early Access
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
