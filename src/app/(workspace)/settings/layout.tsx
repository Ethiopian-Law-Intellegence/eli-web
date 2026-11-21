import React from "react";
import { SettingsSubLayout } from "@/features/settings/components/SettingsView";

export default function SettingsGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SettingsSubLayout>{children}</SettingsSubLayout>;
}
