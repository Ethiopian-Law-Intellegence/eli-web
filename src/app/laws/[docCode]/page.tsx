import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchDocumentTocIndex,
  fetchPublicCorpusDocuments,
  getHierarchyLabel,
  getPublicApiBase,
} from "@/lib/public-laws";

export const revalidate = 86400;

interface LawPageProps {
  params: Promise<{ docCode: string }>;
}

async function resolveLaw(rawDocCode: string) {
  const decoded = decodeURIComponent(rawDocCode).trim();
  const docs = await fetchPublicCorpusDocuments();
  const lower = decoded.toLowerCase();
  const doc = docs.find((d) => d.doc_code.toLowerCase() === lower) ?? null;
  return { doc, docs };
}

export async function generateMetadata({ params }: LawPageProps): Promise<Metadata> {
  const { docCode } = await params;
  const { doc } = await resolveLaw(docCode);
  if (!doc) {
    return { title: "Law Not Found | Seber AI" };
  }
  const primaryTitle = doc.title_en || doc.title_am || doc.doc_code;
  const category = getHierarchyLabel(doc.hierarchy_level);
  const statusText =
    doc.legal_status === "REPEALED"
      ? "Repealed"
      : doc.legal_status === "AMENDED"
      ? "Amended"
      : "In Force";

  const descriptionParts = [
    `${primaryTitle}${doc.title_am && doc.title_en ? ` (${doc.title_am})` : ""}.`,
    `Official Ethiopian ${category} (${statusText})`,
    doc.official_number ? `No. ${doc.official_number}` : null,
    doc.passage_count > 0 ? `with ${doc.passage_count} indexed provisions` : null,
    "Search articles, check amendments, and open the official PDF on Seber AI.",
  ].filter(Boolean);

  const canonical = `https://seberai.com/laws/${encodeURIComponent(doc.doc_code)}`;
  return {
    title: `${primaryTitle} | Seber AI`,
    description: descriptionParts.join(" "),
    alternates: { canonical },
    openGraph: {
      title: `${primaryTitle} | Seber AI`,
      description: descriptionParts.join(" "),
      url: canonical,
      siteName: "Seber AI",
      type: "article",
    },
  };
}

