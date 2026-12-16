"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <main className="min-h-screen grid place-items-center px-4 py-16">
      <form
        className="w-full max-w-[420px] bg-white border border-[var(--line)] p-8 grid gap-4 shadow-sm"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          try {
            const response = await fetch("/api/admin/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });
            const data = (await response.json()) as { ok?: boolean; error?: string };
            if (!response.ok || !data.ok) {
              setError(data.error || "Could not sign in.");
              return;
            }
            router.refresh();
          } catch {
            setError("Could not sign in.");
          } finally {
            setPending(false);
          }
        }}
      >
        <div>
          <p className="m-0 text-[11px] uppercase tracking-[0.14em] text-[var(--mute)]">Unstructured</p>
          <h1 className="m-0 mt-1 text-[28px] font-semibold tracking-tight">Admin</h1>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          Email
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11 border border-[var(--line)] px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="min-h-11 border border-[var(--line)] px-3"
          />
        </label>
        {error && (
          <p className="m-0 text-sm text-[#9b1c1c]" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className="m-0 text-xs text-[var(--mute)] leading-relaxed">
          Use the <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> values from your .env file.
        </p>
      </form>
    </main>
  );
}
