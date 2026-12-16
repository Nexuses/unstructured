"use client";

import { FormEvent, useState, useSyncExternalStore } from "react";
import { AccountGate } from "./AccountGate";
import { PageHeader } from "@/components/ui/PageHeader";
import { hashPassword, serializeAccount, useAuth, type UserRole } from "@/lib/auth";

const field =
  "w-full min-h-11 text-base px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)]";

function subscribeResetToken() {
  return () => {};
}

function readResetToken() {
  return new URLSearchParams(window.location.search).get("reset");
}

export function AccountSettingsClient() {
  const urlToken = useSyncExternalStore(subscribeResetToken, readResetToken, () => null);
  const [dismissed, setDismissed] = useState(false);
  const resetToken = dismissed ? null : urlToken;

  if (resetToken) {
    return (
      <ResetPasswordForm
        token={resetToken}
        onDone={() => {
          window.history.replaceState(null, "", "/account/settings");
          setDismissed(true);
        }}
      />
    );
  }

  return (
    <AccountGate title="Account settings">
      <SettingsForm />
    </AccountGate>
  );
}

function ResetPasswordForm({ token, onDone }: { token: string; onDone: () => void }) {
  const { completePasswordReset: applyReset } = useAuth();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = password.length >= 8;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setMsg("");
    try {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        email?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.email) {
        setMsg(data?.error || "That reset link is invalid or already used.");
        return;
      }
      await applyReset(data.email, password);
      onDone();
    } catch {
      setMsg("We couldn’t update that password just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Choose a new password"
        description="This link works once. The new password is saved on this device."
        tip={8}
        bordered
      />
      <form className="wrap pb-16 max-w-lg grid gap-4 pt-6" onSubmit={onSubmit}>
        <label className="grid gap-1.5 text-sm font-semibold">
          New password
          <input
            type="password"
            className={field}
            value={password}
            minLength={8}
            required
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
          />
          <span className="font-medium text-[var(--mute)]">At least 8 characters</span>
        </label>
        <button
          type="submit"
          disabled={!ready || busy}
          className="justify-self-start min-h-11 px-5 rounded-full bg-[var(--green)] text-white font-semibold text-sm disabled:bg-[#B9BCC8] disabled:cursor-not-allowed"
        >
          {busy ? "Saving…" : "Save password"}
        </button>
        {msg ? <p className="text-sm font-semibold text-red-700 m-0">{msg}</p> : null}
      </form>
    </>
  );
}

function SettingsForm() {
  const { user, updateUser, deleteAccount } = useAuth();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState(user!.firstName);
  const [email, setEmail] = useState(user!.email);
  const [role, setRole] = useState<UserRole>(user!.role);
  const [password, setPassword] = useState("");

  return (
    <>
      <PageHeader
        title="Account settings"
        description="Name, email, role, and password for your Unstructured account."
        tip={8}
        bordered
      />
      <div className="wrap pb-16 max-w-lg grid gap-4 pt-6">
        <label className="grid gap-1.5 text-sm font-semibold">
          First name
          <input className={field} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Email
          <input
            type="email"
            className={field}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <p className="text-sm text-[var(--mute)] m-0">
          Email: {user!.emailVerified ? "confirmed" : "not confirmed yet"}.
        </p>
        <label className="grid gap-1.5 text-sm font-semibold">
          I&apos;m a
          <select
            className={field}
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          >
            <option>Parent</option>
            <option>Teacher</option>
            <option>School leader</option>
            <option>Other</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          New password <span className="font-medium text-[var(--mute)]">(optional)</span>
          <input
            type="password"
            className={field}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Leave blank to keep current"
            autoComplete="new-password"
          />
        </label>
        <p className="text-sm text-[var(--mute)] m-0">
          Linked Google account: {user!.googleLinked ? "connected" : "not connected"}.
        </p>
        <button
          type="button"
          className="justify-self-start btn-primary"
          onClick={async () => {
            const nextEmail = email.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
              setError("Enter a valid email.");
              return;
            }
            if (password && password.length < 8) {
              setError("Use at least 8 characters for a new password.");
              return;
            }
            const emailChanged = nextEmail !== user!.email.toLowerCase();
            const patch: Parameters<typeof updateUser>[0] = {
              firstName: firstName.trim() || user!.firstName,
              email: nextEmail,
              role,
            };
            if (password) patch.passwordHash = await hashPassword(password);
            if (emailChanged) patch.emailVerified = false;
            updateUser(patch);
            if (emailChanged) {
              void fetch("/api/auth/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: nextEmail }),
              });
            }
            setPassword("");
            setError("");
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        >
          Save changes
        </button>
        {error ? <p className="text-sm font-semibold text-red-700 m-0">{error}</p> : null}
        {saved && (
          <p className="text-sm font-semibold text-[var(--acc)] m-0">Saved.</p>
        )}

        <hr className="border-[var(--line)] my-4" />

        <h2 className="font-serif font-bold text-2xl m-0">Your data</h2>
        <button
          type="button"
          className="justify-self-start border-[1.5px] border-[var(--line)] font-semibold text-sm px-5 min-h-11 hover:border-[var(--ink)]"
          onClick={() => {
            const blob = new Blob([JSON.stringify(serializeAccount(user!), null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "unstructured-my-data.json";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Download my data
        </button>
        <button
          type="button"
          className="justify-self-start text-sm font-semibold text-red-700 hover:underline"
          onClick={() => {
            if (confirm("Delete your account on this device? Saved articles and reading progress stored here will be removed.")) {
              deleteAccount();
            }
          }}
        >
          Delete my account
        </button>
      </div>
    </>
  );
}
