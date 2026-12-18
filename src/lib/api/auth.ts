/** Federated Telegram Auth, Widget HMAC verification, phone capture, and user preferences. */

import { ELI_API_BASE } from "./config";
import type {
  AuthMeResponse,
  PreferredLanguageCode,
  TelegramChallengeStatusResponse,
  TelegramInitResponse,
  TelegramWidgetAuthPayload,
} from "./types";


export async function fetchAuthMe(): Promise<AuthMeResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/me`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Could not verify your session. Please try again.");
  return res.json();
}

export async function updateUserPreferences(
  prefs:
    | PreferredLanguageCode
    | {
        preferred_language?: PreferredLanguageCode;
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
  if (!res.ok) throw new Error("Could not save your preferences. Please try again.");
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
  if (!res.ok) throw new Error("Could not start Telegram sign-in. Please try again.");
  return res.json();
}

export async function pollTelegramLoginStatus(
  token: string
): Promise<TelegramChallengeStatusResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/telegram/status/${token}`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Could not check sign-in status. Please try again.");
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


export async function verifyTelegramWidgetLogin(
  payload: TelegramWidgetAuthPayload
): Promise<AuthMeResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/telegram/widget`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || "Telegram sign-in failed. Please try again.");
  }
  return res.json();
}

export async function saveUserPhoneNumber(
  phoneNumber: string
): Promise<AuthMeResponse> {
  const res = await fetch(`${ELI_API_BASE}/auth/phone`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone_number: phoneNumber }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || "Could not save your phone number. Please try again.");
  }
  return res.json();
}

export async function logoutAuth(): Promise<void> {
  await fetch(`${ELI_API_BASE}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

