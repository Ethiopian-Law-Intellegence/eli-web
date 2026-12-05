/**
 * Typed client & SSE stream consumer for Ethiopian Legal Intelligence (ELI) Backend API.
 * Zero mock data — connects directly to FastAPI + PostgreSQL/pgvector (`corpus_live`).
 */

export const ELI_API_BASE =
  typeof window !== "undefined"
    ? "/api/v1"
    : process.env.NEXT_PUBLIC_ELI_API_URL?.replace(/\/$/, "") ||
      "http://localhost:8001/api/v1";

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
  onAnswer?: (answer: LegalAnswer) => void;
  onDone?: (payload: { session_id: string | null; query_id: string | null }) => void;
  onError?: (message: string) => void;
}

export async function streamResearchAnswer(
  query: string,
  handlers: StreamHandlers,
  options?: {
    sessionId?: string | null;
    parentQueryId?: string | null;
    isRootBranch?: boolean;
    mode?: ResearchMode;
    docCodes?: string[];
    jurisdictionCodes?: string[];
    responseLanguage?: "auto" | "en" | "am";
    signal?: AbortSignal;
  }
): Promise<void> {
  const response = await fetch(`${ELI_API_BASE}/research/answer/stream`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      session_id: options?.sessionId || null,
      ...(options?.parentQueryId ? { parent_query_id: options.parentQueryId } : {}),
      ...(options?.isRootBranch ? { is_root_branch: true } : {}),
      mode: options?.mode || "auto",
      response_language: options?.responseLanguage || "auto",
      ...(options?.docCodes?.length ? { doc_codes: options.docCodes } : {}),
      ...(options?.jurisdictionCodes?.length
        ? { jurisdiction_codes: options.jurisdictionCodes }
        : {}),
    }),
    signal: options?.signal,
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `ELI API error (${response.status}): ${text || response.statusText}`
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      if (!frame.trim()) continue;
      let eventName = "message";
      const dataLines: string[] = [];

      for (const line of frame.split("\n")) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trim());
        }
      }

      if (dataLines.length === 0) continue;
      const rawJson = dataLines.join("\n");
      try {
        const parsed = JSON.parse(rawJson);
        if (eventName === "status") handlers.onStatus?.(parsed);
        else if (eventName === "plan") handlers.onPlan?.(parsed);
        else if (eventName === "authorities") handlers.onAuthorities?.(parsed);
        else if (eventName === "answer") handlers.onAnswer?.(parsed);
        else if (eventName === "done") handlers.onDone?.(parsed);
        else if (eventName === "error")
          handlers.onError?.(parsed?.message || "Unknown streaming error");
      } catch {
        // Ignore malformed SSE chunk
      }
    }
  }
}

export async function fetchResearchSessions(
  limit = 30
): Promise<ResearchSessionSummary[]> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions?limit=${limit}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Failed to fetch sessions (${res.status})`);
  return res.json();
}

export async function fetchResearchSession(
  sessionId: string
): Promise<ResearchSessionDetail> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Session not found (${res.status})`);
  return res.json();
}

export async function updateResearchSession(
  sessionId: string,
  payload: { title?: string; is_pinned?: boolean }
): Promise<void> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update session (${res.status})`);
}

export async function compactResearchSession(sessionId: string): Promise<{
  session_id: string;
  compacted: boolean;
  compacted_up_to_turn: number;
  summary_preview: string | null;
}> {
  const res = await fetch(
    `${ELI_API_BASE}/research/sessions/${sessionId}/compact`,
    { method: "POST", credentials: "include" }
  );
  if (!res.ok) throw new Error(`Failed to compact session (${res.status})`);
  return res.json();
}

export async function renameResearchSession(
  sessionId: string,
  title: string
): Promise<{ session_id: string; success: boolean; title?: string }> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ title: title.trim() }),
  });
  if (!res.ok) throw new Error(`Failed to rename session (${res.status})`);
  return res.json();
}

export async function deleteResearchSession(
  sessionId: string
): Promise<{ session_id: string; success: boolean }> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Failed to delete session (${res.status})`);
  return res.json();
}

