import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legal Intelligence",
  description:
    "Bilingual statutory research console for Ethiopian advocates, corporate counsel, and judicial practitioners.",
  robots: { index: false, follow: false },
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[#111827] antialiased selection:bg-[#2563eb]/20 font-sans">
      {children}
    </div>
  );
}
