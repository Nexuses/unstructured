"use client";

import { useState } from "react";

const field =
  "w-full min-h-11 text-base px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)] font-sans";

export function PitchForm() {
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <form
      className="grid gap-4 font-sans text-base leading-normal not-italic"
      onSubmit={async (event) => {
        event.preventDefault();
        if (sending) return;
        setSending(true);
        setStatus("idle");
        setMessage("");
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
          const res = await fetch("/api/pitch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          const json = (await res.json().catch(() => null)) as { error?: string } | null;
          if (!res.ok) {
            setStatus("error");
            setMessage(json?.error || "We couldn’t send that pitch. Please try again.");
            return;
          }
          setStatus("ok");
          setMessage("Thanks. We have your pitch and will reply if it’s a fit.");
          event.currentTarget.reset();
        } catch {
          setStatus("error");
          setMessage("We couldn’t send that pitch. Please try again.");
        } finally {
          setSending(false);
        }
      }}
    >
      <div className="h-0 overflow-hidden" aria-hidden="true">
        <label>
          Company website
          <input name="company_website" tabIndex={-1} autoComplete="off" className="h-0 w-0 p-0 border-0" />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold">
        Name
        <input name="name" required className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Email
        <input name="email" type="email" required className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        I write as a
        <select name="role" required className={field} defaultValue="">
          <option value="" disabled>
            Choose one
          </option>
          <option>Teacher</option>
          <option>School leader</option>
          <option>Researcher</option>
          <option>Parent</option>
          <option>Journalist</option>
          <option>Other</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Proposed headline
        <input name="headline" required maxLength={200} className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        The pitch
        <textarea
          name="summary"
          required
          minLength={20}
          className={`${field} min-h-32 py-2`}
          placeholder="What the reader will be able to do after reading, and the evidence you will use."
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Links to previous work{" "}
        <span className="font-medium text-[var(--mute)]">(optional)</span>
        <textarea name="clips" className={`${field} min-h-20 py-2`} />
      </label>
      <button type="submit" className="justify-self-start btn-primary" disabled={sending}>
        {sending ? "Sending…" : "Send pitch"}
      </button>
      {message && (
        <p
          className={`text-sm font-semibold m-0 ${
            status === "error" ? "text-red-800" : "text-[var(--acc)]"
          }`}
          role="status"
        >
          {message}
        </p>
      )}
    </form>
  );
}
