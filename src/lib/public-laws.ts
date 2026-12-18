import type { CorpusDocumentItem } from "@/lib/api/types";

export interface DocumentTocEntry {
  article_number: string | null;
  heading_am: string | null;
  heading_en: string | null;
  cassation_file_number: string | null;
  pdf_page_start: number | null;
  legal_status: string;
}

const PUBLIC_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://api.seberai.com"
).replace(/\/+$/, "");

export function getPublicApiBase(): string {
  return PUBLIC_API_BASE;
}

export async function fetchPublicCorpusDocuments(): Promise<CorpusDocumentItem[]> {
  try {
    const res = await fetch(`${PUBLIC_API_BASE}/api/v1/research/documents`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    return Array.isArray(data) ? (data as CorpusDocumentItem[]) : [];
  } catch {
    return [];
  }
}

export async function fetchDocumentTocIndex(
  docCode: string
): Promise<DocumentTocEntry[]> {
  try {
    const res = await fetch(
      `${PUBLIC_API_BASE}/api/v1/research/documents/${encodeURIComponent(
        docCode
      )}/index?limit=250`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    return Array.isArray(data) ? (data as DocumentTocEntry[]) : [];
  } catch {
    return [];
  }
}

export function getHierarchyLabel(level: number): string {
  switch (level) {
    case 1:
      return "Constitution";
    case 2:
      return "Code / Proclamation";
    case 3:
      return "Regulation";
    case 4:
      return "Directive";
    case 5:
      return "Supreme Court Cassation";
    default:
      return "Ethiopian Law";
  }
}
