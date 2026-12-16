"use client";

import { useAuth } from "@/lib/auth";

export function AccountGate({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { user, ready } = useAuth();

  if (!ready) {
    return <div className="wrap py-16 text-[var(--mute)]">Loading…</div>;
  }

  if (!user) {
    return (
      <div className="wrap py-16 max-w-lg">
        <h1 className="font-serif font-bold text-4xl m-0 mb-4">{title}</h1>
        <p className="text-[var(--mute)] m-0 mb-5">
          Sign in to manage your account.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => window.dispatchEvent(new CustomEvent("unstructured:signin"))}
        >
          Sign in
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
