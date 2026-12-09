"use client";

import React, { useEffect, useRef } from "react";
import type { TelegramWidgetAuthPayload } from "@/lib/eli-api";

declare global {
  interface Window {
    __seberTelegramWidgetAuth?: (user: TelegramWidgetAuthPayload) => void;
  }
}

interface TelegramLoginWidgetProps {
  botUsername: string;
  onAuth: (payload: TelegramWidgetAuthPayload) => void;
}

export function TelegramLoginWidget({
  botUsername,
  onAuth,
}: TelegramLoginWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onAuthRef = useRef(onAuth);
  onAuthRef.current = onAuth;

  useEffect(() => {
    if (typeof window === "undefined" || !botUsername || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    container.innerHTML = "";

    window.__seberTelegramWidgetAuth = (user: TelegramWidgetAuthPayload) => {
      onAuthRef.current(user);
    };

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername.replace(/^@/, ""));
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "12");
    script.setAttribute("data-request-access", "write");
    script.setAttribute("data-onauth", "__seberTelegramWidgetAuth(user)");
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
      delete window.__seberTelegramWidgetAuth;
    };
  }, [botUsername]);

  return (
    <div
      ref={containerRef}
      className="flex justify-center items-center min-h-[44px]"
    />
  );
}
