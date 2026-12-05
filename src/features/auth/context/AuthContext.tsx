"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { SeberLoader } from "@/components/SeberLogo";
import {
  fetchAuthMe,
  initTelegramLogin,
  logoutAuth,
  pollTelegramLoginStatus,
  updateUserPreferences,
  type AuthenticatedUser,
  type TelegramInitResponse,
} from "@/lib/eli-api";
import {
  getStoredResponseLanguage,
  syncResponseLanguageFromServer,
} from "@/features/settings/hooks/useResponseLanguage";
import {
  getStoredJurisdiction,
  syncJurisdictionFromServer,
} from "@/features/settings/hooks/useDefaultJurisdiction";

const GUEST_TURNS_KEY = "eli-guest-turns-v1";
const GUEST_SESSIONS_KEY = "eli-guest-sessions-v1";

function readGuestTurns(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(window.localStorage.getItem(GUEST_TURNS_KEY) || "0");
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function readGuestSessions(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(GUEST_SESSIONS_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

interface AuthContextValue {
  user: AuthenticatedUser | null;
  authenticated: boolean;
  loading: boolean;
  guestFreeTurns: number;
  guestTurnsUsed: number;
  faydaKycEnabled: boolean;
  openLoginModal: (reason?: string) => void;
  closeLoginModal: () => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  recordGuestTurn: (sessionId?: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      authenticated: false,
      loading: false,
      guestFreeTurns: 3,
      guestTurnsUsed: 0,
      faydaKycEnabled: false,
      openLoginModal: () => {},
      closeLoginModal: () => {},
      logout: async () => {},
      refreshAuth: async () => {},
      recordGuestTurn: () => {},
    };
  }
  return ctx;
}

export function AuthProvider({
  children,
  resolvedTheme = "light",
}: {
  children: React.ReactNode;
  resolvedTheme?: "dark" | "light";
}) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestFreeTurns, setGuestFreeTurns] = useState(3);
  const [guestTurnsUsed, setGuestTurnsUsed] = useState(0);
  const [faydaKycEnabled, setFaydaKycEnabled] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<TelegramInitResponse | null>(null);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const router = useRouter();
  const isLight = resolvedTheme === "light";

  const refreshAuth = useCallback(async () => {
    try {
      const me = await fetchAuthMe();
      setUser(me.user);
      setGuestFreeTurns(me.guest_free_turns);
      setFaydaKycEnabled(me.fayda_kyc_enabled);
      if (me.authenticated && typeof window !== "undefined") {
        window.localStorage.removeItem(GUEST_TURNS_KEY);
        window.localStorage.removeItem(GUEST_SESSIONS_KEY);
        setGuestTurnsUsed(0);
        const serverLang = me.user?.preferred_language || "auto";
        const localLang = getStoredResponseLanguage();
        if (serverLang === "auto" && localLang !== "auto") {
          void updateUserPreferences({ preferred_language: localLang }).catch(() => {});
        } else if (serverLang) {
          syncResponseLanguageFromServer(serverLang);
        }

        const serverJur = me.user?.default_jurisdiction || "FDRE";
        const localJur = getStoredJurisdiction();
        if (serverJur === "FDRE" && localJur !== "FDRE") {
          void updateUserPreferences({ default_jurisdiction: localJur }).catch(() => {});
        } else if (serverJur) {
          syncJurisdictionFromServer(serverJur);
        }
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setGuestTurnsUsed(readGuestTurns());
    refreshAuth();
  }, [refreshAuth]);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const closeLoginModal = useCallback(() => {
    stopPolling();
    setModalOpen(false);
    setChallenge(null);
    setChallengeError(null);
    setModalReason(null);
  }, [stopPolling]);

  const startChallenge = useCallback(async () => {
    stopPolling();
    setInitializing(true);
    setChallengeError(null);
    try {
      const guestIds = readGuestSessions();
      const init = await initTelegramLogin(guestIds);
      setChallenge(init);
      setInitializing(false);

      pollTimerRef.current = setInterval(async () => {
        try {
          const st = await pollTelegramLoginStatus(init.token);
          if (st.authenticated && st.user) {
            stopPolling();
            setUser(st.user);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem(GUEST_TURNS_KEY);
              window.localStorage.removeItem(GUEST_SESSIONS_KEY);
            }
            setGuestTurnsUsed(0);
            setModalOpen(false);
            setChallenge(null);
            window.dispatchEvent(new Event("eli-history-updated"));
          } else if (st.status === "EXPIRED") {
            stopPolling();
            setChallengeError("Login link expired. Click Refresh to generate a new one.");
          }
        } catch {
          // keep polling briefly on transient hiccups
        }
      }, 2000);
    } catch (err) {
      setChallengeError(
        err instanceof Error ? err.message : "Could not initialize Telegram login."
      );
      setInitializing(false);
    }
  }, [stopPolling]);

  const openLoginModal = useCallback(
    (reason?: string) => {
      setModalReason(reason ?? null);
      setModalOpen(true);
      startChallenge();
    },
    [startChallenge]
  );

  useEffect(() => () => stopPolling(), [stopPolling]);

  const logout = useCallback(async () => {
    await logoutAuth();
    setUser(null);
    window.dispatchEvent(new Event("eli-history-updated"));
    router.push("/research");
  }, [router]);

  const recordGuestTurn = useCallback(
    (sessionId?: string | null) => {
      if (user) return;
      if (typeof window === "undefined") return;
      const nextCount = readGuestTurns() + 1;
      window.localStorage.setItem(GUEST_TURNS_KEY, String(nextCount));
      setGuestTurnsUsed(nextCount);
      if (sessionId) {
        const current = readGuestSessions();
        if (!current.includes(sessionId)) {
          window.localStorage.setItem(
            GUEST_SESSIONS_KEY,
            JSON.stringify([...current, sessionId])
          );
        }
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authenticated: user !== null,
        loading,
        guestFreeTurns,
        guestTurnsUsed,
        faydaKycEnabled,
        openLoginModal,
        closeLoginModal,
        logout,
        refreshAuth,
        recordGuestTurn,
      }}
    >
      {children}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={closeLoginModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[420px] rounded-2xl border p-6 shadow-2xl ${
              isLight
                ? "bg-white border-[#e2e8f0] text-[#111827]"
                : "bg-[#16181a] border-[#272a2e] text-[#e6edf3]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-[#0d9488]/15 text-[#0d9488] flex items-center justify-center">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h2 className="text-[16.5px] font-semibold leading-tight">
                    Continue to Seber AI
                  </h2>
                  <p
                    className={`text-[12.5px] mt-0.5 ${
                      isLight ? "text-[#64748b]" : "text-[#8b949e]"
                    }`}
                  >
                    Private legal research synced across Web & Telegram
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeLoginModal}
                aria-label="Close sign in dialog"
                className={`p-1.5 rounded-lg cursor-pointer ${
                  isLight
                    ? "text-[#64748b] hover:bg-[#f1f5f9]"
                    : "text-[#8b949e] hover:bg-[#23262b]"
                }`}
              >
                <X className="size-4" />
              </button>
            </div>

            {modalReason && (
              <div
                className={`mt-4 rounded-xl border px-3.5 py-2.5 text-[12.5px] ${
                  isLight
                    ? "bg-teal-50/70 border-teal-200 text-teal-900"
                    : "bg-teal-950/40 border-teal-900 text-teal-200"
                }`}
              >
                {modalReason}
              </div>
            )}

            <div className="mt-5 space-y-3">
              {initializing ? (
                <div className="flex items-center justify-center gap-2 py-4 text-sm text-[#64748b]">
                  <SeberLoader size={16} className="text-[#1C2429] dark:text-white" />
                  <span>Preparing sign-in...</span>
                </div>
              ) : challenge ? (
                <a
                  href={challenge.deep_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1e8cc2] text-white font-medium text-[14px] py-2.5 px-4 transition-colors"
                >
                  <Send className="size-4" />
                  <span>Continue with Telegram</span>
                  <ExternalLink className="size-3.5 opacity-80" />
                </a>
              ) : null}

              {challengeError && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-center justify-between gap-2">
                  <span>{challengeError}</span>
                  <button
                    type="button"
                    onClick={startChallenge}
                    className="underline font-semibold cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}
