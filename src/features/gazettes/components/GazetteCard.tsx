"use client";

import React from "react";
import { FileText, ArrowRight } from "lucide-react";
import { GazetteDocument } from "@/features/research/types";

interface GazetteCardProps {
  gazette: GazetteDocument;
  onOpenPdf: (url: string, page: number, title: string) => void;
}

export function GazetteCard({ gazette, onOpenPdf }: GazetteCardProps) {
  return (
    <div className="rounded-2xl border border-[#232731] bg-[#14161c] p-4 hover:border-[#353c4b] transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-[#2563eb]/40 bg-[#1e3a8a]/20 px-2 py-0.5 text-xs font-mono font-semibold text-[#93c5fd]">
              {gazette.number}
            </span>
            <span className="text-xs text-[#6e7681] font-medium">
              Enacted {gazette.year}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-white mt-2 truncate">
            {gazette.name}
          </h3>
          <p className="text-xs text-[#8b949e] mt-0.5">
            Practice Area: {gazette.area}
          </p>
        </div>

        <button
          onClick={() => onOpenPdf(gazette.pdfUrl, gazette.page, gazette.name)}
          className="cursor-pointer shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#2b313d] bg-[#1a1e27] hover:bg-[#232834] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors"
        >
          <FileText className="size-3.5 text-[#60a5fa]" />
          <span>View PDF (Page {gazette.page})</span>
          <ArrowRight className="size-3 text-[#6e7681]" />
        </button>
      </div>
    </div>
  );
}
