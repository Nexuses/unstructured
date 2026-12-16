import type { Metadata } from "next";
import { AccountSettingsClient } from "@/components/account/AccountSettingsClient";

export const metadata: Metadata = { title: "Account settings" };

export default function AccountSettingsPage() {
  return <AccountSettingsClient />;
}