export default async function PublicLawPage({ params }: LawPageProps) {
  const { docCode } = await params;
  const { doc, docs } = await resolveLaw(docCode);
  if (!doc) notFound();
  const tocEntries = await fetchDocumentTocIndex(doc.doc_code);

  const primaryTitle = doc.title_en || doc.title_am || doc.doc_code;
  const secondaryTitle = doc.title_en && doc.title_am ? doc.title_am : null;
  const category = getHierarchyLabel(doc.hierarchy_level);
  const statusLabel =
    doc.legal_status === "REPEALED"
      ? "Repealed"
      : doc.legal_status === "AMENDED"
      ? "Amended"
      : "In Force";

  const statusTone =
    doc.legal_status === "REPEALED"
      ? "border-red-500/30 bg-red-500/10 text-red-300"
      : doc.legal_status === "AMENDED"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";

  const pdfUrl = doc.source_pdf_relpath
    ? `${getPublicApiBase()}/api/v1/research/documents/${doc.id}/pdf`
    : null;

  const related = docs
    .filter(
      (d) =>
        d.doc_code !== doc.doc_code && d.hierarchy_level === doc.hierarchy_level
    )
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: primaryTitle,
    alternateName: secondaryTitle || undefined,
    legislationIdentifier: doc.official_number || doc.doc_code,
    legislationJurisdiction: "Ethiopia",
    legislationType: category,
    legislationLegalForce:
      doc.legal_status === "REPEALED" ? "NotInForce" : "InForce",
    datePublished: doc.publication_date || undefined,
    inLanguage: ["en", "am"],
    url: `https://seberai.com/laws/${encodeURIComponent(doc.doc_code)}`,
    publisher: {
      "@type": "Organization",
      name: "Seber AI",
      url: "https://seberai.com",
    },
  };

  return (
    <main className="min-h-screen bg-[#0b0d0f] text-[#e6edf3]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-3xl mx-auto px-5 py-10 sm:py-14 space-y-8">
        <nav className="flex items-center gap-2 text-xs text-[#8b949e]">
          <Link href="/" className="hover:text-white transition-colors">
            Seber AI
          </Link>
          <span>/</span>
          <Link href="/library" className="hover:text-white transition-colors">
            Ethiopian Legal Library
          </Link>
          <span>/</span>
          <span className="text-[#cbd5e1] truncate">{doc.doc_code}</span>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-[#1f4d49] bg-[#132221] px-2.5 py-0.5 text-[#5eead4] font-medium">
              {category}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-medium ${statusTone}`}
            >
              {statusLabel}
            </span>
            <span className="rounded-full border border-[#262a30] bg-[#16181b] px-2.5 py-0.5 text-[#9ca3af] font-mono">
              {doc.jurisdiction_code}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-snug">
            {primaryTitle}
          </h1>

          {secondaryTitle && (
            <p className="text-base sm:text-lg text-[#9ca3af] leading-relaxed">
              {secondaryTitle}
            </p>
          )}
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#22262b] bg-[#14171a] p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#8b949e]">
              Document Code
            </div>
            <div className="mt-1 text-xs font-mono text-white truncate">
              {doc.doc_code}
            </div>
          </div>
          <div className="rounded-xl border border-[#22262b] bg-[#14171a] p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#8b949e]">
              Official No.
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {doc.official_number || "Official Text"}
            </div>
          </div>
          <div className="rounded-xl border border-[#22262b] bg-[#14171a] p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#8b949e]">
              Indexed Sections
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {doc.passage_count.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-[#22262b] bg-[#14171a] p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#8b949e]">
              Legal Status
            </div>
            <div className="mt-1 text-sm font-medium text-white">
              {statusLabel}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#1f3b38] bg-[#101c1c] p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Research this Ethiopian law with Seber AI
          </h2>
          <p className="text-sm text-[#cbd5e1] leading-relaxed">
            Ask any question about{" "}
            <span className="text-white font-medium">{primaryTitle}</span> in
            English or Amharic. Seber AI cites the exact article or Cassation
            holding, checks repealed and amended status, and opens the official
            source PDF page in one click.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/research?law=${encodeURIComponent(doc.doc_code)}`}
              className="inline-flex items-center justify-center rounded-xl bg-[#0d9488] hover:bg-[#0f766e] px-4 py-2.5 text-sm font-medium text-white transition-colors"
            >
              Ask Seber AI about this law
            </Link>
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl border border-[#2d333b] bg-[#16181b] hover:border-[#4b5563] px-4 py-2.5 text-sm font-medium text-[#e6edf3] transition-colors"
              >
                Open Official PDF
              </a>
            )}
            <Link
              href="/library"
              className="inline-flex items-center justify-center rounded-xl border border-[#262a30] px-4 py-2.5 text-sm font-medium text-[#9ca3af] hover:text-white transition-colors"
            >
              Browse All 1,000+ Laws
            </Link>
          </div>
        </section>

        {tocEntries.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#8b949e]">
              {doc.hierarchy_level === 5
                ? `Indexed Cassation Decisions (${tocEntries.length})`
                : `Table of Contents / Indexed Articles (${tocEntries.length})`}
            </h2>
            <div className="rounded-xl border border-[#22262b] bg-[#14171a] divide-y divide-[#1f2328] max-h-[520px] overflow-y-auto">
              {tocEntries.map((entry, idx) => {
                const label = entry.cassation_file_number
                  ? `Cassation File No. ${entry.cassation_file_number} (ሰ/መ/ቁ ${entry.cassation_file_number})`
                  : entry.article_number
                  ? `Article ${entry.article_number}`
                  : `Section ${idx + 1}`;
                const heading =
                  entry.heading_en || entry.heading_am || "";
                const askPrompt = entry.cassation_file_number
                  ? `Explain Federal Supreme Court Cassation File No. ${entry.cassation_file_number}`
                  : entry.article_number
                  ? `Explain Article ${entry.article_number} of ${primaryTitle}`
                  : `Summarize ${primaryTitle}`;
                return (
                  <div
                    key={`${idx}-${entry.cassation_file_number || entry.article_number || "s"}`}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-medium text-[#5eead4] mr-2">
                        {label}
                      </span>
                      {heading && (
                        <span className="text-[#cbd5e1]">{heading}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {entry.pdf_page_start != null && (
                        <span className="font-mono text-[#8b949e]">
                          p. {entry.pdf_page_start}
                        </span>
                      )}
                      <Link
                        href={`/research?law=${encodeURIComponent(
                          doc.doc_code
                        )}&q=${encodeURIComponent(askPrompt)}`}
                        className="text-[#2dd4bf] hover:underline font-medium"
                      >
                        Ask AI
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#8b949e]">
              More Ethiopian {category}s
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {related.map((item) => (
                <Link
                  key={item.doc_code}
                  href={`/laws/${encodeURIComponent(item.doc_code)}`}
                  className="rounded-xl border border-[#22262b] bg-[#14171a] hover:border-[#0d9488] p-4 transition-colors block"
                >
                  <div className="text-sm font-medium text-white line-clamp-2">
                    {item.title_en || item.title_am || item.doc_code}
                  </div>
                  <div className="mt-1.5 text-xs text-[#8b949e] font-mono">
                    {item.official_number || item.doc_code} ·{" "}
                    {item.passage_count} sections
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
