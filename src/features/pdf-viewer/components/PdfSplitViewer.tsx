"use client";

import React from "react";
import { PdfViewerToolbar } from "./PdfViewerToolbar";
import { Info } from "lucide-react";

interface PdfSplitViewerProps {
  pdfUrl: string;
  page: number;
  title: string;
  onClose: () => void;
}

export function PdfSplitViewer({
  pdfUrl,
  page,
  title,
  onClose,
}: PdfSplitViewerProps) {
  return (
    <div className="w-full lg:w-1/2 flex flex-col bg-[#101216] border-l border-[#21252f] h-full shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Top Toolbar */}
      <PdfViewerToolbar
        title={title}
        pdfUrl={pdfUrl}
        page={page}
        onClose={onClose}
      />

      {/* Info Status Banner */}
      <div className="bg-[#121620] border-b border-[#1e2330] px-4 py-1.5 flex items-center justify-between text-xs text-[#93c5fd] shrink-0 ">
        <span className="flex items-center gap-1.5 font-medium">
          <Info className="size-3.5 text-[#60a5fa] shrink-0" />
          <span>
            Authentic Negarit Gazetta jumped to <strong>Page {page}</strong>
          </span>
        </span>
        <span className="text-[10px] text-[#6e7681] font-mono hidden sm:inline">
          Official Gazette Publication
        </span>
      </div>

      {/* Real PDF Embed */}
      <div className="flex-1 w-full h-full min-h-0 bg-[#0e1013]">
        <iframe
          src={`${pdfUrl}#page=${page}&view=FitH`}
          className="w-full h-full border-none"
          title={title || "Federal Negarit Gazetta"}
        />
      </div>
    </div>
  );
}
