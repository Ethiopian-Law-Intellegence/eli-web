export interface LegalScenario {
  id: string;
  chipLabel: string;
  query: string;
  proclamation: string;
  article: string;
  status: string;
  summary: string;
  headingAm: string;
  headingEn: string;
  amharicExcerpt: string;
  englishExcerpt: string;
  citationString: string;
  practiceArea: string;
  pdfUrl: string;
  pdfPage: number;
  pdfPageLabel: string;
}

export interface GazetteDocument {
  id: string;
  name: string;
  number: string;
  year: string;
  area: string;
  pdfUrl: string;
  page: number;
}
