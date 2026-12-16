"use client";

import { useState } from "react";

type Props = {
  dark?: boolean;
  lightOnBlue?: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSignup({ dark, lightOnBlue }: Props) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const onDark = dark || lightOnBlue;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next = email.trim().toLowerCase();
    if (!EMAIL_RE.test(next)) {
      setMsg("Please enter a valid email.");
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: next, source: "website" }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        already?: boolean;
        message?: string;
        error?: string;
      } | null;
      const error = data?.error || "";
      if (!response.ok || data?.ok === false) {
        setMsg(
          response.status === 400 || /valid email/i.test(error)
            ? "Please enter a valid email."
            : error || "We couldn’t add that email just now.",
        );
        return;
      }
      if (data?.already || /already/i.test(data?.message || "")) {
        setMsg("You’re already subscribed.");
      } else {
        setMsg(data?.message || "Thanks — you’re on the list.");
      }
      setEmail("");
    } catch {
      setMsg("We couldn’t add that email just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="flex flex-col sm:flex-row flex-wrap gap-2 w-full" onSubmit={onSubmit}>
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email"
        aria-label="Email for newsletter"
        autoComplete="email"
        required
        className={`flex-1 min-w-0 w-full sm:min-w-[160px] min-h-10 text-[15px] px-4 border rounded-full ${
          onDark
            ? "border-transparent bg-white text-[var(--ink)]"
            : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] focus:border-[var(--ink)]"
        } focus:outline-none`}
      />
      <button type="submit" className="btn-primary shrink-0" disabled={busy}>
        {busy ? "Signing up…" : "Sign up"}
      </button>
      {msg && (
        <p
          className={`basis-full text-sm m-0 ${onDark ? "text-white/90" : "text-[var(--acc)]"}`}
          aria-live="polite"
        >
          {msg}
        </p>
      )}
    </form>
  );
}
