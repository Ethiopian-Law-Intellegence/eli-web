import React from "react";
import type { Metadata } from "next";
import { PublicPageShell } from "@/components/PublicPageShell";
import { TELEGRAM_BOT_USERNAME, TELEGRAM_BOT_URL } from "@/lib/api/config";

export const metadata: Metadata = {
  title: "Contact | Seber AI",
  description:
    "Contact Seber AI for law firm partnerships, missing Ethiopian laws or corrections, and privacy or account inquiries.",
};

export default function ContactPage() {
  return (
    <PublicPageShell activePath="/contact">
      <div className="max-w-[700px] space-y-10">
        <section>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-[#111827] leading-tight">
            Contact
          </h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-[#4b5563]">
            Reach out to our team for institutional partnerships, missing
            Ethiopian proclamations or directives, citation corrections, or
            account support.
          </p>
        </section>

        <section className="divide-y divide-[#e5e7eb] border-t border-b border-[#e5e7eb]">
          <div className="py-5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                General &amp; Partnerships
              </h2>
              <p className="mt-0.5 text-[13px] text-[#6b7280]">
                Law firms, banks, and institutions
              </p>
            </div>
            <div className="flex items-center">
              <a
                href="mailto:contact@seberai.com"
                className="text-[15px] text-[#111827] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#111827]"
              >
                contact@seberai.com
              </a>
            </div>
          </div>

          <div className="py-5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                Legal Library &amp; Corrections
              </h2>
              <p className="mt-0.5 text-[13px] text-[#6b7280]">
                Missing laws, amendments, or status updates
              </p>
            </div>
            <div className="flex items-center">
              <a
                href="mailto:legal@seberai.com"
                className="text-[15px] text-[#111827] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#111827]"
              >
                legal@seberai.com
              </a>
            </div>
          </div>

          <div className="py-5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                Privacy &amp; Account Requests
              </h2>
              <p className="mt-0.5 text-[13px] text-[#6b7280]">
                Data access or account deletion
              </p>
            </div>
            <div className="flex items-center">
              <a
                href="mailto:legal@seberai.com"
                className="text-[15px] text-[#111827] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#111827]"
              >
                legal@seberai.com
              </a>
            </div>
          </div>

          <div className="py-5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                Telegram
              </h2>
              <p className="mt-0.5 text-[13px] text-[#6b7280]">
                Official Seber AI bot
              </p>
            </div>
            <div className="flex items-center">
              <a
                href={TELEGRAM_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] text-[#111827] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#111827]"
              >
                {TELEGRAM_BOT_USERNAME ? `t.me/${TELEGRAM_BOT_USERNAME}` : "Open Telegram Bot"}
              </a>
            </div>
          </div>

          <div className="py-5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                Location
              </h2>
            </div>
            <div className="text-[15px] text-[#374151]">
              Addis Ababa, Federal Democratic Republic of Ethiopia
            </div>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
