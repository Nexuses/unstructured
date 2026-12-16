"use client";

import { useCallback, useEffect, useState } from "react";
import { EmailVerifyBanner } from "@/components/account/EmailVerifyBanner";
import { SchedulePing } from "@/components/cms/SchedulePing";
import { GetNotificationsPrompt, markSiteVisit } from "@/components/ui/GetNotificationsPrompt";
import { AuthProvider } from "@/lib/auth";
import { installPublicSnapshot, type PublicSnapshot } from "@/lib/public-snapshot-state";
import { MobileDrawer } from "./MobileDrawer";
import { SearchOverlay } from "./SearchOverlay";
import { SignInModal } from "./SignInModal";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SiteNav } from "./SiteNav";

function ShellInner({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  const openSignIn = useCallback(() => setSignInOpen(true), []);

  useEffect(() => {
    markSiteVisit();
    const open = () => setSignInOpen(true);
    window.addEventListener("unstructured:signin", open);
    return () => window.removeEventListener("unstructured:signin", open);
  }, []);

  return (
    <>
      <SchedulePing />
      <EmailVerifyBanner />
      <div className="bg-[var(--soft)] text-[var(--mute)] text-[12px] font-medium text-center py-2 px-4 border-b border-[var(--line)]">
        Sampark Foundation · Demo: sign in with any email
      </div>
      <SiteHeader
        onSearch={() => setSearchOpen(true)}
        onMenu={() => setMenuOpen(true)}
        onSignIn={openSignIn}
      />
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSignIn={openSignIn}
      />
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
      <GetNotificationsPrompt variant="inline" />
    </>
  );
}

export function SiteShell({
  children,
  snapshot,
}: {
  children: React.ReactNode;
  snapshot?: PublicSnapshot | null;
}) {
  installPublicSnapshot(snapshot ?? null);
  return (
    <AuthProvider>
      <ShellInner>{children}</ShellInner>
    </AuthProvider>
  );
}
