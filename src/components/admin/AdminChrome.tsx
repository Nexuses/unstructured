"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/authors", label: "Authors" },
  { href: "/admin/forum", label: "Forum" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/chrome", label: "Nav & footer" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminChrome({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f3f4f1] text-[var(--ink)] md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className={`bg-[#191919] text-white md:min-h-screen ${open ? "block" : "hidden"} md:block`}>
        <div className="px-4 py-5 border-b border-white/10">
          <p className="m-0 text-[11px] uppercase tracking-[0.14em] text-white/60">Unstructured</p>
          <p className="m-0 mt-1 font-semibold">Admin</p>
          <p className="m-0 mt-2 text-xs text-white/60 break-all">{email}</p>
        </div>
        <nav className="py-3" aria-label="Admin">
          {LINKS.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2.5 text-sm ${
                  active ? "bg-white/10 text-white border-l-2 border-[var(--acc)]" : "text-white/75"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-4 grid gap-2 border-t border-white/10">
          <Link href="/" className="text-sm text-white/80">
            View site
          </Link>
          <button type="button" onClick={signOut} className="text-sm text-left text-white/80">
            Sign out
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#191919] text-white">
          <span className="font-semibold">Admin</span>
          <button type="button" onClick={() => setOpen((value) => !value)} className="text-sm">
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <div className="px-4 py-6 md:px-8 md:py-8 max-w-6xl">{children}</div>
      </div>
    </div>
  );
}
