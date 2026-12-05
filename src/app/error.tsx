"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { SeberLogo } from "@/components/SeberLogo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FAF9F8] text-[#1C2429] flex flex-col items-center justify-center px-6 text-center">
      <SeberLogo size={36} showWordmark theme="light" />
      <h1 className="mt-6 text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-[#64748b]">
        We hit an unexpected issue loading this page. Try refreshing or return to your research workspace.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C2429] hover:bg-[#2c3840] text-white text-sm font-medium px-4 py-2.5 cursor-pointer transition-colors"
        >
          <RotateCcw className="size-4" />
          <span>Try again</span>
        </button>
        <Link
          href="/research"
          className="inline-flex items-center rounded-xl border border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-[#1C2429] text-sm font-medium px-4 py-2.5 transition-colors"
        >
          Go to Research
        </Link>
      </div>
    </div>
  );
}
