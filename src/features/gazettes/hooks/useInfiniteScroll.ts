"use client";

import { useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  /** Whether more items exist to load. */
  hasMore: boolean;
  /** Whether a load is currently in flight (prevents duplicate triggers). */
  isLoading: boolean;
  /** Callback invoked when the sentinel approaches the viewport. */
  onLoadMore: () => void;
  /** Prefetch margin before the sentinel enters the viewport. */
  rootMargin?: string;
}

/**
 * Reusable IntersectionObserver-based infinite scroll sentinel hook.
 * Uses a ref for `onLoadMore` so observer subscriptions stay stable across renders.
 */
export function useInfiniteScroll({
  hasMore,
  isLoading,
  onLoadMore,
  rootMargin = "240px",
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isLoading, rootMargin]);

  return sentinelRef;
}
