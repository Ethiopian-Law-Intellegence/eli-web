import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SeberLogo } from "@/components/SeberLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF9F8] text-[#1C2429] flex flex-col items-center justify-center px-6 text-center">
      <SeberLogo size={36} showWordmark theme="light" />
      <h1 className="mt-6 text-xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#64748b]">
        The page you requested does not exist or may have been moved.
      </p>
      <Link
        href="/research"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1C2429] hover:bg-[#2c3840] text-white text-sm font-medium px-5 py-2.5 transition-colors"
      >
        <span>Open Seber AI</span>
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
