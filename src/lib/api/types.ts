/** Shared TypeScript contracts for Seber AI Research, Corpus, Auth, and Public Shares. */

export interface RelatedAuthority {
  relation_type: string;
  direction: "INCOMING" | "OUTGOING";
  related_passage_key: string;
  related_passage_id: string | null;
  proof_doc_id: string | null;
  proof_article_number: string | null;
  proof_pdf_page: number | null;
  verbatim_quote: string | null;
}

export interface RetrievedPassage {
  passage_id: string;
  canonical_passage_key: string;
  corpus_version: string;
  doc_code: string;
  doc_title_am: string | null;
  doc_title_en: string | null;
  official_number: string | null;
  jurisdiction_code: string;
  hierarchy_level: number;
  hierarchy_path: string | null;
  passage_type: string;
  article_number: string | null;
  heading_am: string | null;
  heading_en: string | null;
  text_am: string | null;
  text_en: string | null;
  matched_chunk_text: string | null;
  clean_excerpt?: string | null;
  source_pdf_filename: string | null;
  source_pdf_relpath: string | null;
  pdf_page_start: number | null;
  pdf_page_end: number | null;
  legal_status: string;
  keycite_signal: string;
  retrieval_score: number;
  vector_similarity: number | null;
  extra_metadata: Record<string, unknown> | null;
  related_authorities: RelatedAuthority[];
}

export interface VerifiedCitation {
  citation_index: number;
  passage_id: string;
  canonical_passage_key: string;
  corpus_version: string;
  doc_code: string;
  doc_title_en: string | null;
  doc_title_am: string | null;
  article_number: string | null;
  cassation_file_number: string | null;
  legal_status: string;
  keycite_signal: string;
  source_pdf_filename: string | null;
  source_pdf_relpath: string | null;
  pdf_page_start: number | null;
  pdf_page_end: number | null;
  claimed_statement: string;
  quoted_excerpt: string;
  retrieval_score: number;
}

export interface RetrievalTimingsMs {
  parse_ms: number;
  embed_ms: number;
  search_ms: number;
  graph_ms: number;
  total_ms: number;
}

export interface ReasoningTimingsMs {
  retrieval: RetrievalTimingsMs;
  generation_ms: number;
  total_ms: number;
}

export type ResearchMode = "auto" | "fast" | "deep";

export interface LegalAnswer {
  query_id: string | null;
  session_id: string | null;
  parent_query_id?: string | null;
  research_mode: string;
  sub_questions: string[];
  attached_doc_codes?: string[];
  query: string;
  corpus_version: string;
  model_name: string;
  abstained: boolean;
  abstention_reason: string | null;
  answer_markdown: string;
  citations: VerifiedCitation[];
  retrieved_passages: RetrievedPassage[];
  timings_ms: ReasoningTimingsMs;
}

export interface ResearchSessionSummary {
  session_id: string;
  title: string;
  is_pinned?: boolean;
  turn_count: number;
  last_model: string | null;
  created_at: string;
  updated_at: string;
}

export interface SessionTurnDetail {
  query_id: string;
  parent_query_id?: string | null;
  turn_index: number;
  research_mode: string;
  query: string;
  query_language: string;
  corpus_version: string | null;
  model_name: string | null;
  abstained: boolean;
  abstention_reason: string | null;
  answer_markdown: string;
  latency_ms: number | null;
  created_at: string;
  feedback_rating?: number | null;
  feedback_reason?: FeedbackReason | null;
  attached_doc_codes?: string[];
  citations: VerifiedCitation[];
}

export interface ResearchSessionDetail {
  session_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  turns: SessionTurnDetail[];
}

export interface ResearchHistoryItem {
  query_id: string;
  query_text: string;
  query_language: string;
  abstained: boolean;
  model_name: string | null;
  latency_ms: number | null;
  citation_count: number;
  created_at: string;
}

export interface SavedResearchDetail {
  query_id: string;
  query: string;
  query_language: string;
  corpus_version: string | null;
  model_name: string | null;
  abstained: boolean;
  abstention_reason: string | null;
  answer_markdown: string;
  latency_ms: number | null;
  created_at: string;
  feedback_rating?: number | null;
  feedback_reason?: FeedbackReason | null;
  attached_doc_codes?: string[];
  citations: VerifiedCitation[];
}

export interface CorpusDocumentItem {
  id: string;
  doc_code: string;
  title_am: string | null;
  title_en: string | null;
  official_number: string | null;
  jurisdiction_code: string;
  hierarchy_level: number;
  legal_status: string;
  keycite_signal: string;
  source_pdf_filename: string | null;
  source_pdf_relpath: string | null;
  publication_date: string | null;
  passage_count: number;
}

export interface StreamStatusPayload {
  phase: "planning" | "retrieving" | "auditing" | "drafting" | "verifying";
  message: string;
}

