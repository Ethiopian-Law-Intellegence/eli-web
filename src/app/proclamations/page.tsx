import type { Metadata } from "next";
import Link from "next/link";
import { fetchPublicCorpusDocuments } from "@/lib/public-laws";

export const revalidate = 86400;

export const metadata: Metadata = {
  title:
    "Ethiopian Federal Negarit Gazeta Proclamations, Codes, Regulations & NBE Directives | Seber AI",
  description:
    "Browse and search 1,000+ official Ethiopian laws: FDRE Constitution, Civil, Criminal, Commercial, and 2026 Criminal Procedure Codes, Federal Proclamations, Council of Ministers Regulations, and NBE Directives with repealed-law checks and official PDFs.",
  alternates: { canonical: "https://seberai.com/proclamations" },
  openGraph: {
    title:
      "Ethiopian Federal Negarit Gazeta Proclamations, Codes & Directives | Seber AI",
    description:
      "Search 1,000+ verified Ethiopian laws and directives in Amharic and English with repealed-law warnings and official Negarit Gazeta PDF proof.",
    url: "https://seberai.com/proclamations",
    siteName: "Seber AI",
    type: "website",
  },
};

const GROUPS = [
  {
    level: 1,
    title: "FDRE Constitution",
    titleAm: "የኢ.ፌ.ዲ.ሪ. ሕገ መንግሥት",
  },
  {
    level: 2,
    title: "Federal Codes & Proclamations",
    titleAm: "የፌዴራል ኮዶች እና አዋጆች",
  },
  {
    level: 3,
    title: "Council of Ministers Regulations",
    titleAm: "የሚኒስትሮች ምክር ቤት ደንቦች",
  },
  {
    level: 4,
    title: "National Bank (NBE), Ministry & Municipal Directives",
    titleAm: "የብሔራዊ ባንክ፣ የሚኒስቴር መሥሪያ ቤቶች እና የከተማ መመሪያዎች",
  },
];

export default async function ProclamationsHubPage() {
  const allDocs = await fetchPublicCorpusDocuments();
  const statutoryDocs = allDocs.filter((d) => d.hierarchy_level <= 4);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Where can I search official Ethiopian Federal Negarit Gazeta proclamations and directives?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Seber AI (seberai.com) provides instant bilingual search across 1,000+ official Ethiopian laws including the FDRE Constitution, Codes, Federal Negarit Gazeta Proclamations, Council of Ministers Regulations, and National Bank of Ethiopia (NBE) Directives, with one-click official PDF verification.",
        },
      },
      {
        "@type": "Question",
        name: "Does Seber AI include recent 2024 to 2026 Ethiopian laws and repealed-law checks?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Seber AI indexes recent enactments including the Ethiopian Startup Proclamation No. 1396/2024, Personal Data Protection Proclamation No. 1321/2024, Special Economic Zone Proclamation No. 1322/2024, Criminal Procedure and Evidence Code Proclamation No. 1410/2026, and NBE Foreign Exchange Directive FXD/01/2024, while flagging repealed laws automatically.",
        },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#0b0d0f] text-[#e6edf3]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-5xl mx-auto px-5 py-10 sm:py-14 space-y-10">
        <nav className="flex items-center gap-2 text-xs text-[#8b949e]">
          <Link href="/" className="hover:text-white transition-colors">
            Seber AI
          </Link>
          <span>/</span>
          <span className="text-[#cbd5e1]">
            Ethiopian Proclamations, Codes &amp; Directives
          </span>
        </nav>

        <header className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center rounded-full border border-[#1f4d49] bg-[#132221] px-3 py-1 text-xs font-medium text-[#5eead4]">
            Official Ethiopian Primary Legislation
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
            Ethiopian Federal Negarit Gazeta Proclamations, Codes &amp;
            Directives
          </h1>
          <p className="text-base sm:text-lg text-[#9ca3af] leading-relaxed">
            የፌዴራል ነጋሪት ጋዜጣ አዋጆች፣ ኮዶች፣ ደንቦች እና የብሔራዊ ባንክ መመሪያዎች
          </p>
          <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed">
            Browse {statutoryDocs.length.toLocaleString()}+ verified Ethiopian
            statutes, regulations, and directives with live In Force, Amended,
            and Repealed status tracking and official PDF verification.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/research"
              className="inline-flex items-center justify-center rounded-xl bg-[#0d9488] hover:bg-[#0f766e] px-5 py-2.5 text-sm font-medium text-white transition-colors"
            >
              Ask Seber AI Any Legal Question
            </Link>
            <Link
              href="/cassation"
              className="inline-flex items-center justify-center rounded-xl border border-[#2d333b] bg-[#16181b] hover:border-[#4b5563] px-5 py-2.5 text-sm font-medium text-[#e6edf3] transition-colors"
            >
              Browse Supreme Court Cassation (Vol. 1-28)
            </Link>
          </div>
        </header>

        <div className="space-y-10">
          {GROUPS.map((group) => {
            const allGroupItems = statutoryDocs
              .filter((d) => d.hierarchy_level === group.level)
              .sort((a, b) => {
                // Prioritize IN_FORCE, Codes, and newest enactments first
                const statusDiff =
                  (a.legal_status === "REPEALED" ? 1 : 0) -
                  (b.legal_status === "REPEALED" ? 1 : 0);
                if (statusDiff !== 0) return statusDiff;
                const codeDiff =
                  (b.doc_code.includes("-CODE-") ? 1 : 0) -
                  (a.doc_code.includes("-CODE-") ? 1 : 0);
                if (codeDiff !== 0) return codeDiff;
                return (b.publication_date || "").localeCompare(
                  a.publication_date || ""
                );
              });
            if (allGroupItems.length === 0) return null;
            const maxVisible = group.level === 2 ? 48 : 30;
            const items = allGroupItems.slice(0, maxVisible);
            return (
              <section key={group.level} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1f2328] pb-2">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {group.title} ({allGroupItems.length})
                    </h2>
                    <p className="text-xs text-[#8b949e]">{group.titleAm}</p>
                  </div>
                  {allGroupItems.length > items.length && (
                    <Link
                      href="/library"
                      className="text-xs font-medium text-[#2dd4bf] hover:underline"
                    >
                      View all {allGroupItems.length} in Library →
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {items.map((doc) => {
                    const isRepealed = doc.legal_status === "REPEALED";
                    return (
                      <Link
                        key={doc.doc_code}
                        href={`/laws/${encodeURIComponent(doc.doc_code)}`}
                        className="rounded-xl border border-[#22262b] bg-[#14171a] hover:border-[#0d9488] p-3.5 transition-colors flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-white line-clamp-2">
                            {doc.title_en || doc.title_am || doc.doc_code}
                          </div>
                          {doc.title_am && doc.title_en && (
                            <div className="text-xs text-[#9ca3af] line-clamp-1">
                              {doc.title_am}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11.5px] font-mono text-[#8b949e] pt-1">
                          <span className="truncate">
                            {doc.official_number || doc.doc_code}
                          </span>
                          <span
                            className={
                              isRepealed ? "text-red-400" : "text-emerald-400"
                            }
                          >
                            {isRepealed ? "REPEALED" : "IN FORCE"}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
