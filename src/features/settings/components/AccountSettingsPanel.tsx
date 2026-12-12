"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Send,
  ShieldCheck,
} from "lucide-react";
import { SeberLoader } from "@/components/SeberLogo";
import { useEliTheme } from "@/features/settings/hooks/useEliTheme";
import { useAuth } from "@/features/auth/context/AuthContext";

export function AccountSettingsPanel() {
  const { isLight } = useEliTheme();
  const { user, authenticated, loading, openLoginModal } = useAuth();
  const [savedToast, setSavedToast] = useState(false);
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
    }
  }, [user]);

  const initials = (user?.full_name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const cardClass = `rounded-2xl border p-6 ${
    isLight
      ? "border-[#eceef1] bg-[#f9fafb]"
      : "border-[#232528] bg-[#141618]"
  }`;

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-[14px] focus:outline-none ${
    isLight
      ? "border-[#eaecf0] bg-white text-[#111827] focus:border-[#60a5fa]"
      : "border-[#272a2e] bg-[#101214] text-white focus:border-[#38bdf8]"
  }`;

    if (loading) {
      return (
        <div className={cardClass}>
          <div className="flex items-center gap-2.5 py-6 text-sm text-[#64748b]">
            <SeberLoader size={16} className={isLight ? "text-[#1C2429]" : "text-white"} />
            <span>Loading account...</span>
          </div>
        </div>
      );
    }

    if (!authenticated || !user) {
      return (
        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Sign in to your account
          </h2>
          <p
            className={`mt-1 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Connect with Telegram to save your private legal research history
            and sync across Web and Telegram.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1e8cc2] text-white font-medium text-[13.5px] px-4 py-2.5 transition-colors cursor-pointer"
            >
              <Send className="size-4" />
              <span>Continue with Telegram</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Profile
          </h2>
          <p
            className={`mt-0.5 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Your authenticated Seber AI account details
          </p>

          <div className="mt-5 flex items-center gap-4">
            <div className="size-14 rounded-full overflow-hidden font-semibold text-[18px] flex items-center justify-center shrink-0 bg-[#0d9488] text-white">
              {user?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="size-full object-cover"
                />
              ) : (
                initials || "U"
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p
                  className={`text-[15px] font-semibold truncate ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  {user.full_name}
                </p>
              </div>
              <p
                className={`text-[13px] mt-0.5 ${
                  isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                }`}
              >
                {user.telegram_username
                  ? `@${user.telegram_username}`
                  : user.email || "Telegram Account"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                className={`block text-[13.5px] font-medium mb-1.5 ${
                  isLight ? "text-[#374151]" : "text-[#d1d5db]"
                }`}
              >
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>

            {user.telegram_username && (
              <div>
                <label
                  className={`block text-[13.5px] font-medium mb-1.5 ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                >
                  Telegram handle
                </label>
                <input
                  type="text"
                  value={`@${user.telegram_username}`}
                  disabled
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-[14px] opacity-75 cursor-not-allowed ${
                    isLight
                      ? "border-[#eaecf0] bg-[#f3f4f6] text-[#6b7280]"
                      : "border-[#272a2e] bg-[#101214] text-[#8b949e]"
                  }`}
                />
              </div>
            )}

            {user.phone_number && (
              <div>
                <label
                  className={`block text-[13.5px] font-medium mb-1.5 ${
                    isLight ? "text-[#374151]" : "text-[#d1d5db]"
                  }`}
                >
                  Phone number
                </label>
                <input
                  type="text"
                  value={user.phone_number}
                  disabled
                  readOnly
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-[14px] opacity-75 cursor-not-allowed ${
                    isLight
                      ? "border-[#eaecf0] bg-[#f3f4f6] text-[#6b7280]"
                      : "border-[#272a2e] bg-[#101214] text-[#8b949e]"
                  }`}
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-xl text-white font-medium text-[13.5px] px-4 py-2 transition-colors cursor-pointer ${
                isLight
                  ? "bg-[#0066cc] hover:bg-[#0052a3]"
                  : "bg-[#0ea5e9] hover:bg-[#0284c7]"
              }`}
            >
              {savedToast && <Check className="size-4" />}
              <span>{savedToast ? "Account saved" : "Save changes"}</span>
            </button>
          </div>
        </div>

        <div className={cardClass}>
          <h2
            className={`text-[16px] font-semibold ${
              isLight ? "text-[#111827]" : "text-white"
            }`}
          >
            Authentication
          </h2>
          <p
            className={`mt-0.5 text-[13.5px] ${
              isLight ? "text-[#6b7280]" : "text-[#8b949e]"
            }`}
          >
            Connected login providers and active security status
          </p>

          <div
            className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 ${
              isLight
                ? "border-[#eaecf0] bg-white"
                : "border-[#272a2e] bg-[#101214]"
            }`}
          >
            <div className="flex items-center gap-3">
              <Send className="size-5 text-[#229ED9]" />
              <div>
                <p
                  className={`text-[14px] font-medium ${
                    isLight ? "text-[#111827]" : "text-white"
                  }`}
                >
                  Telegram Account
                </p>
                <p
                  className={`text-[12.5px] ${
                    isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                  }`}
                >
                  {user.telegram_username
                    ? `@${user.telegram_username}`
                    : user.full_name}
                </p>
              </div>
            </div>
            <span
              className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${
                isLight
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : "bg-[#14291d] text-[#4ade80]"
              }`}
            >
              Connected
            </span>
          </div>

          {user.kyc_status === "FAYDA_VERIFIED" && (
            <div
              className={`mt-3 flex items-center justify-between rounded-xl border px-4 py-3 ${
                isLight
                  ? "border-[#eaecf0] bg-white"
                  : "border-[#272a2e] bg-[#101214]"
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-5 text-[#0d9488]" />
                <div>
                  <p
                    className={`text-[14px] font-medium ${
                      isLight ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    Fayda National ID (eKYC)
                  </p>
                  <p
                    className={`text-[12.5px] ${
                      isLight ? "text-[#6b7280]" : "text-[#8b949e]"
                    }`}
                  >
                    Verified Ethiopian national identity
                  </p>
                </div>
              </div>
              <span
                className={`text-[12px] font-medium px-2.5 py-1 rounded-full ${
                  isLight
                    ? "bg-[#dcfce7] text-[#15803d]"
                    : "bg-[#14291d] text-[#4ade80]"
                }`}
              >
                Verified
              </span>
            </div>
          )}
        </div>
      </>
    );
}
