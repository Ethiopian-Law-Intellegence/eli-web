"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Maximize2,
  Minus,
  Plus,
  AlertTriangle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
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
/** Number of pages to keep mounted above and below `currentPage` (max 5 canvases in DOM). */
const PAGE_RENDER_WINDOW = 2;
/** Max pages to scan for text highlights (sliced citation PDFs are <= 25 pages). */
const MAX_HIGHLIGHT_SCAN_PAGES = 25;

export default function PdfCanvasViewer({
  url,
  highlightTexts = [],
  initialPage = 1,
  isLight = false,
}: PdfCanvasViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const scrollRafRef = useRef<number | null>(null);

  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [pageAspectRatio, setPageAspectRatio] = useState(1.414);
  const [currentPage, setCurrentPage] = useState(Math.max(1, initialPage));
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

  // Reset viewer state cleanly when the target PDF URL changes.
  useEffect(() => {
    setNumPages(0);
    setPdf(null);
    setHighlights(new Map());
    setHitPage(null);
    setError(null);
    setCurrentPage(Math.max(1, initialPage));
    didAutoScroll.current = false;
    pageRefs.current.clear();
  }, [url, initialPage]);

  // Let PDF.js stream pages via HTTP Range requests (same-origin `/api/v1` proxy)
  // so 20-30 MB books render Page 1 immediately without buffering the whole file.
  const fileObj = useMemo(() => {
    const resolvedUrl =
      typeof window !== "undefined" && url.startsWith("/")
        ? `${window.location.origin}${url}`
        : url;
    return {
      url: resolvedUrl,
      withCredentials: true,
    };
  }, [url]);

  // Local PDF.js decoders (JBIG2, OpenJPEG, QCMS color profiles, CJK/CID cmaps, standard fonts)
  // + disableAutoFetch so only visible page chunks are downloaded on demand.
  const pdfOptions = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return {
      cMapUrl: `${origin}/pdfjs/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${origin}/pdfjs/standard_fonts/`,
      wasmUrl: `${origin}/pdfjs/wasm/`,
      iccUrl: `${origin}/pdfjs/iccs/`,
      disableAutoFetch: true,
      disableStream: false,
    };
  }, []);

  // Track container width for fit-width rendering (debounced + jitter-guarded to prevent resize/scrollbar re-render loops).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    setContainerWidth(Math.floor(el.clientWidth));
    let timer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(([entry]) => {
      const next = Math.floor(entry.contentRect.width);
      if (next <= 0) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setContainerWidth((prev) =>
          prev === 0 || Math.abs(next - prev) >= 12 ? next : prev
        );
      }, 120);
    });
    ro.observe(el);
    return () => {
      if (timer) clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  const onDocLoad = useCallback(
    (doc: LoadedPdf) => {
      setNumPages(doc.numPages);
      setPdf(doc);
      // Sample page 1 aspect ratio so virtualized placeholders match real page height
      doc
        .getPage(1)
        .then((p) => {
          const vp = p.getViewport({ scale: 1 });
          if (vp.width > 0 && vp.height > 0) {
            setPageAspectRatio(vp.height / vp.width);
          }
        })
        .catch(() => {});
    },
    []
  );

  // Compute highlight ranges asynchronously in the background (capped for small sliced PDFs).
  useEffect(() => {
    if (!pdf || probes.length === 0) return;
    let cancelled = false;
    const scanLimit = Math.min(pdf.numPages, MAX_HIGHLIGHT_SCAN_PAGES);
    (async () => {
      const map = new Map<number, PageHighlights>();
      let firstHit: number | null = null;
      for (let n = 1; n <= scanLimit; n++) {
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

  const scrollToPage = useCallback(
    (n: number, smooth = true) => {
      const clamped = Math.min(Math.max(1, n), numPages || 1);
      setCurrentPage(clamped);
      const el = pageRefs.current.get(clamped);
      const sc = scrollRef.current;
      if (!el || !sc) return;
      sc.scrollTo({
        top: el.offsetTop - 12,
        behavior: smooth ? "smooth" : "auto",
      });
    },
    [numPages]
  );

  const scrollToHighlight = useCallback(() => {
    const mark = scrollRef.current?.querySelector(
      "mark.eli-hl"
    ) as HTMLElement | null;
    const sc = scrollRef.current;
    if (mark && sc) {
      const top =
        mark.getBoundingClientRect().top -
        sc.getBoundingClientRect().top +
        sc.scrollTop;
      sc.scrollTo({
        top: Math.max(0, top - sc.clientHeight / 3),
        behavior: "smooth",
      });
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

  // rAF-throttled scroll listener to update `currentPage` and shift the mounted canvas window.
  const onScroll = useCallback(() => {
    if (scrollRafRef.current != null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const sc = scrollRef.current;
      if (!sc) return;
      const mid = sc.scrollTop + sc.clientHeight / 3;
      let cur = 1;
      pageRefs.current.forEach((el, n) => {
        if (el.offsetTop <= mid) cur = Math.max(cur, n);
      });
      setCurrentPage((prev) => (prev === cur ? prev : cur));
    });
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current != null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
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

  const basePageWidth = Math.min(Math.max(240, containerWidth - 40), 780);
  const pageWidth = Math.round(basePageWidth * zoom);
  const estimatedPageHeight = Math.round(pageWidth * pageAspectRatio);
  const zoomIdx = ZOOM_STEPS.indexOf(zoom);
  const resolvedTheme = isLight ? "light" : "dark";
  const btn = `size-7 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
    isLight
      ? "text-[#475569] hover:bg-[#e2e8f0] hover:text-[#111827]"
      : "text-[#9ca3af] hover:bg-[#262a30] hover:text-white"
  }`;

  return (
    <div
      className="flex flex-col flex-1 min-h-0 w-full"
      onKeyDown={onKeyDown}
      tabIndex={-1}
    >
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
            className={`text-[12px] font-mono tabular-nums w-11 text-center ${
              isLight ? "text-[#334155]" : "text-[#cbd5e1]"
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
            onClick={() =>
              setZoom(ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, zoomIdx + 1)])
            }
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Windowed Virtualized Pages */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onContextMenu={(e) => {
          // Allow the native menu only on selected text (so copy works); block on canvas.
          if (!window.getSelection()?.toString()) e.preventDefault();
        }}
        className={`eli-pdf relative flex-1 min-h-0 overflow-auto [scrollbar-gutter:stable] ${
          isLight ? "bg-[#e9ecef]" : "bg-[#0f1113]"
        }`}
      >
        {error ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-sm text-[#f87171] px-6 text-center">
            <AlertTriangle className="size-5" />
            <span>Could not load the official PDF pages.</span>
            <span className="text-xs opacity-70">{error}</span>
          </div>
        ) : (
          <Document
            file={fileObj}
            options={pdfOptions}
            suspense={false}
            onLoadSuccess={onDocLoad}
            onLoadError={(e) => setError(e?.message || String(e))}
            onSourceError={(e) => setError(e?.message || String(e))}
            loading={<ViewerSkeleton isLight={isLight} width={pageWidth} />}
            error={<span />}
            className="flex flex-col items-center gap-4 py-4 px-4 w-max min-w-full"
          >
            {Array.from({ length: numPages }, (_, i) => i + 1).map((n) => {
              const shouldRender =
                Math.abs(n - currentPage) <= PAGE_RENDER_WINDOW ||
                (hitPage != null && n === hitPage);
              return (
                <div
                  key={n}
                  ref={(el) => {
                    if (el) pageRefs.current.set(n, el);
                    else pageRefs.current.delete(n);
                  }}
                  style={{
                    width: pageWidth,
                    minHeight: estimatedPageHeight,
                  }}
                  className={`relative rounded-sm shadow-[0_4px_24px_rgba(0,0,0,0.35)] bg-white transition-shadow ${
                    hitPage === n
                      ? "ring-2 ring-[#2dd4bf]/70 ring-offset-2 ring-offset-transparent"
                      : !hitPage && n === initialPage && numPages <= 25
                      ? "ring-2 ring-[#2dd4bf]/50"
                      : ""
                  }`}
                >
                  {shouldRender ? (
                    <Page
                      pageNumber={n}
                      width={pageWidth}
                      suspense={false}
                      renderAnnotationLayer={false}
                      renderTextLayer
                      customTextRenderer={makeRenderer(n)}
                      onRenderTextLayerSuccess={() => onTextLayerRendered(n)}
                      onLoadError={(e) =>
                        setError(`Page ${n}: ${e?.message || String(e)}`)
                      }
                      onRenderError={(e) => {
                        if (e?.name !== "RenderingCancelledException") {
                          setError(`Page ${n}: ${e?.message || String(e)}`);
                        }
                      }}
                      loading={
                        <div
                          style={{
                            width: pageWidth,
                            height: estimatedPageHeight,
                          }}
                          className="p-8 space-y-3 bg-white"
                        >
                          <Skeleton
                            resolvedTheme="light"
                            className="h-5 w-2/3"
                          />
                          <Skeleton
                            resolvedTheme="light"
                            className="h-3.5 w-full"
                          />
                          <Skeleton
                            resolvedTheme="light"
                            className="h-3.5 w-11/12"
                          />
                          <Skeleton
                            resolvedTheme="light"
                            className="h-3.5 w-4/5"
                          />
                        </div>
                      }
                    />
                  ) : (
                    <div
                      style={{
                        width: pageWidth,
                        height: estimatedPageHeight,
                      }}
                      className={`flex items-center justify-center text-xs font-mono ${
                        isLight
                          ? "bg-white text-[#94a3b8]"
                          : "bg-[#1b1e23] text-[#6e7681]"
                      }`}
                    >
                      Page {n}
                    </div>
                  )}
                  <span className="absolute left-0 -bottom-5 text-[10px] font-mono text-[#6b7280]">
                    {n}
                  </span>
                </div>
              );
            })}
          </Document>
        )}
      </div>
    </div>
  );
}

function ViewerSkeleton({
  isLight,
  width,
}: {
  isLight: boolean;
  width: number;
}) {
  const resolvedTheme = isLight ? "light" : "dark";
  const skeletonWidth = Math.min(Math.max(width || 460, 320), 680);
  return (
    <div
      className="flex flex-col items-center py-6 px-4 w-full"
      aria-busy="true"
      aria-label="Loading official PDF"
    >
      <div
        style={{ width: skeletonWidth, minHeight: Math.round(skeletonWidth * 1.25) }}
        className={`rounded-sm border p-8 space-y-4 shadow-sm ${
          isLight
            ? "bg-white border-[#e2e8f0]"
            : "bg-[#16181a] border-[#232528]"
        }`}
      >
        <Skeleton resolvedTheme={resolvedTheme} className="h-6 w-2/3 mx-auto" />
        <Skeleton resolvedTheme={resolvedTheme} className="h-4 w-1/2 mx-auto" />
        <div className="pt-4 space-y-2.5">
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-11/12" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-4/5" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-10/12" />
        </div>
        <div className="pt-4 space-y-2.5">
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-5/6" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-full" />
          <Skeleton resolvedTheme={resolvedTheme} className="h-3.5 w-3/4" />
        </div>
      </div>
    </div>
  );
}
