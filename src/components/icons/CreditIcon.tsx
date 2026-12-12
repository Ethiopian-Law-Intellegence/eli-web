import React from "react";

/**
 * Official Hugeicons `coins-swap` icon (MIT License).
 * Source: https://icon-sets.iconify.design/hugeicons/coins-swap/
 */
export function CreditIcon({
  className = "size-4",
  strokeWidth = 1.75,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M10 7.027a6.044 6.044 0 0 1 12 1.016A6.044 6.044 0 0 1 16.973 14M14 16a6 6 0 1 1-12 0a6 6 0 0 1 12 0M2 9c0-3.317 2.683-6 6-6l-.857 1.714M22 15c0 3.317-2.683 6-6 6l.857-1.714" />
    </svg>
  );
}
