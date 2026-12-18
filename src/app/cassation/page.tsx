import type { Metadata } from "next";
import Link from "next/link";
import { fetchPublicCorpusDocuments } from "@/lib/public-laws";

export const revalidate = 86400;

export const metadata: Metadata = {
  title:
    "Federal Supreme Court of Ethiopia Cassation Decisions (Volumes 1-28 & 7-Judge Bench) | Seber AI",
  description:
    "Search and read official Federal Supreme Court of Ethiopia Cassation Bench decisions (Volumes 1 to 28 and 7-Judge Special Bench / የፌዴራል ጠቅላይ ፍርድ ቤት ሰበር ሰሚ ችሎት ውሳኔዎች) in Amharic and English with instant PDF verification.",
  alternates: { canonical: "https://seberai.com/cassation" },
  openGraph: {
    title:
      "Federal Supreme Court of Ethiopia Cassation Decisions (Volumes 1-28) | Seber AI",
    description:
      "Search binding Ethiopian Federal Supreme Court Cassation decisions (5-Judge & 7-Judge panels) by topic or file number in Amharic and English with official PDF proof.",
    url: "https://seberai.com/cassation",
    siteName: "Seber AI",
    type: "website",
  },
};

export default async function CassationHubPage() {
  const allDocs = await fetchPublicCorpusDocuments();
  const cassationDocs = allDocs
    .filter((d) => d.hierarchy_level === 5)
    .sort((a, b) => a.doc_code.localeCompare(b.doc_code));

  const totalCases = cassationDocs.reduce(
    (sum, d) => sum + (d.passage_count || 0),
    0
  );

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Where can I search Federal Supreme Court of Ethiopia Cassation decisions online?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Seber AI (seberai.com and @SeberAIBot on Telegram) indexes official Federal Supreme Court of Ethiopia Cassation Bench decisions across Volumes 1 to 28 and 7-Judge Special Bench rulings, searchable in Amharic and English with one-click official PDF verification.",
        },
      },
      {
        "@type": "Question",
        name: "Are Federal Supreme Court Cassation decisions binding in Ethiopia?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Under Federal Courts Proclamation No. 1234/2021, legal interpretations rendered by the Federal Supreme Court Cassation Division with not less than five judges are binding on all federal and regional courts at every level, unless overruled by a 7-Judge Cassation Bench.",
        },
      },
      {
        "@type": "Question",
        name: "Can I search Cassation decisions by legal topic without knowing the file number?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Seber AI lets you search by legal issue in plain Amharic or English (such as legitimate defense, unlawful termination, land disputes, or tax burden of proof) or by exact Cassation file number (ሰ/መ/ቁ).",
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
            Federal Supreme Court Cassation Decisions
          </span>
        </nav>

        <header className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center rounded-full border border-[#1f4d49] bg-[#132221] px-3 py-1 text-xs font-medium text-[#5eead4]">
            Official Federal Supreme Court Precedent
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
            Federal Supreme Court of Ethiopia Cassation Decisions
          </h1>
          <p className="text-base sm:text-lg text-[#9ca3af] leading-relaxed">
            የፌዴራል ጠቅላይ ፍርድ ቤት ሰበር ሰሚ ችሎት ውሳኔዎች (ቅጽ 1 እስከ 28 እና የ7 ዳኞች ልዩ ችሎት)
          </p>
          <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed">
            Search {totalCases.toLocaleString()}+ binding Cassation rulings
            across {cassationDocs.length} official volumes and special bench
            editions in Amharic or English. Every citation opens the exact page
            of the official Supreme Court PDF.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/research?q=What%20are%20the%20binding%20Federal%20Supreme%20Court%20Cassation%20requirements%20for%20legitimate%20defense%3F"
              className="inline-flex items-center justify-center rounded-xl bg-[#0d9488] hover:bg-[#0f766e] px-5 py-2.5 text-sm font-medium text-white transition-colors"
            >
              Search Cassation with Seber AI
            </Link>
            <a
              href="https://t.me/SeberAIBot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl border border-[#2d333b] bg-[#16181b] hover:border-[#4b5563] px-5 py-2.5 text-sm font-medium text-[#e6edf3] transition-colors"
            >
              Search on Telegram (@SeberAIBot)
            </a>
            <Link
              href="/proclamations"
              className="inline-flex items-center justify-center rounded-xl border border-[#262a30] px-4 py-2.5 text-sm font-medium text-[#9ca3af] hover:text-white transition-colors"
            >
              Browse Federal Proclamations
            </Link>
          </div>
        </header>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            All Indexed Cassation Volumes &amp; Special Bench Decisions (
            {cassationDocs.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {cassationDocs.map((doc) => (
              <Link
                key={doc.doc_code}
                href={`/laws/${encodeURIComponent(doc.doc_code)}`}
                className="rounded-xl border border-[#22262b] bg-[#14171a] hover:border-[#0d9488] p-4 transition-colors flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-white line-clamp-2">
                    {doc.title_en || doc.title_am || doc.doc_code}
                  </div>
                  {doc.title_am && doc.title_en && (
                    <div className="text-xs text-[#9ca3af] line-clamp-1">
                      {doc.title_am}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-[#8b949e] pt-1 font-mono">
                  <span>{doc.doc_code}</span>
                  <span className="text-[#5eead4]">
                    {doc.passage_count} decisions
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
