"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

export function EmailVerifyBanner({ required = true }: { required?: boolean }) {
  const { user } = useAuth();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (!required || !user || user.emailVerified) return null;

  async function resend() {
    if (!user || busy) return;
    setBusy(true);
    setNote("");
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });
      const data = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;
      setNote(data?.message || data?.error || "We couldn’t send the link just now.");
    } catch {
      setNote("We couldn’t send the link just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#f4f0e6] text-[var(--ink)] text-sm border-b border-[var(--line)]">
      <div className="wrap py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="m-0">
          Confirm <span className="font-semibold">{user.email}</span> to finish
          setting up your account.
        </p>
        <button
          type="button"
          className="font-semibold underline underline-offset-2 disabled:opacity-60"
          onClick={resend}
          disabled={busy}
        >
          {busy ? "Sending…" : "Resend link"}
        </button>
        {note && <span className="font-semibold text-[var(--acc)]">{note}</span>}
      </div>
    </div>
  );
}
