"use client";

import React from "react";
import { X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { SeberLoader, SeberLogo } from "@/components/SeberLogo";
import { TelegramLoginWidget } from "@/features/auth/components/TelegramLoginWidget";
import type {
  TelegramInitResponse,
  TelegramWidgetAuthPayload,
} from "@/lib/eli-api";

export interface SignInModalProps {
  isLight: boolean;
  needsPhoneStep: boolean;
  modalReason: string | null;
  initializing: boolean;
  challenge: TelegramInitResponse | null;
  challengeError: string | null;
  loginTab: "qr" | "app" | "widget";
  setLoginTab: (tab: "qr" | "app" | "widget") => void;
  phoneInput: string;
  setPhoneInput: (val: string) => void;
  savingPhone: boolean;
  phoneError: string | null;
  closeLoginModal: () => void;
  startChallenge: () => void;
  handleWidgetAuth: (payload: TelegramWidgetAuthPayload) => void;
  handleSubmitRequiredPhone: (e: React.FormEvent) => void;
}

export function SignInModal({
  isLight,
  needsPhoneStep,
  modalReason,
  initializing,
  challenge,
  challengeError,
  loginTab,
  setLoginTab,
  phoneInput,
  setPhoneInput,
  savingPhone,
  phoneError,
  closeLoginModal,
  startChallenge,
  handleWidgetAuth,
  handleSubmitRequiredPhone,
}: SignInModalProps) {
  return (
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
              <div>
                <SeberLogo
                  size={24}
                  showWordmark
                  theme={isLight ? "light" : "dark"}
                />
                <h2 className="mt-3 text-[18px] font-semibold tracking-tight leading-snug">
                  {needsPhoneStep ? "Confirm your phone number" : "Sign in to Seber AI"}
                </h2>
                <p
                  className={`text-[13px] mt-1 leading-relaxed ${
                    isLight ? "text-[#64748b]" : "text-[#9ca3af]"
                  }`}
                >
                  {needsPhoneStep
                    ? "Enter your phone number to finish setting up your account."
                    : "Save your legal research and access it on any device."}
                </p>
              </div>
              {!needsPhoneStep && (
                <button
                  type="button"
                  onClick={closeLoginModal}
                  aria-label="Close sign in dialog"
                  className={`p-1.5 -mr-1 rounded-lg cursor-pointer ${
                    isLight
                      ? "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#111827]"
                      : "text-[#8b949e] hover:bg-[#23262b] hover:text-white"
                  }`}
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {modalReason && !needsPhoneStep && (
              <div
                className={`mt-4 rounded-xl border px-3.5 py-2.5 text-[12.5px] ${
                  isLight
                    ? "bg-[#f8fafc] border-[#e2e8f0] text-[#334155]"
                    : "bg-[#1c1f24] border-[#272a2e] text-[#cbd5e1]"
                }`}
              >
                {modalReason}
              </div>
            )}

            <div className="mt-5 space-y-4">
              {needsPhoneStep ? (
                <form onSubmit={handleSubmitRequiredPhone} className="space-y-4">
                  <div>
                    <label
                      htmlFor="seber-required-phone"
                      className={`block text-[12.5px] font-medium mb-1.5 ${
                        isLight ? "text-[#374151]" : "text-[#d1d5db]"
                      }`}
                    >
                      Phone number
                    </label>
                    <input
                      id="seber-required-phone"
                      type="tel"
                      required
                      autoFocus
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+251 9XX XXX XXX"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-[15px] outline-none transition-colors ${
                        isLight
                          ? "bg-white border-[#d1d5db] text-[#111827] focus:border-[#111827]"
                          : "bg-[#101214] border-[#2d3138] text-white focus:border-[#9ca3af]"
                      }`}
                    />
                  </div>
                  {phoneError && (
                    <p className="text-[12.5px] text-red-500">{phoneError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={savingPhone}
                    className={`w-full inline-flex items-center justify-center rounded-xl font-medium text-[14px] py-2.5 px-4 transition-colors cursor-pointer disabled:opacity-60 ${
                      isLight
                        ? "bg-[#111827] hover:bg-[#1f2937] text-white"
                        : "bg-white hover:bg-[#e5e7eb] text-[#111827]"
                    }`}
                  >
                    {savingPhone ? "Saving..." : "Finish sign in"}
                  </button>
                </form>
              ) : initializing ? (
                <div className="flex items-center justify-center gap-2 py-8 text-[13.5px] text-[#64748b]">
                  <SeberLoader size={16} className="text-[#1C2429] dark:text-white" />
                  <span>Loading sign-in options...</span>
                </div>
              ) : challenge ? (
                <>
                  {/* Clean Tab Switcher: Mobile (Telegram App | Phone Number) · Desktop (Scan QR | Telegram App | Phone Number) */}
                  <div
                    role="tablist"
                    aria-label="Sign-in method"
                    className={`grid grid-cols-2 sm:grid-cols-3 gap-1 rounded-xl p-1 ${
                      isLight ? "bg-[#f3f4f6]" : "bg-[#101214]"
                    }`}
                  >
                    {(
                      [
                        { id: "qr", label: "Scan QR" },
                        { id: "app", label: "Telegram App" },
                        { id: "widget", label: "Phone Number" },
                      ] as const
                    ).map((tab) => {
                      const active = loginTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setLoginTab(tab.id)}
                          className={`${
                            tab.id === "qr" ? "hidden sm:block " : ""
                          }rounded-lg py-2 px-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                            active
                              ? isLight
                                ? "bg-white text-[#111827] shadow-xs"
                                : "bg-[#23262b] text-white shadow-xs"
                              : isLight
                              ? "text-[#6b7280] hover:text-[#111827]"
                              : "text-[#8b949e] hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab 1: Scan QR with Phone Camera (Desktop only) */}
                  {loginTab === "qr" && (
                    <div className="hidden sm:flex flex-col items-center pt-1">
                      <div className="p-3 rounded-2xl bg-white border border-[#e5e7eb]">
                        <QRCodeSVG
                          value={challenge.deep_link}
                          size={168}
                          level="M"
                          bgColor="#ffffff"
                          fgColor="#111827"
                        />
                      </div>
                      <ol
                        className={`mt-4 w-full space-y-1.5 text-[12.5px] leading-relaxed ${
                          isLight ? "text-[#4b5563]" : "text-[#9ca3af]"
                        }`}
                      >
                        <li>1. Point your phone camera at this code</li>
                        <li>2. Tap <strong className={isLight ? "text-[#111827]" : "text-white"}>Start</strong> in Telegram</li>
                        <li>3. Tap <strong className={isLight ? "text-[#111827]" : "text-white"}>Share Phone Number</strong> to finish</li>
                      </ol>
                    </div>
                  )}

                  {/* Tab 2: Open Telegram App Directly */}
                  {loginTab === "app" && (
                    <div className="space-y-3 py-2 text-center">
                      <a
                        href={challenge.deep_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center rounded-xl bg-[#229ED9] hover:bg-[#1e8cc2] text-white font-medium text-[14.5px] py-3 px-4 transition-colors"
                      >
                        Open Telegram
                      </a>
                      <p
                        className={`text-[12.5px] leading-relaxed ${
                          isLight ? "text-[#6b7280]" : "text-[#9ca3af]"
                        }`}
                      >
                        Best if Telegram is already installed on this device. Tap{" "}
                        <strong className={isLight ? "text-[#111827]" : "text-white"}>Start</strong>{" "}
                        and share your phone number in Telegram, then return here.
                      </p>
                    </div>
                  )}

                  {/* Tab 3: Sign In With Telegram Phone Number */}
                  {loginTab === "widget" && (
                    <div className="space-y-3 py-3 text-center">
                      <TelegramLoginWidget
                        botUsername={challenge.bot_username}
                        onAuth={handleWidgetAuth}
                      />
                      <p
                        className={`text-[12.5px] leading-relaxed ${
                          isLight ? "text-[#6b7280]" : "text-[#9ca3af]"
                        }`}
                      >
                        Enter your phone number and tap{" "}
                        <strong className={isLight ? "text-[#111827]" : "text-white"}>Confirm</strong>{" "}
                        in the message Telegram sends to your phone.
                      </p>
                    </div>
                  )}

                  <p
                    className={`pt-2.5 border-t text-center text-[11.5px] leading-relaxed ${
                      isLight
                        ? "border-[#f1f5f9] text-[#94a3b8]"
                        : "border-[#23262b] text-[#6b7280]"
                    }`}
                  >
                    By signing in, you agree to our{" "}
                    <a
                      href="/terms"
                      className={`underline underline-offset-2 ${
                        isLight ? "hover:text-[#111827]" : "hover:text-white"
                      }`}
                    >
                      Terms
                    </a>{" "}
                    and{" "}
                    <a
                      href="/privacy"
                      className={`underline underline-offset-2 ${
                        isLight ? "hover:text-[#111827]" : "hover:text-white"
                      }`}
                    >
                      Privacy Policy
                    </a>
                    .
                  </p>
                </>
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
  );
}
