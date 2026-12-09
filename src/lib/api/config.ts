/** Base URL and public Telegram bot configuration for Seber AI Web. */

export const ELI_API_BASE =
  typeof window !== "undefined"
    ? "/api/v1"
    : process.env.ELI_BACKEND_ORIGIN
      ? `${process.env.ELI_BACKEND_ORIGIN.replace(/\/$/, "")}/api/v1`
      : "http://localhost:8001/api/v1";

export const TELEGRAM_BOT_USERNAME = (
  process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || ""
)
  .trim()
  .replace(/^@/, "");

export const TELEGRAM_BOT_HANDLE = TELEGRAM_BOT_USERNAME
  ? `@${TELEGRAM_BOT_USERNAME}`
  : "Seber AI Telegram Bot";

export const TELEGRAM_BOT_URL = TELEGRAM_BOT_USERNAME
  ? `https://t.me/${TELEGRAM_BOT_USERNAME}`
  : "https://t.me";
