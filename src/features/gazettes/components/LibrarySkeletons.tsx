"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface SkeletonProps {
  isLight: boolean;
  count?: number;
}

function surfaceClass(isLight: boolean): string {
  return isLight
    ? "bg-white border-[#e2e8f0]"
    : "bg-[#16181a] border-[#232528]";
}

function pulseTone(isLight: boolean): string {
  return isLight ? "bg-[#e5e7eb]" : "bg-[#242830]";
}

export function LawCardGridSkeleton({ isLight, count = 6 }: SkeletonProps) {
  const tone = pulseTone(isLight);
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 gap-3"
      aria-busy="true"
      aria-label="Loading laws"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-xl border p-4 flex flex-col justify-between ${surfaceClass(
            isLight
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <Skeleton className={`h-5 w-28 rounded-full ${tone}`} />
              <Skeleton className={`h-5 w-16 rounded-full ${tone}`} />
            </div>
            <Skeleton className={`h-4 w-4/5 mt-3 ${tone}`} />
            <Skeleton className={`h-3.5 w-3/5 mt-2 ${tone}`} />
          </div>
          <div
            className={`mt-4 pt-2.5 border-t border-dashed flex items-center justify-between ${
              isLight ? "border-[#e2e8f0]/70" : "border-[#232528]"
            }`}
          >
            <Skeleton className={`h-3.5 w-36 ${tone}`} />
            <Skeleton className={`h-3.5 w-14 ${tone}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PracticeAreaTreeSkeleton({
  isLight,
  count = 6,
}: SkeletonProps) {
  const tone = pulseTone(isLight);
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      aria-busy="true"
      aria-label="Loading practice areas"
    >
      <div className="lg:col-span-5 space-y-2">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 ${surfaceClass(
              isLight
            )}`}
          >
            <div className="flex items-start gap-2.5 flex-1 min-w-0">
              <Skeleton className={`size-4 rounded shrink-0 mt-0.5 ${tone}`} />
              <div className="flex-1 space-y-1.5">
                <Skeleton className={`h-3.5 w-3/4 ${tone}`} />
                <Skeleton className={`h-3 w-1/2 ${tone}`} />
              </div>
            </div>
            <Skeleton className={`h-5 w-9 rounded-full shrink-0 ${tone}`} />
          </div>
        ))}
      </div>
      <div className="lg:col-span-7">
        <div
          className={`rounded-xl border p-6 space-y-3 ${surfaceClass(isLight)}`}
        >
          <Skeleton className={`h-5 w-48 ${tone}`} />
          <Skeleton className={`h-3.5 w-72 ${tone}`} />
          <div className="pt-2 space-y-2">
            <Skeleton className={`h-16 w-full rounded-xl ${tone}`} />
            <Skeleton className={`h-16 w-full rounded-xl ${tone}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TopicPassageListSkeleton({
  isLight,
  count = 4,
}: SkeletonProps) {
  const tone = pulseTone(isLight);
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Loading passages">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-xl border p-3.5 space-y-2 ${surfaceClass(
            isLight
          )}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Skeleton className={`size-3.5 rounded shrink-0 ${tone}`} />
              <Skeleton className={`h-4 w-3/5 ${tone}`} />
            </div>
            <Skeleton className={`h-5 w-16 rounded-full shrink-0 ${tone}`} />
          </div>
          <Skeleton className={`h-3 w-44 ${tone}`} />
          <Skeleton className={`h-3.5 w-11/12 ${tone}`} />
        </div>
      ))}
    </div>
  );
}

export function PassageReaderSkeleton({ isLight }: { isLight: boolean }) {
  const tone = pulseTone(isLight);
  return (
    <div
      className="p-5 space-y-5"
      aria-busy="true"
      aria-label="Loading full legal text"
    >
      <div
        className={`rounded-xl border p-4 space-y-2 ${surfaceClass(isLight)}`}
      >
        <Skeleton className={`h-3 w-28 ${tone}`} />
        <Skeleton className={`h-3.5 w-full ${tone}`} />
        <Skeleton className={`h-3.5 w-5/6 ${tone}`} />
      </div>
      <div className="space-y-2.5">
        <Skeleton className={`h-3 w-24 ${tone}`} />
        <Skeleton className={`h-3.5 w-full ${tone}`} />
        <Skeleton className={`h-3.5 w-full ${tone}`} />
        <Skeleton className={`h-3.5 w-4/5 ${tone}`} />
        <Skeleton className={`h-3.5 w-11/12 ${tone}`} />
      </div>
      <div className="space-y-2.5">
        <Skeleton className={`h-3 w-28 ${tone}`} />
        <Skeleton className={`h-3.5 w-full ${tone}`} />
        <Skeleton className={`h-3.5 w-10/12 ${tone}`} />
        <Skeleton className={`h-3.5 w-3/4 ${tone}`} />
      </div>
    </div>
  );
}
