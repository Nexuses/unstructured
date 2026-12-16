"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";

export function AccountMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const initial = (user.firstName || user.email)[0]?.toUpperCase() || "U";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex items-center gap-2 min-h-11 text-sm font-semibold"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="avatar w-8 h-8 grid place-items-center bg-[var(--navy)] text-white text-xs font-bold">
          {initial}
        </span>
        <span className="hidden sm:inline max-w-[120px] truncate">{user.firstName}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-[240px] bg-[var(--bg)] border-2 border-[var(--ink)] shadow-[0_12px_32px_rgba(4,15,33,.18)] z-30 py-2"
        >
          <div className="px-4 py-2 border-b border-[var(--line)]">
            <p className="m-0 font-semibold text-sm">{user.firstName}</p>
            <p className="m-0 text-[12.5px] text-[var(--mute)] truncate">{user.email}</p>
          </div>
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
              role="menuitem"
              className="block px-4 py-2.5 text-sm font-semibold hover:bg-[var(--soft)] hover:text-[var(--acc)]"
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-[var(--soft)] hover:text-[var(--acc)] border-t border-[var(--line)] mt-1"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
