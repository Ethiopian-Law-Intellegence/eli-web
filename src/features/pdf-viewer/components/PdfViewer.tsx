"use client";

import dynamic from "next/dynamic";

/** Client-only wrapper: PDF.js needs browser APIs (canvas, workers). */
export const PdfViewer = dynamic(() => import("./PdfCanvasViewer"), {
  ssr: false,
});
