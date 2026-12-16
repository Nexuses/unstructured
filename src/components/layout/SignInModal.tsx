"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { GridIcon } from "@/components/ui/GridIcon";
import { isAuthDemoMode, requestPasswordReset, useAuth, type UserRole } from "@/lib/auth";

type Props = {
  open: boolean;
  onClose: () => void;
};

type View = "signin" | "create" | "reset";

const inputClass =
  "w-full min-h-12 text-base px-3.5 border-[1.5px] border-[#9AA0B4] bg-[var(--bg)] focus:outline-none focus:border-[var(--blue)] focus:shadow-[0_0_0_3px_#C8CDFF]";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignInDialog({ onClose }: { onClose: () => void }) {
  const { signIn, createAccount } = useAuth();
  const [view, setView] = useState<View>("signin");
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [newsletter, setNewsletter] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const demo = isAuthDemoMode();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const emailOk = EMAIL_RE.test(email.trim());
  const canSignIn = emailOk && password.length >= 1;
  const canCreate = emailOk && password.length >= 8 && firstName.trim().length > 0 && Boolean(role);

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    if (!canSignIn || busy) return;
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setMsg(result.error);
      return;
    }
    onClose();
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!canCreate || !role || busy) return;
    setBusy(true);
    const result = await createAccount({
      firstName,
      email,
      password,
      role,
      newsletter,
    });
    setBusy(false);
    if (!result.ok) {
      setMsg(result.error);
      return;
    }
    onClose();
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    if (!emailOk || busy) return;
    setBusy(true);
    setMsg("");
    const result = await requestPasswordReset(email);
    setBusy(false);
    setMsg(
      result.message ||
        result.error ||
        "If that email has an account, a reset link is on its way.",
    );
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-[rgba(4,15,33,.6)] flex p-2.5 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative grid grid-cols-1 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] w-full max-w-[920px] m-auto bg-[var(--bg)] text-[var(--ink)] overflow-hidden shadow-[0_24px_60px_rgba(4,15,33,.35)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="smt"
      >
        <aside className="hidden md:flex flex-col gap-6 bg-[#191919] text-white p-10 [--lk:#fff] [--lb:#1A8917] [--lt:#a8a8a8]">
          <Logo href={false} variant="header" className="[--lk:#fff] [--lb:#1A8917] [--lt:#a8a8a8]" />
          <h2 className="font-serif font-bold text-[34px] leading-[1.12] m-0">
            Get more from Unstructured
          </h2>
          <ul className="list-none p-0 m-0 grid gap-4 text-[15.5px] leading-snug text-[#DDE1F2]">
            {[
              "Save articles to My Library",
              "Follow the topics you care about",
              "Ask the team in The Forum",
              "Get the monthly Newsletter",
            ].map((t, i) => (
              <li key={t} className="grid grid-cols-[22px_minmax(0,1fr)] gap-3">
                <GridIcon tip={i * 2} className="w-5 h-5 mt-0.5 [--gt:#fff] [--gh:#6E7BFF]" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          {demo ? (
            <p className="text-[13px] text-[#A9B0CC] m-0 mt-auto">
              Demo mode: a new email is saved on this device. Confirm it from the link we send when you create an account.
            </p>
          ) : null}
        </aside>

        <div className="relative px-5 pt-14 pb-7 sm:px-11 sm:pt-11 sm:pb-8">
          <button
            type="button"
            className="absolute top-2.5 right-2.5 w-11 h-11 grid place-items-center"
            aria-label="Close"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[22px] h-[22px]">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>

          {view === "signin" && (
            <>
              <h2 id="smt" className="font-serif font-bold text-[30px] sm:text-4xl leading-[1.1] m-0 mb-3 text-center">
                Sign In
              </h2>
              <p className="text-center text-base font-semibold m-0 mb-5">
                {demo ? "Welcome back. A new email creates an account on this device." : "Welcome back."}
              </p>
              <form className="grid gap-4" onSubmit={handleSignIn}>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  Password
                  <span className="relative block">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      placeholder="Your password"
                      className={`${inputClass} pr-14`}
                    />
                    <button
                      type="button"
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center text-[var(--mute)]"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      👁
                    </button>
                  </span>
                </label>
                <button
                  type="button"
                  className="justify-self-start text-sm font-semibold text-[var(--acc)] hover:underline"
                  onClick={() => {
                    setMsg("");
                    setView("reset");
                  }}
                >
                  Forgot your password?
                </button>
                <button
                  type="submit"
                  disabled={!canSignIn || busy}
                  className="w-full min-h-[44px] text-[15px] font-medium bg-[var(--green)] text-white rounded-full disabled:bg-[#B9BCC8] disabled:cursor-not-allowed"
                >
                  Sign in
                </button>
              </form>
              <div className="flex items-center gap-3.5 text-[var(--mute)] text-xs font-bold tracking-[0.1em] uppercase my-4">
                <span className="flex-1 border-t border-dashed border-[var(--line)]" />
                or
                <span className="flex-1 border-t border-dashed border-[var(--line)]" />
              </div>
              <a
                href="/api/auth/google"
                className="grid place-items-center w-full min-h-12 border-[1.5px] border-[var(--line)] font-semibold text-[15px] hover:border-[var(--ink)]"
              >
                Continue with Google
              </a>
              <p className="text-center text-[15px] mt-4 mb-0">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  className="font-semibold text-[var(--acc)] hover:underline"
                  onClick={() => {
                    setMsg("");
                    setView("create");
                  }}
                >
                  Create one.
                </button>
              </p>
            </>
          )}

          {view === "create" && (
            <>
              <h2 id="smt" className="font-serif font-bold text-[30px] sm:text-4xl leading-[1.1] m-0 mb-3 text-center">
                Create an Account
              </h2>
              <form className="grid gap-4" onSubmit={handleCreate}>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  First name
                  <input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  Password
                  <span className="relative block">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      required
                      autoComplete="new-password"
                      className={`${inputClass} pr-14`}
                    />
                    <button
                      type="button"
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center text-[var(--mute)]"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      👁
                    </button>
                  </span>
                  <span className="text-[12.5px] text-[var(--mute)] font-medium">
                    At least 8 characters
                  </span>
                </label>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  I&apos;m a
                  <select
                    required
                    className={inputClass}
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole | "")}
                  >
                    <option value="" disabled>
                      Choose one
                    </option>
                    <option>Parent</option>
                    <option>Teacher</option>
                    <option>School leader</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className="flex items-start gap-2.5 font-medium text-[14.5px]">
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
                  />
                  Send me the monthly Newsletter
                </label>
                <button
                  type="submit"
                  disabled={!canCreate || busy}
                  className="w-full min-h-[44px] text-[15px] font-medium bg-[var(--green)] text-white rounded-full disabled:bg-[#B9BCC8] disabled:cursor-not-allowed"
                >
                  Create account
                </button>
                <p className="text-[13px] text-[var(--mute)] text-center m-0">
                  By creating an account you agree to our{" "}
                  <Link href="/about#terms" className="text-[var(--acc)] underline" onClick={onClose}>
                    Terms of Use
                  </Link>{" "}
                  and{" "}
                  <Link href="/about#privacy" className="text-[var(--acc)] underline" onClick={onClose}>
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
              <p className="text-center text-[15px] mt-4 mb-0">
                Already have an account?{" "}
                <button
                  type="button"
                  className="font-semibold text-[var(--acc)] hover:underline"
                  onClick={() => {
                    setMsg("");
                    setView("signin");
                  }}
                >
                  Sign in.
                </button>
              </p>
            </>
          )}

          {view === "reset" && (
            <>
              <h2 id="smt" className="font-serif font-bold text-[30px] sm:text-4xl leading-[1.1] m-0 mb-3 text-center">
                Reset your password
              </h2>
              <form className="grid gap-4" onSubmit={handleReset}>
                <label className="grid gap-1.5 text-[14.5px] font-bold">
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className={inputClass}
                  />
                </label>
                <button
                  type="submit"
                  disabled={!emailOk || busy}
                  className="w-full min-h-[44px] text-[15px] font-medium bg-[var(--green)] text-white rounded-full disabled:bg-[#B9BCC8] disabled:cursor-not-allowed"
                >
                  {busy ? "Sending…" : "Send reset link"}
                </button>
              </form>
              <p className="text-center text-[15px] mt-4 mb-0">
                <button
                  type="button"
                  className="font-semibold text-[var(--acc)] hover:underline"
                  onClick={() => {
                    setMsg("");
                    setView("signin");
                  }}
                >
                  Back to Sign In
                </button>
              </p>
            </>
          )}

          {msg && (
            <p className="text-sm font-semibold text-[var(--acc)] text-center mt-4 mb-0">
              {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SignInModal({ open, onClose }: Props) {
  if (!open) return null;
  return <SignInDialog onClose={onClose} />;
}
