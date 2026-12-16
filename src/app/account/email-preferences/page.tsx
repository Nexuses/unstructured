import type { Metadata } from "next";
import { EmailPreferencesClient } from "@/components/account/EmailPreferencesClient";

export const metadata: Metadata = { title: "Email preferences" };

export default function EmailPreferencesPage() {
  return <EmailPreferencesClient />;
}
