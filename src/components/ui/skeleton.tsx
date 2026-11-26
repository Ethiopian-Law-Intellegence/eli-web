import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  resolvedTheme?: "light" | "dark";
}

function Skeleton({
  className,
  resolvedTheme = "light",
  ...props
}: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pulse rounded-md",
        resolvedTheme === "dark" ? "bg-[#242830]" : "bg-[#e5e7eb]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
