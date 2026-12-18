/** Research streaming, session history, corpus catalog, passages, topics, feedback & undo. */

import { ELI_API_BASE } from "./config";
import type {
  CorpusDocumentItem,
  FeedbackReason,
  LegalTopicItem,
  PassageDetail,
  PendingNewSession,
  PendingResearchDraft,
  PreferredLanguageCode,
  ResearchHistoryItem,
  ResearchMode,
  ResearchSessionDetail,
  ResearchSessionSummary,
  SavedResearchDetail,
  StreamHandlers,
  TopicPassageItem,
} from "./types";

export const MAX_QUERY_LENGTH = 8000;

function formatUserFacingApiError(status: number, rawBody: string): string {
  if (rawBody) {
    try {
      const parsed = JSON.parse(rawBody) as { detail?: unknown };
      if (
        typeof parsed?.detail === "string" &&
        parsed.detail.trim().length > 0 &&
        parsed.detail.length <= 240
      ) {
        return parsed.detail.trim();
      }
    } catch {
      // Never expose raw non-JSON server text to users
    }
  }

  if (status === 401 || status === 403) {
    return "Your session has expired. Please sign in again.";
  }
  if (status === 413 || status === 422) {
    return `Your question exceeds the ${MAX_QUERY_LENGTH.toLocaleString()}-character limit. Please shorten it and try again.`;
  }
  if (status === 429) {
    return "You are sending requests too quickly. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "Seber AI is experiencing high demand right now. Please try again in a few seconds.";
  }
  return "Something went wrong while processing your request. Please try again.";
}

const pendingSessions = new Map<string, PendingNewSession>();
let pendingDraft: PendingResearchDraft | null = null;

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
    responseLanguage?: PreferredLanguageCode;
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
    throw new Error(formatUserFacingApiError(response.status, text));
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
        else if (eventName === "delta") handlers.onDelta?.(parsed);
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
  if (!res.ok) throw new Error("Could not load your research history.");
  return res.json();
}

export async function fetchResearchSession(
  sessionId: string
): Promise<ResearchSessionDetail> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error("This research conversation could not be found.");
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
  if (!res.ok) throw new Error("Could not update this conversation. Please try again.");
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
  if (!res.ok) throw new Error("Could not summarize this conversation. Please try again.");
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
  if (!res.ok) throw new Error("Could not rename this conversation. Please try again.");
  return res.json();
}

export async function deleteResearchSession(
  sessionId: string
): Promise<{ session_id: string; success: boolean }> {
  const res = await fetch(`${ELI_API_BASE}/research/sessions/${sessionId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Could not delete this conversation. Please try again.");
  return res.json();
}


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
  if (!res.ok) throw new Error("Could not load your research history.");
  return res.json();
}

export async function fetchSavedResearchQuery(
  queryId: string
): Promise<SavedResearchDetail> {
  const res = await fetch(`${ELI_API_BASE}/research/queries/${queryId}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("This research item could not be found.");
  return res.json();
}

export async function fetchCorpusDocuments(): Promise<CorpusDocumentItem[]> {
  const res = await fetch(`${ELI_API_BASE}/research/documents`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Could not load legal documents. Please try again.");
  return res.json();
}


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
  if (!res.ok) throw new Error("Could not save your feedback. Please try again.");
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
  if (!res.ok) throw new Error("Could not undo the last message. Please try again.");
  return res.json();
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
  if (!res.ok) throw new Error("Could not load practice areas. Please try again.");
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
  if (!res.ok) throw new Error("Could not load legal provisions. Please try again.");
  return res.json();
}

const passageDetailCache = new Map<string, PassageDetail>();

export async function fetchPassageDetail(
  passageId: string
): Promise<PassageDetail> {
  const cached = passageDetailCache.get(passageId);
  if (cached) return cached;
  const res = await fetch(`${ELI_API_BASE}/research/passages/${passageId}`);
  if (!res.ok) throw new Error("Could not load this legal provision. Please try again.");
  const data: PassageDetail = await res.json();
  passageDetailCache.set(passageId, data);
  return data;
}