export interface StreamPlanPayload {
  mode: "fast" | "deep";
  condensed_query: string;
  sub_questions: string[];
}

export interface StreamAuthoritiesPayload {
  corpus_version: string;
  count: number;
  language: string;
  timings_ms: RetrievalTimingsMs;
  audit_notes?: string[];
  passages: RetrievedPassage[];
}

export interface StreamHandlers {
  onStatus?: (payload: StreamStatusPayload) => void;
  onPlan?: (payload: StreamPlanPayload) => void;
  onAuthorities?: (payload: StreamAuthoritiesPayload) => void;
  onDelta?: (payload: { text: string }) => void;
  onAnswer?: (answer: LegalAnswer) => void;
  onDone?: (payload: { session_id: string | null; query_id: string | null }) => void;
  onError?: (message: string) => void;
}


export interface PendingNewSession {
  query: string;
  mode: ResearchMode;
  docCodes?: string[];
  jurisdictionCodes?: string[];
}

const pendingSessions = new Map<string, PendingNewSession>();


export interface PendingResearchDraft {
  query: string;
  attachedDocs?: CorpusDocumentItem[];
}

let pendingDraft: PendingResearchDraft | null = null;


export interface PassageDetail {
  passage_id: string;
  canonical_passage_key: string;
  doc_code: string;
  doc_title_en: string | null;
  doc_title_am: string | null;
  official_number: string | null;
  hierarchy_level: number;
  passage_type: string;
  article_number: string | null;
  heading_am: string | null;
  heading_en: string | null;
  text_am: string | null;
  text_en: string | null;
  legal_status: string;
  keycite_signal: string;
  source_pdf_filename: string | null;
  source_pdf_relpath: string | null;
  pdf_page_start: number | null;
  pdf_page_end: number | null;
  cassation_file_number: string | null;
  legal_holding_am: string | null;
  petitioner: string | null;
  respondent: string | null;
  decision_date_ethiopian: string | null;
  bench_judge_count: number | null;
  jurisdiction_code?: string;
  effective_from?: string | null;
  verification_status?: string;
  verified_by?: string | null;
  verified_at?: string | null;
  topics?: string[];
}

export interface LegalTopicItem {
  id: string;
  code: string;
  parent_code: string | null;
  name_en: string;
  name_am: string;
  name_by_lang: Record<string, string>;
  description: string | null;
  sort_order: number;
  statute_count: number;
  cassation_count: number;
  total_count: number;
}

export interface TopicPassageItem {
  passage_id: string;
  canonical_passage_key: string;
  doc_code: string;
  doc_title_en: string | null;
  doc_title_am: string | null;
  jurisdiction_code: string;
  hierarchy_level: number;
  article_number: string | null;
  cassation_file_number: string | null;
  heading_en: string | null;
  heading_am: string | null;
  legal_status: string;
  keycite_signal: string;
  verification_status: string;
  pdf_page_start: number | null;
  pdf_page_end: number | null;
  confidence: number;
}

export type FeedbackReason =
  | "WRONG_CITATION"
  | "OUTDATED_LAW"
  | "MISSING_CASSATION"
  | "POOR_TRANSLATION"
  | "INCOMPLETE";


export type PreferredLanguageCode =
  | "auto"
  | "en"
  | "am"
  | "om"
  | "ti"
  | "so"
  | "sid"
  | "aa"
  | "wal";

export interface AuthenticatedUser {
  id: string;
  full_name: string;
  email: string | null;
  phone_number?: string | null;
  avatar_url: string | null;
  role: string;
  kyc_status: "UNVERIFIED" | "FAYDA_VERIFIED" | "BAR_VERIFIED" | string;
  fayda_verified_at: string | null;
  telegram_username: string | null;
  preferred_language?: PreferredLanguageCode;
  default_jurisdiction?: string;
  providers: string[];
}

export interface AuthMeResponse {
  authenticated: boolean;
  user: AuthenticatedUser | null;
  guest_free_turns: number;
  fayda_kyc_enabled: boolean;
}

export interface TelegramInitResponse {
  token: string;
  deep_link: string;
  bot_username: string;
  expires_in_seconds: number;
  dev_mode_available: boolean;
}

export interface TelegramChallengeStatusResponse {
  status: "PENDING" | "VERIFIED" | "CONSUMED" | "EXPIRED";
  authenticated: boolean;
  user: AuthenticatedUser | null;
}

export interface TelegramWidgetAuthPayload {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
  guest_session_ids?: string[];
}


export interface SharedResearchLinkItem {
  token: string;
  share_url: string;
  session_id: string;
  single_query_id: string | null;
  title: string;
  view_count: number;
  created_at: string;
  updated_at: string;
  revoked_at: string | null;
}

export interface PublicSharedResearchDetail {
  token: string;
  title: string;
  created_at: string;
  view_count: number;
  turns: SessionTurnDetail[];
}

