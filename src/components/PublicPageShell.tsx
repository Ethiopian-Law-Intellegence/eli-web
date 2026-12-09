import React from "react";
import Link from "next/link";
import { SeberLogo } from "@/components/SeberLogo";

interface PublicPageShellProps {
  children: React.ReactNode;
  activePath?: "/about" | "/privacy" | "/terms" | "/contact";
}

export function PublicPageShell({
  children,
  activePath,
}: PublicPageShellProps) {
  const navLinks = [
    { href: "/about", label: "About" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/contact", label: "Contact" },
  ] as const;

  return (
    <div className="min-h-screen bg-white text-[#111827] flex flex-col font-sans">
      <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-sm">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center shrink-0">
            <SeberLogo size={24} showWordmark theme="light" />
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6 text-[13.5px]">
            {navLinks.map((item) => {
              const active = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hidden sm:inline-block transition-colors ${
                    active
                      ? "text-[#111827] font-medium"
                      : "text-[#6b7280] hover:text-[#111827]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              className="rounded-md bg-[#111827] text-white hover:bg-[#1f2937] px-3.5 py-1.5 text-[13px] font-medium transition-colors"
            >
              Open Seber AI
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[960px] mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-20">
        {children}
      </main>

      <footer className="border-t border-[#e5e7eb] bg-[#fafafa]">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#6b7280]">
          <p>© {new Date().getFullYear()} Seber AI. Addis Ababa, Ethiopia.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/about" className="hover:text-[#111827] transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-[#111827] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#111827] transition-colors">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-[#111827] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
