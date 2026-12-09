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
import { SignInModal } from "@/features/auth/components/SignInModal";
import {
  fetchAuthMe,
  initTelegramLogin,
  logoutAuth,
  pollTelegramLoginStatus,
  saveUserPhoneNumber,
  updateUserPreferences,
  verifyTelegramWidgetLogin,
  type AuthenticatedUser,
  type TelegramInitResponse,
  type TelegramWidgetAuthPayload,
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
  const [loginTab, setLoginTab] = useState<"qr" | "app" | "widget">("qr");
  const [needsPhoneStep, setNeedsPhoneStep] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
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
    if (needsPhoneStep) return; // Phone number is required to complete sign-in
    stopPolling();
    setModalOpen(false);
    setChallenge(null);
    setChallengeError(null);
    setModalReason(null);
  }, [needsPhoneStep, stopPolling]);

  const handleWidgetAuth = useCallback(
    async (payload: TelegramWidgetAuthPayload) => {
      stopPolling();
      setChallengeError(null);
      try {
        const guestIds = readGuestSessions();
        const res = await verifyTelegramWidgetLogin({
          ...payload,
          guest_session_ids: guestIds,
        });
        if (res.authenticated && res.user) {
          setUser(res.user);
          if (typeof window !== "undefined") {
            window.localStorage.removeItem(GUEST_TURNS_KEY);
            window.localStorage.removeItem(GUEST_SESSIONS_KEY);
          }
          setGuestTurnsUsed(0);
          window.dispatchEvent(new Event("eli-history-updated"));
          if (!res.user.phone_number) {
            setNeedsPhoneStep(true);
            setPhoneInput("");
            setPhoneError(null);
          } else {
            setModalOpen(false);
            setChallenge(null);
          }
        }
      } catch (err) {
        setChallengeError(
          err instanceof Error ? err.message : "Telegram widget sign-in failed."
        );
      }
    },
    [stopPolling]
  );

  const handleSubmitRequiredPhone = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = phoneInput.trim();
      if (!trimmed) {
        setPhoneError("Phone number is required.");
        return;
      }
      setSavingPhone(true);
      setPhoneError(null);
      try {
        const res = await saveUserPhoneNumber(trimmed);
        if (res.user) {
          setUser(res.user);
        }
        setNeedsPhoneStep(false);
        setModalOpen(false);
        setChallenge(null);
      } catch (err) {
        setPhoneError(
          err instanceof Error
            ? err.message
            : "Please enter a valid phone number (e.g. +251 9XX XXX XXX)."
        );
      } finally {
        setSavingPhone(false);
      }
    },
    [phoneInput]
  );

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
      if (typeof window !== "undefined") {
        setLoginTab(window.innerWidth < 640 ? "app" : "qr");
      }
      setModalReason(reason ?? null);
      setModalOpen(true);
      startChallenge();
    },
    [startChallenge]
  );

  // Never show QR tab on mobile viewports (< 640px), even when resizing browser/DevTools
  useEffect(() => {
    if (!modalOpen || typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const syncTab = () => {
      if (mq.matches) {
        setLoginTab((prev) => (prev === "qr" ? "app" : prev));
      }
    };
    syncTab();
    mq.addEventListener("change", syncTab);
    return () => mq.removeEventListener("change", syncTab);
  }, [modalOpen]);

  // Immediately re-check Telegram login status when user switches back from the Telegram app
  useEffect(() => {
    if (!modalOpen || !challenge || needsPhoneStep) return;
    const checkNow = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const st = await pollTelegramLoginStatus(challenge.token);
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
        }
      } catch {
        // ignore transient error
      }
    };
    window.addEventListener("focus", checkNow);
    document.addEventListener("visibilitychange", checkNow);
    return () => {
      window.removeEventListener("focus", checkNow);
      document.removeEventListener("visibilitychange", checkNow);
    };
  }, [modalOpen, challenge, needsPhoneStep, stopPolling]);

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
        <SignInModal
          isLight={isLight}
          needsPhoneStep={needsPhoneStep}
          modalReason={modalReason}
          initializing={initializing}
          challenge={challenge}
          challengeError={challengeError}
          loginTab={loginTab}
          setLoginTab={setLoginTab}
          phoneInput={phoneInput}
          setPhoneInput={setPhoneInput}
          savingPhone={savingPhone}
          phoneError={phoneError}
          closeLoginModal={closeLoginModal}
          startChallenge={startChallenge}
          handleWidgetAuth={handleWidgetAuth}
          handleSubmitRequiredPhone={handleSubmitRequiredPhone}
        />
      )}
    </AuthContext.Provider>
  );
}
