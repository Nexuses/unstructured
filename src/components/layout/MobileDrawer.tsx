"use client";

import Link from "next/link";
import { useEffect } from "react";
import { NAV_ITEMS } from "@/data/topics";
import { useAuth } from "@/lib/auth";
import { getInstalledSnapshot } from "@/lib/public-snapshot-state";

type Props = {
  open: boolean;
  onClose: () => void;
  onSignIn: () => void;
};

export function MobileDrawer({ open, onClose, onSignIn }: Props) {
  const { user, signOut } = useAuth();
  const configured = getInstalledSnapshot()?.chrome.navItems;
  const navItems = configured?.length
    ? configured
    : NAV_ITEMS.map((item) => ({ href: item.href, label: item.label, key: item.key }));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[rgba(4,15,33,.5)]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-[var(--bg)] w-[min(370px,88vw)] h-full overflow-y-auto px-6 pt-4 pb-10"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <button
          type="button"
          className="min-h-11 font-semibold text-sm flex items-center gap-1.5"
          onClick={onClose}
        >
          ✕ Close
        </button>

        <h4 className="font-sans font-bold text-[11.5px] uppercase tracking-[0.08em] text-[var(--mute)] mt-6 mb-1.5">
          Sections
        </h4>
        {navItems.map((item) => (
          <Link
            key={item.key || item.href}
            href={item.href}
            onClick={onClose}
            className="block py-2 font-semibold text-base hover:text-[var(--acc)]"
          >
            {item.label}
          </Link>
        ))}

        <h4 className="font-sans font-bold text-[11.5px] uppercase tracking-[0.08em] text-[var(--mute)] mt-6 mb-1.5">
          For
        </h4>
        {[
          ["/for-parents", "Parents"],
          ["/for-teachers", "Teachers"],
          ["/for-leaders", "School Leaders"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className="block py-2 font-semibold text-base hover:text-[var(--acc)]"
          >
            {label}
          </Link>
        ))}

        <h4 className="font-sans font-bold text-[11.5px] uppercase tracking-[0.08em] text-[var(--mute)] mt-6 mb-1.5">
          Account
        </h4>
        {user ? (
          <>
            <p className="text-sm text-[var(--mute)] py-1 m-0">
              Signed in as <b className="text-[var(--ink)]">{user.firstName}</b>
            </p>
            {[
              ["/my-library", "My Library"],
              ["/account/topic-feeds", "Followed topics"],
              ["/account/notifications", "Notifications"],
              ["/account/settings", "Account settings"],
              ["/account/email-preferences", "Email preferences"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className="block py-2 font-semibold text-base hover:text-[var(--acc)]"
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              className="block py-2 font-semibold text-base hover:text-[var(--acc)] text-left w-full"
              onClick={() => {
                signOut();
                onClose();
              }}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="block py-2 font-semibold text-base hover:text-[var(--acc)] text-left w-full"
              onClick={() => {
                onClose();
                onSignIn();
              }}
            >
              Sign In
            </button>
            <Link
              href="/my-library"
              onClick={onClose}
              className="block py-2 font-semibold text-base hover:text-[var(--acc)]"
            >
              My Library
            </Link>
          </>
        )}
        <Link
          href="/newsletter"
          onClick={onClose}
          className="block py-2 font-semibold text-base hover:text-[var(--acc)]"
        >
          Get the Newsletter
        </Link>
      </div>
    </div>
  );
}