export interface PendingNewSession {
  query: string;
  mode: ResearchMode;
  docCodes?: string[];
  jurisdictionCodes?: string[];
}

const pendingSessions = new Map<string, PendingNewSession>();

export function setPendingNewSession(
  sessionId: string,
  payload: PendingNewSession
): void {
  pendingSessions.set(sessionId, payload);
}

export function peekPendingNewSession(
  sessionId: string
): PendingNewSession | null {
  return pendingSessions.get(sessionId) ?? null;
}

export function clearPendingNewSession(sessionId: string): void {
  pendingSessions.delete(sessionId);
}

export interface PendingResearchDraft {
  query: string;
  attachedDocs?: CorpusDocumentItem[];
}

let pendingDraft: PendingResearchDraft | null = null;

export function setPendingResearchDraft(draft: PendingResearchDraft): void {
  pendingDraft = draft;
}

export function consumePendingResearchDraft(): PendingResearchDraft | null {
  const draft = pendingDraft;
  pendingDraft = null;
  return draft;
}

export function getPassagePdfUrl(passageId: string, padding = 0): string {
  const qs = padding > 0 ? `?padding=${padding}` : "";
  return `${ELI_API_BASE}/research/passages/${passageId}/pdf${qs}`;
}

export function getDocumentPdfUrl(documentId: string): string {
  return `${ELI_API_BASE}/research/documents/${documentId}/pdf`;
}

export async function fetchResearchHistory(
  limit = 30
): Promise<ResearchHistoryItem[]> {
  const res = await fetch(`${ELI_API_BASE}/research/history?limit=${limit}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Failed to fetch history (${res.status})`);
  return res.json();
}

export async function fetchSavedResearchQuery(
  queryId: string
): Promise<SavedResearchDetail> {
  const res = await fetch(`${ELI_API_BASE}/research/queries/${queryId}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Query not found (${res.status})`);
  return res.json();
}

export async function fetchCorpusDocuments(): Promise<CorpusDocumentItem[]> {
  const res = await fetch(`${ELI_API_BASE}/research/documents`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch documents (${res.status})`);
  return res.json();
}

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

export async function submitQueryFeedback(
  queryId: string,
  rating: 1 | -1 | null,
  reason: FeedbackReason | null = null
): Promise<{
  query_id: string;
  feedback_rating: number | null;
  feedback_reason: FeedbackReason | null;
  feedback_at: string | null;
}> {
  const res = await fetch(`${ELI_API_BASE}/research/queries/${queryId}/feedback`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, reason }),
  });
  if (!res.ok) throw new Error(`Failed to save feedback (${res.status})`);
  return res.json();
}

export async function undoSessionTurns(
  sessionId: string,
  payload: { from_turn_index?: number; from_query_id?: string | null }
): Promise<{
  session_id: string;
  undone_count: number;
  remaining_turns: number;
  compaction_reset: boolean;
}> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}/undo`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to undo turn (${res.status})`);
  return res.json();
}

export interface AuthenticatedUser {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  role: string;
  kyc_status: "UNVERIFIED" | "FAYDA_VERIFIED" | "BAR_VERIFIED" | string;
  fayda_verified_at: string | null;
  telegram_username: string | null;
  preferred_language?: "auto" | "en" | "am";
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

export async function fetchAuthMe(): Promise<AuthMeResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/me`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Auth check failed (${res.status})`);
  return res.json();
}

export async function updateUserPreferences(
  prefs:
    | "auto"
    | "en"
    | "am"
    | {
        preferred_language?: "auto" | "en" | "am";
        default_jurisdiction?: string;
      }
): Promise<AuthMeResponse> {
  const body =
    typeof prefs === "string" ? { preferred_language: prefs } : prefs;
  const res = await fetch(`${ELI_API_BASE}/auth/preferences`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Failed to update preferences (${res.status})`);
  return res.json();
}

