import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Seber AI — Ethiopian Legal Intelligence",
  description:
    "Search the 2021 Commercial Code, Civil Code, and modern Ethiopian proclamations with verified Negarit Gazetta citations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="overflow-x-hidden">
      <body className="min-h-full flex flex-col antialiased bg-white text-[#0a0a0a] overflow-x-hidden min-w-0">
        {children}
      </body>
    </html>
  );
}
