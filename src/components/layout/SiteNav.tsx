"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/data/topics";
import { getInstalledSnapshot } from "@/lib/public-snapshot-state";

const FALLBACK_NAV = NAV_ITEMS.map((item) => ({
  href: item.href,
  label: item.label,
  key: item.key,
}));

export function SiteNav() {
  const pathname = usePathname();
  const configured = getInstalledSnapshot()?.chrome.navItems;
  const items = configured?.length ? configured : FALLBACK_NAV;

  return (
    <nav
      className="sticky top-0 z-20 bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--line)]"
      aria-label="Sections"
    >
      <div className="wrap overflow-x-auto scrollbar-none">
        <div className="flex justify-start gap-1 min-w-max py-1">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.key || item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[14px] font-medium px-3 py-3 whitespace-nowrap transition-colors border-b-2 ${
                  active
                    ? "border-[var(--ink)] text-[var(--ink)]"
                    : "border-transparent text-[var(--mute)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
