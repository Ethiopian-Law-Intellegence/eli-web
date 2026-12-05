import type { CorpusDocumentItem, PassageDetail } from "@/lib/eli-api";

export type LibraryTab = "laws" | "topics";
export type LevelFilter = "all" | 1 | 2 | 3 | 4 | 5;
export type TopicSourceFilter = "all" | "statutes" | "cassation";

export interface EthiopianRegionOption {
  readonly code: string;
  readonly label: string;
  readonly aliases: readonly string[];
}

export const ETHIOPIAN_REGIONS: readonly EthiopianRegionOption[] = [
  { code: "AA", label: "Addis Ababa", aliases: ["AA", "ADDIS_ABABA", "ET-AA", "ETH-AA", "ADDIS"] },
  { code: "DD", label: "Dire Dawa", aliases: ["DD", "DIRE_DAWA", "ET-DD", "ETH-DD"] },
  { code: "OR", label: "Oromia", aliases: ["OR", "OROMIA", "ET-OR", "ETH-OR"] },
  { code: "AM", label: "Amhara", aliases: ["AM", "AMHARA", "ET-AM", "ETH-AM"] },
  { code: "TG", label: "Tigray", aliases: ["TG", "TIGRAY", "ET-TI", "ETH-TI", "ETH-TG"] },
  { code: "SD", label: "Sidama", aliases: ["SD", "SIDAMA", "ET-SI", "ETH-SI", "ETH-SD"] },
  { code: "SM", label: "Somali", aliases: ["SM", "SOMALI", "ET-SO", "ETH-SO", "ETH-SM"] },
  { code: "AF", label: "Afar", aliases: ["AF", "AFAR", "ET-AF", "ETH-AF"] },
  { code: "BG", label: "Benishangul-Gumuz", aliases: ["BG", "BENISHANGUL_GUMUZ", "ET-BE", "ETH-BE", "ETH-BG"] },
  { code: "GM", label: "Gambella", aliases: ["GM", "GAMBELLA", "ET-GA", "ETH-GA", "ETH-GM"] },
  { code: "HR", label: "Harari", aliases: ["HR", "HARARI", "ET-HA", "ETH-HA", "ETH-HR"] },
  { code: "SE", label: "South Ethiopia", aliases: ["SE", "SOUTH_ETHIOPIA", "SNNPR", "ETH-SE"] },
  { code: "CE", label: "Central Ethiopia", aliases: ["CE", "CENTRAL_ETHIOPIA", "ETH-CE"] },
  { code: "SWE", label: "South West Ethiopia", aliases: ["SWE", "SOUTH_WEST_ETHIOPIA", "SWEPR", "ETH-SWE"] },
];

const OFFICIAL_NUMBER_PREFIX_RE =
  /^(no\.|proclamation|regulation|decree|directive|order)/i;

export function categoryLabel(level: number): string {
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
      return "Cassation Decision";
    default:
      return "Legal Instrument";
  }
}

export function formatLegalStatus(status: string): string {
  switch (status) {
    case "IN_FORCE":
      return "In Force";
    case "AMENDED":
      return "Amended";
    case "PARTIALLY_REPEALED":
      return "Partially Repealed";
    case "REPEALED":
      return "Repealed";
    case "OVERRULED":
      return "Overruled";
    default:
      return status
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
  }
}

export function keyciteBadgeClass(signal: string): string {
  switch (signal) {
    case "RED":
      return "bg-red-50 text-red-700 border-red-200";
    case "YELLOW":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

export function isFederalJurisdiction(code?: string | null): boolean {
  const norm = (code || "FDRE").trim().toUpperCase();
  return norm === "FDRE" || norm === "NATIONWIDE" || norm === "FEDERAL";
}

export function matchRegionCode(code?: string | null): string | null {
  if (!code || isFederalJurisdiction(code)) return null;
  const norm = code.trim().toUpperCase();
  const found = ETHIOPIAN_REGIONS.find(
    (r) => r.code === norm || r.aliases.includes(norm)
  );
  return found ? found.code : norm;
}

export function formatJurisdiction(code: string): string {
  if (isFederalJurisdiction(code)) {
    return code.toUpperCase() === "NATIONWIDE" ? "Nationwide" : "Federal";
  }
  const regionCode = matchRegionCode(code);
  const found = ETHIOPIAN_REGIONS.find((r) => r.code === regionCode);
  return found ? found.label : code;
}

export function formatOfficialNumber(officialNumber?: string | null): string | null {
  const trimmed = officialNumber?.trim();
  if (!trimmed) return null;
  return OFFICIAL_NUMBER_PREFIX_RE.test(trimmed) ? trimmed : `No. ${trimmed}`;
}

export function buildDocResearchPrompt(doc: CorpusDocumentItem): string {
  const displayTitle = doc.title_en || doc.title_am || doc.doc_code;
  if (doc.hierarchy_level === 5) {
    return `What are the key legal holdings and principles in ${displayTitle}?`;
  }
  const formattedNum = formatOfficialNumber(doc.official_number);
  const numSuffix =
    formattedNum &&
    !displayTitle.toLowerCase().includes((doc.official_number ?? "").trim().toLowerCase())
      ? ` (${formattedNum})`
      : "";
  return `Summarize the scope and key provisions of ${displayTitle}${numSuffix}.`;
}

export function buildPassageResearchPrompt(passage: PassageDetail): string {
  const docTitle = passage.doc_title_en || passage.doc_title_am || passage.doc_code;
  const label = passage.cassation_file_number
    ? `Federal Supreme Court Cassation File No. ${passage.cassation_file_number}`
    : passage.article_number
    ? `Article ${passage.article_number} of ${docTitle}`
    : docTitle;
  return `Explain ${label} and how Ethiopian courts apply it.`;
}
