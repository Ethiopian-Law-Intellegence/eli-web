"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CitationBarProps {
  citation: string;
  pageLabel: string;
}

export function CitationBar({ citation, pageLabel }: CitationBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullCitation = `${citation} (${pageLabel})`;
    navigator.clipboard.writeText(fullCitation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#232731] bg-[#14161c] p-4">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e7681]">
          Court-Ready Citation
        </p>
        <p className="mt-0.5 font-mono text-xs text-[#93c5fd] truncate">
          {citation} · {pageLabel}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleCopy}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#2b313d] bg-[#1a1e27] hover:bg-[#232834] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-[#8b949e]" />
              <span>Copy Citation</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
