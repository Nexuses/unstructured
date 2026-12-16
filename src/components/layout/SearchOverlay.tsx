"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { articleHref, searchArticles, topicName } from "@/lib/content";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function SearchOverlay({ open, onClose }: Props) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ("");
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => searchArticles(q).slice(0, 8), [q]);

  if (!open) return null;

  return (
    <div
      id="search"
      className="fixed left-0 right-0 top-0 z-40 bg-[var(--bg)] border-b-2 border-[var(--ink)] py-[18px] pb-[22px] shadow-[0_14px_30px_rgba(4,15,33,.16)] max-h-[90vh] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="wrap">
        <div className="flex gap-3 items-center">
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Unstructured"
            aria-label="Search Unstructured"
            autoComplete="off"
            className="flex-1 font-serif text-[26px] font-normal py-2.5 border-0 border-b-2 border-[var(--ink)] bg-transparent focus:outline-none focus:border-[var(--blue)]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim().length >= 2) {
                window.location.href = `/search?q=${encodeURIComponent(q.trim())}`;
              }
            }}
          />
          <button
            type="button"
            className="min-h-11 font-semibold text-sm flex items-center gap-1.5"
            onClick={onClose}
          >
            ✕ Close
          </button>
        </div>
        <div className="mt-2">
          {q.trim().length >= 2 && results.length === 0 && (
            <p className="text-[var(--mute)] py-4">No matches for “{q.trim()}”.</p>
          )}
          {results.map((a) => (
            <Link
              key={a.id}
              href={articleHref(a.id)}
              onClick={onClose}
              className="block py-3 border-b border-[var(--line)]"
            >
              <span className="block font-serif font-semibold text-[19px] leading-[1.22]">
                {a.t}
              </span>
              <p className="m-0 text-[var(--mute)] text-sm">
                {topicName(a.tp)} · {a.by}
              </p>
            </Link>
          ))}
          {results.length > 0 && (
            <Link
              href={`/search?q=${encodeURIComponent(q.trim())}`}
              onClick={onClose}
              className="inline-block mt-4 text-sm font-bold text-[var(--acc)] after:content-['_\2192']"
            >
              See all results
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
