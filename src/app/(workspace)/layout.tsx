import React from "react";
import { cookies } from "next/headers";
import { WorkspaceShell } from "@/features/layout/components/WorkspaceShell";
import {
  EliThemeProvider,
  THEME_STORAGE_KEY,
  ThemeMode,
} from "@/features/settings/hooks/useEliTheme";

export default async function WorkspaceGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(THEME_STORAGE_KEY)?.value;
  const initialTheme: ThemeMode =
    rawCookie === "dark" || rawCookie === "light" || rawCookie === "system"
      ? rawCookie
      : "dark";

  return (
    <EliThemeProvider initialTheme={initialTheme}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </EliThemeProvider>
  );
}