export async function initTelegramLogin(
  guestSessionIds: string[] = []
): Promise<TelegramInitResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/telegram/init`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guest_session_ids: guestSessionIds }),
  });
  if (!res.ok) throw new Error(`Failed to start Telegram login (${res.status})`);
  return res.json();
}

export async function pollTelegramLoginStatus(
  token: string
): Promise<TelegramChallengeStatusResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/telegram/status/${token}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Failed to check login status (${res.status})`);
  return res.json();
}

export async function devConfirmTelegramLogin(
  token: string,
  profile?: {
    telegram_id?: number;
    first_name?: string;
    last_name?: string;
    username?: string;
  }
): Promise<void> {
  const res = await fetch(`${ELI_API_BASE}/auth/telegram/dev-confirm/${token}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile ?? {}),
  });
  if (!res.ok) throw new Error(`Dev confirmation failed (${res.status})`);
}

export async function logoutAuth(): Promise<void> {
  await fetch(`${ELI_API_BASE}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export async function fetchLegalTopics(
  jurisdictionCode?: string
): Promise<LegalTopicItem[]> {
  const qs = jurisdictionCode
    ? `?jurisdiction_code=${encodeURIComponent(jurisdictionCode)}`
    : "";
  const res = await fetch(`${ELI_API_BASE}/research/topics${qs}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch topics (${res.status})`);
  return res.json();
}

export async function fetchTopicPassages(
  topicCode: string,
  jurisdictionCode?: string,
  limit = 25,
  offset = 0,
  sourceType?: "statutes" | "cassation"
): Promise<TopicPassageItem[]> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (jurisdictionCode) params.set("jurisdiction_code", jurisdictionCode);
  if (sourceType) params.set("source_type", sourceType);
  const res = await fetch(
    `${ELI_API_BASE}/research/topics/${encodeURIComponent(topicCode)}/passages?${params.toString()}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Failed to fetch topic passages (${res.status})`);
  return res.json();
}

const passageDetailCache = new Map<string, PassageDetail>();

export async function fetchPassageDetail(
  passageId: string
): Promise<PassageDetail> {
  const cached = passageDetailCache.get(passageId);
  if (cached) return cached;
  const res = await fetch(`${ELI_API_BASE}/research/passages/${passageId}`);
  if (!res.ok) throw new Error(`Failed to load passage (${res.status})`);
  const data: PassageDetail = await res.json();
  passageDetailCache.set(passageId, data);
  return data;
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

export async function fetchSessionShare(
  sessionId: string
): Promise<SharedResearchLinkItem | null> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}/share`, {
    credentials: "include",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data ?? null;
}

export async function createResearchShare(
  sessionId: string,
  singleQueryId?: string | null
): Promise<SharedResearchLinkItem> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}/share`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ single_query_id: singleQueryId ?? null }),
  });
  if (!res.ok) {
    throw new Error(`Failed to create public share link (${res.status})`);
  }
  return res.json();
}

export async function fetchMySharedLinks(): Promise<SharedResearchLinkItem[]> {
  const res = await fetch(`${ELI_API_BASE}/research/shares`, {
    credentials: "include",
  });
  if (!res.ok) return [];
  return res.json();
}

export async function revokeSharedLink(token: string): Promise<boolean> {
  const res = await fetch(`${ELI_API_BASE}/research/shares/${encodeURIComponent(token)}`, {
    method: "DELETE",
    credentials: "include",
  });
  return res.ok;
}

export async function fetchPublicSharedResearch(
  token: string
): Promise<PublicSharedResearchDetail | null> {
  const res = await fetch(
    `${ELI_API_BASE}/research/public/shares/${encodeURIComponent(token)}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to load shared research (${res.status})`);
  }
  return res.json();
}
