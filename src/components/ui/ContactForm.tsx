"use client";

import { useState } from "react";

export function ContactForm() {
  const [msg, setMsg] = useState("");

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setMsg("Thanks — we’ll get back to you. (Form backend coming soon.)");
      }}
    >
      <label className="grid gap-1.5 text-sm font-semibold">
        Name
        <input
          required
          className="min-h-11 px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)]"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Email
        <input
          type="email"
          required
          className="min-h-11 px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)]"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Message
        <textarea
          required
          className="min-h-32 px-3 py-2 border-[1.5px] border-[var(--line)] bg-[var(--bg)]"
        />
      </label>
      <button
        type="submit"
        className="justify-self-start btn-primary"
      >
        Send
      </button>
      {msg && <p className="text-sm font-semibold text-[var(--acc)] m-0">{msg}</p>}
    </form>
  );
}
