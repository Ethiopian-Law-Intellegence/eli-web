"use client";

import React from "react";
import { Download, ExternalLink, FileText, X } from "lucide-react";

interface PdfViewerToolbarProps {
  title: string;
  pdfUrl: string;
  page: number;
  onClose: () => void;
}

export function PdfViewerToolbar({
  title,
  pdfUrl,
  page,
  onClose,
}: PdfViewerToolbarProps) {
  return (
    <div className="flex items-center justify-between border-b border-[#21252f] bg-[#14161c] px-4 py-3 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <FileText className="size-4 text-[#60a5fa] shrink-0" />
        <div className="min-w-0 flex items-center gap-2">
          <span className="text-xs font-semibold text-white truncate max-w-[220px] sm:max-w-xs">
            {title || "Official Negarit Gazetta"}
          </span>
          <span className="font-mono text-[10px] bg-[#1e3a8a] text-[#93c5fd] border border-[#2563eb]/40 px-2 py-0.5 rounded font-bold shrink-0">
            Page {page}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <a
          href={`${pdfUrl}#page=${page}`}
          target="_blank"
          rel="noreferrer"
          title="Open in new tab"
          className="inline-flex items-center justify-center gap-1 h-7 text-xs px-2.5 rounded-md border border-[#2b313d] bg-[#1c202a] hover:bg-[#252b38] text-white shadow-xs font-medium transition-colors"
        >
          <span>External</span>
          <ExternalLink className="size-3" />
        </a>

        <a
          href={pdfUrl}
          download
          title="Download official PDF"
          className="inline-flex items-center justify-center gap-1 h-7 text-xs px-2.5 rounded-md border border-[#2b313d] bg-[#1c202a] hover:bg-[#252b38] text-white shadow-xs font-medium transition-colors"
        >
          <Download className="size-3" />
          <span className="hidden sm:inline">Download</span>
        </a>

        <button
          onClick={onClose}
          className="size-7 rounded-md border border-[#2b313d] flex items-center justify-center text-[#8b949e] hover:text-white hover:bg-[#21252f] transition-colors ml-1 cursor-pointer"
          title="Close viewer"
          aria-label="Close viewer"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
