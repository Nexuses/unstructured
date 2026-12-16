import type { Metadata } from "next";
import { AdminChrome } from "@/components/admin/AdminChrome";
import { getSession } from "@/lib/admin-auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let session: { email: string } | null = null;
  try {
    session = await getSession();
  } catch {
    session = null;
  }
  if (!session) {
    return <div className="min-h-screen bg-[#f3f4f1] text-[var(--ink)]">{children}</div>;
  }
  return <AdminChrome email={session.email}>{children}</AdminChrome>;
}
