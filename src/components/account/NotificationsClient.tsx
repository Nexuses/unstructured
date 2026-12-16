"use client";

import { useState } from "react";
import { AccountGate } from "./AccountGate";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/lib/auth";

export function NotificationsClient() {
  return (
    <AccountGate title="Notifications">
      <Prefs />
    </AccountGate>
  );
}

function Prefs() {
  const { user, updateUser } = useAuth();
  const [msg, setMsg] = useState("");
  const n = user!.notifications;

  function patch(partial: Partial<typeof n>) {
    const next = { ...n, ...partial };
    if (partial.off) {
      next.off = true;
      next.newFromFollowed = false;
      next.forumAnswers = false;
      next.newsletter = false;
    } else if (
      partial.newFromFollowed ||
      partial.forumAnswers ||
      partial.newsletter
    ) {
      next.off = false;
    }
    updateUser({ notifications: next });
    setMsg("Preferences saved.");
    setTimeout(() => setMsg(""), 2000);
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Short alerts on your phone or computer when something you care about happens. We never ask on your first visit."
        tip={8}
        bordered
      />
      <div className="wrap pb-16 max-w-lg pt-6 grid gap-4">
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={n.off}
            onChange={(e) => patch({ off: e.target.checked })}
          />
          Turn all notifications off
        </label>
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={n.newFromFollowed && !n.off}
            disabled={n.off}
            onChange={(e) => patch({ newFromFollowed: e.target.checked })}
          />
          New articles in topics I follow
        </label>
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={n.forumAnswers && !n.off}
            disabled={n.off}
            onChange={(e) => patch({ forumAnswers: e.target.checked })}
          />
          When my Forum post is answered
        </label>
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={n.newsletter && !n.off}
            disabled={n.off}
            onChange={(e) => patch({ newsletter: e.target.checked })}
          />
          When a new Newsletter issue is out
        </label>

        <button
          type="button"
          className="justify-self-start border-[1.5px] border-[var(--line)] font-semibold text-sm px-5 min-h-11 hover:border-[var(--ink)] mt-2"
          onClick={() => {
            setMsg(
              "Browser permission would appear here after you tap — demo only, not requested.",
            );
            setTimeout(() => setMsg(""), 3000);
          }}
        >
          Get notifications on this device
        </button>
        {msg && (
          <p className="text-sm font-semibold text-[var(--acc)] m-0">{msg}</p>
        )}
      </div>
    </>
  );
}
