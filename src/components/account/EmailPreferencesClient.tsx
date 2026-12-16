"use client";

import { useState } from "react";
import { AccountGate } from "./AccountGate";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/lib/auth";

export function EmailPreferencesClient() {
  return (
    <AccountGate title="Email preferences">
      <Prefs />
    </AccountGate>
  );
}

function Prefs() {
  const { user, updateUser } = useAuth();
  const [msg, setMsg] = useState("");

  return (
    <>
      <PageHeader
        title="Email preferences"
        description="Choose which emails you get from Unstructured."
        tip={5}
        bordered
      />
      <div className="wrap pb-16 max-w-lg pt-6 grid gap-4">
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={user!.newsletter}
            onChange={(e) => {
              updateUser({ newsletter: e.target.checked });
              setMsg("Saved.");
              setTimeout(() => setMsg(""), 2000);
            }}
          />
          Monthly Newsletter
        </label>
        <label className="flex items-start gap-3 text-[15px] font-medium">
          <input
            type="checkbox"
            className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
            checked={user!.forumEmails}
            onChange={(e) => {
              updateUser({ forumEmails: e.target.checked });
              setMsg("Saved.");
              setTimeout(() => setMsg(""), 2000);
            }}
          />
          Emails about my Forum posts (confirmation and when answered)
        </label>
        {msg && (
          <p className="text-sm font-semibold text-[var(--acc)] m-0">{msg}</p>
        )}
      </div>
    </>
  );
}
