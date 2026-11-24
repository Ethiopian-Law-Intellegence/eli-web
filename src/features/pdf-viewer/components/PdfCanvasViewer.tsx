"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  AlertTriangle,
} from "lucide-react";
import {
  buildProbes,
  findHighlightRanges,
  renderItemWithMarks,
  type ItemRange,
} from "../lib/textMatch";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.min.mjs`;
} else {
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

type LoadedPdf = Parameters<
  NonNullable<React.ComponentProps<typeof Document>["onLoadSuccess"]>
>[0];

type PageHighlights = { items: string[]; ranges: Map<number, ItemRange[]> };

export interface PdfCanvasViewerProps {
  url: string;
  /** Excerpts to highlight (tried in order; English + Amharic). */
  highlightTexts?: Array<string | null | undefined>;
  /** 1-based page to open on when no highlight is found. */
  initialPage?: number;
  isLight?: boolean;
}

const ZOOM_STEPS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];

export default function PdfCanvasViewer({
  url,
  highlightTexts = [],
  initialPage = 1,
  isLight = false,
}: PdfCanvasViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const [containerWidth, setContainerWidth] = useState(0);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [loadingBytes, setLoadingBytes] = useState(true);
  const [numPages, setNumPages] = useState(0);
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [highlights, setHighlights] = useState<Map<number, PageHighlights>>(
    () => new Map()
  );
  const [hitPage, setHitPage] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const didAutoScroll = useRef(false);

  const probes = useMemo(
    () => buildProbes(highlightTexts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [highlightTexts.join("\u0000")]
  );

  // Fetch the trimmed PDF bytes directly via fetch() (avoids pdf.js Range/CORS quirks).
  useEffect(() => {
    const controller = new AbortController();
    setLoadingBytes(true);
    setPdfBytes(null);
    setNumPages(0);
    setPdf(null);
    setHighlights(new Map());
    setHitPage(null);
    setError(null);
    setCurrentPage(1);
    didAutoScroll.current = false;
    pageRefs.current.clear();

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} while loading PDF`);
        }
        const buf = await res.arrayBuffer();
        if (controller.signal.aborted) return;
        setPdfBytes(new Uint8Array(buf));
        setLoadingBytes(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
        setLoadingBytes(false);
      });

    return () => {
      controller.abort();
    };
  }, [url]);

  // Memoize the `file` object with a fresh Uint8Array copy so pdf.js worker transfer never detaches state.
  const fileObj = useMemo(() => {
    if (!pdfBytes) return null;
    return { data: pdfBytes.slice() };
  }, [pdfBytes]);

  // Local PDF.js decoders (JBIG2, OpenJPEG, QCMS color profiles, CJK/CID cmaps, standard fonts)
  // Required by pdfjs-dist v6 so scanned Negarit Gazeta / Civil Code pages never render blank.
  const pdfOptions = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return {
      cMapUrl: `${origin}/pdfjs/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${origin}/pdfjs/standard_fonts/`,
      wasmUrl: `${origin}/pdfjs/wasm/`,
      iccUrl: `${origin}/pdfjs/iccs/`,
    };
  }, []);

  // Track container width for fit-width rendering.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    setContainerWidth(Math.floor(el.clientWidth));
    const ro = new ResizeObserver(([entry]) => {
      setContainerWidth(Math.floor(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onDocLoad = useCallback((doc: LoadedPdf) => {
    setNumPages(doc.numPages);
    setPdf(doc);
  }, []);

  // Compute highlight ranges asynchronously in the background (never blocks page rendering).
  useEffect(() => {
    if (!pdf || probes.length === 0) return;
    let cancelled = false;
    (async () => {
      const map = new Map<number, PageHighlights>();
      let firstHit: number | null = null;
      for (let n = 1; n <= pdf.numPages; n++) {
        if (cancelled) return;
        try {
          const page = await pdf.getPage(n);
          const tc = await page.getTextContent();
          const items = tc.items.map((it) => ("str" in it ? it.str : ""));
          const ranges = findHighlightRanges(items, probes);
          if (ranges.size > 0 && firstHit == null) firstHit = n;
          map.set(n, { items, ranges });
        } catch {
          map.set(n, { items: [], ranges: new Map() });
        }
      }
      if (cancelled) return;
      didAutoScroll.current = false;
      setHighlights(map);
      setHitPage(firstHit);
    })();
    return () => {
      cancelled = true;
    };
  }, [pdf, probes]);

  const scrollToPage = useCallback((n: number, smooth = true) => {
    const el = pageRefs.current.get(n);
    const sc = scrollRef.current;
    if (!el || !sc) return;
    sc.scrollTo({ top: el.offsetTop - 12, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const scrollToHighlight = useCallback(() => {
    const mark = scrollRef.current?.querySelector("mark.eli-hl") as HTMLElement | null;
    const sc = scrollRef.current;
    if (mark && sc) {
      const top =
        mark.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      sc.scrollTo({ top: Math.max(0, top - sc.clientHeight / 3), behavior: "smooth" });
      return true;
    }
    if (hitPage) scrollToPage(hitPage);
    return false;
  }, [hitPage, scrollToPage]);

  // Auto-scroll once the target page's text layer is rendered.
  const onTextLayerRendered = useCallback(
    (n: number) => {
      if (didAutoScroll.current) return;
      const target = hitPage ?? Math.min(Math.max(1, initialPage), numPages || 1);
      if (n !== target) return;
      didAutoScroll.current = true;
      requestAnimationFrame(() => {
        if (!(hitPage && scrollToHighlight())) scrollToPage(target, false);
      });
    },
    [hitPage, initialPage, numPages, scrollToHighlight, scrollToPage]
  );

  // Also scroll if highlights finish computing after the text layer already rendered.
  useEffect(() => {
    if (!hitPage || didAutoScroll.current) return;
    const timer = setTimeout(() => {
      if (scrollToHighlight()) {
        didAutoScroll.current = true;
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [hitPage, highlights, scrollToHighlight]);

  // Track current page while scrolling.
  const onScroll = useCallback(() => {
    const sc = scrollRef.current;
    if (!sc) return;
    const mid = sc.scrollTop + sc.clientHeight / 3;
    let cur = 1;
    pageRefs.current.forEach((el, n) => {
      if (el.offsetTop <= mid) cur = Math.max(cur, n);
    });
    setCurrentPage(cur);
  }, []);

  // Block save / print shortcuts while the viewer is focused.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "p")) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const makeRenderer = (n: number) => {
    const ph = highlights.get(n);
    return ({ str, itemIndex }: { str: string; itemIndex: number }) => {
      if (!ph || ph.ranges.size === 0) return renderItemWithMarks(str, undefined);
      let idx = itemIndex;
      if (ph.items[idx] !== str) idx = ph.items.indexOf(str);
      return renderItemWithMarks(str, idx >= 0 ? ph.ranges.get(idx) : undefined);
    };
  };

  const pageWidth = Math.max(240, (containerWidth - 32) * zoom);
  const zoomIdx = ZOOM_STEPS.indexOf(zoom);
  const btn = `size-7 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
    isLight
      ? "text-[#475569] hover:bg-[#e2e8f0] hover:text-[#111827]"
      : "text-[#9ca3af] hover:bg-[#262a30] hover:text-white"
  }`;

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full" onKeyDown={onKeyDown} tabIndex={-1}>
      {/* Minimal ELI toolbar */}
      <div
        className={`flex items-center justify-between gap-2 px-3 py-1.5 border-b shrink-0 ${
          isLight ? "bg-white border-[#eaecf0]" : "bg-[#16181a] border-[#232528]"
        }`}
      >
        <div className="flex items-center gap-0.5">
          <button
            id="pdf-prev-page"
            type="button"
            className={btn}
            aria-label="Previous page"
            disabled={currentPage <= 1}
            onClick={() => scrollToPage(currentPage - 1)}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span
            className={`text-[12px] font-mono tabular-nums px-1.5 ${
              isLight ? "text-[#334155]" : "text-[#cbd5e1]"
            }`}
          >
            {numPages ? `${currentPage} / ${numPages}` : "– / –"}
          </span>
          <button
            id="pdf-next-page"
            type="button"
            className={btn}
            aria-label="Next page"
            disabled={!numPages || currentPage >= numPages}
            onClick={() => scrollToPage(currentPage + 1)}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          {hitPage && (
            <button
              id="pdf-jump-highlight"
              type="button"
              onClick={scrollToHighlight}
              className={`inline-flex items-center gap-1 h-7 px-2 mr-1 rounded-md text-[11.5px] font-medium cursor-pointer transition-colors ${
                isLight
                  ? "text-[#0d9488] hover:bg-[#f0fdfa]"
                  : "text-[#2dd4bf] hover:bg-[#132221]"
              }`}
            >
              <Crosshair className="size-3.5" />
              <span className="hidden sm:inline">Cited text</span>
            </button>
          )}
          <button
            id="pdf-zoom-out"
            type="button"
            className={btn}
            aria-label="Zoom out"
            disabled={zoomIdx <= 0}
            onClick={() => setZoom(ZOOM_STEPS[Math.max(0, zoomIdx - 1)])}
          >
            <Minus className="size-3.5" />
          </button>
          <span
            className={`text-[11.5px] font-mono tabular-nums w-10 text-center ${
              isLight ? "text-[#64748b]" : "text-[#8b949e]"
            }`}
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            id="pdf-zoom-in"
            type="button"
            className={btn}
            aria-label="Zoom in"
            disabled={zoomIdx >= ZOOM_STEPS.length - 1}
            onClick={() => setZoom(ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, zoomIdx + 1)])}
          >
            <Plus className="size-3.5" />
          </button>
          <button
            id="pdf-fit-width"
            type="button"
            className={btn}
            aria-label="Fit width"
            onClick={() => setZoom(1)}
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Pages */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onContextMenu={(e) => {
          // Allow the native menu only on selected text (so copy works); block on canvas.
          if (!window.getSelection()?.toString()) e.preventDefault();
        }}
        className={`eli-pdf relative flex-1 min-h-0 overflow-auto ${
          isLight ? "bg-[#e9ecef]" : "bg-[#0f1113]"
        }`}
      >
        {error ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-sm text-[#f87171] px-6 text-center">
            <AlertTriangle className="size-5" />
            <span>Could not load the official PDF pages.</span>
            <span className="text-xs opacity-70">{error}</span>
          </div>
        ) : loadingBytes || !fileObj ? (
          <ViewerSkeleton isLight={isLight} />
        ) : (
          <Document
            file={fileObj}
            options={pdfOptions}
            suspense={false}
            onLoadSuccess={onDocLoad}
            onLoadError={(e) => setError(e?.message || String(e))}
            onSourceError={(e) => setError(e?.message || String(e))}
            loading={<ViewerSkeleton isLight={isLight} />}
            error={<span />}
            className="flex flex-col items-center gap-4 py-4 px-4 w-max min-w-full"
          >
            {Array.from({ length: numPages }, (_, i) => i + 1).map((n) => (
              <div
                key={n}
                ref={(el) => {
                  if (el) pageRefs.current.set(n, el);
                  else pageRefs.current.delete(n);
                }}
                className={`relative rounded-sm shadow-[0_4px_24px_rgba(0,0,0,0.35)] bg-white transition-shadow ${
                  hitPage === n
                    ? "ring-2 ring-[#2dd4bf]/70 ring-offset-2 ring-offset-transparent"
                    : !hitPage && n === initialPage
                    ? "ring-2 ring-[#2dd4bf]/50"
                    : ""
                }`}
              >
                <Page
                  pageNumber={n}
                  width={pageWidth}
                  suspense={false}
                  renderAnnotationLayer={false}
                  renderTextLayer
                  customTextRenderer={makeRenderer(n)}
                  onRenderTextLayerSuccess={() => onTextLayerRendered(n)}
                  onLoadError={(e) => setError(`Page ${n}: ${e?.message || String(e)}`)}
                  onRenderError={(e) => {
                    if (e?.name !== "RenderingCancelledException") {
                      setError(`Page ${n}: ${e?.message || String(e)}`);
                    }
                  }}
                  loading={
                    <div
                      style={{ width: pageWidth, height: pageWidth * 1.414 }}
                      className="bg-white animate-pulse"
                    />
                  }
                />
                <span className="absolute -left-0 -bottom-5 text-[10px] font-mono text-[#6b7280]">
                  {n}
                </span>
              </div>
            ))}
          </Document>
        )}
      </div>
    </div>
  );
}

function ViewerSkeleton({ isLight }: { isLight: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 w-full">
      <Loader2 className="size-5 animate-spin text-[#0d9488]" />
      <span className={`text-xs ${isLight ? "text-[#64748b]" : "text-[#8b949e]"}`}>
        Loading official Negarit Gazetta pages…
      </span>
    </div>
  );
}
