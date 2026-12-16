"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/lib/auth";
import { AccountMenu } from "./AccountMenu";

type Props = {
  onSearch: () => void;
  onMenu: () => void;
  onSignIn: () => void;
};

export function SiteHeader({ onSearch, onMenu, onSignIn }: Props) {
  const { user, ready } = useAuth();

  return (
    <header className="bg-[var(--bg)] border-b border-[var(--line)]">
      <div className="wrap flex items-center justify-between gap-4 h-[64px] md:h-[72px]">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            className="flex items-center justify-center min-h-10 min-w-10 text-[var(--ink)] hover:text-[var(--mute)] md:hidden"
            aria-label="Menu"
            onClick={onMenu}
          >
            <MenuIcon />
          </button>
          <Logo />
        </div>

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <button
            type="button"
            className="flex items-center justify-center min-h-10 min-w-10 text-[var(--mute)] hover:text-[var(--ink)]"
            aria-label="Search"
            onClick={onSearch}
          >
            <SearchIcon />
          </button>
          <Link
            href="/newsletter"
            className="hidden sm:inline-flex btn-primary"
          >
            Get Newsletter
          </Link>
          {ready && user ? (
            <AccountMenu />
          ) : (
            <button
              type="button"
              className="text-[14px] font-medium min-h-10 px-2 text-[var(--ink)] hover:text-[var(--acc)]"
              onClick={onSignIn}
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}
