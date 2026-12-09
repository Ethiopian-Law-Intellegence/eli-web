/** Snapshot-based public research sharing API client. */

import { ELI_API_BASE } from "./config";
import type {
  PublicSharedResearchDetail,
  SharedResearchLinkItem,
} from "./types";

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
    throw new Error("Could not create a share link. Please try again.");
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
    throw new Error("Could not load this shared research link.");
  }
  return res.json();
}
