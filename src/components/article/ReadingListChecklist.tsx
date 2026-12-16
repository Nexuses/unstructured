"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/lib/auth";
import type { ReadingListItem } from "@/lib/types";

const storageKey = (articleId: string) => `unstructured-rl:${articleId}`;

function readLocal(articleId: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey(articleId));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeLocal(articleId: string, ids: string[]) {
  try {
    localStorage.setItem(storageKey(articleId), JSON.stringify(ids));
  } catch {
    /* private mode */
  }
}

export function ReadingListChecklist({
  articleId,
  intro,
  items,
}: {
  articleId: string;
  intro: string;
  items: ReadingListItem[];
}) {
  const { user, ready, setReadingListProgress } = useAuth();
  const checkedKey = useSyncExternalStore(
    (onChange) => {
      const handler = () => onChange();
      window.addEventListener("unstructured:reading", handler);
      return () => window.removeEventListener("unstructured:reading", handler);
    },
    () => readLocal(articleId).join("|"),
    () => "",
  );
  const checked = checkedKey ? checkedKey.split("|").filter(Boolean) : [];

  useEffect(() => {
    if (!ready) return;
    const local = readLocal(articleId);
    const account = user?.readingListProgress?.[articleId] ?? [];
    const merged = [...new Set([...local, ...account])];
    const mergedKey = merged.join("|");
    const sameLocal = mergedKey === local.join("|");
    const sameAccount = mergedKey === account.join("|");
    if (sameLocal && (!user || sameAccount)) return;
    if (!sameLocal) {
      writeLocal(articleId, merged);
      window.dispatchEvent(new Event("unstructured:reading"));
    }
    if (user && !sameAccount) setReadingListProgress(articleId, merged);
  }, [articleId, ready, user, setReadingListProgress]);

  function toggle(id: string) {
    const current = readLocal(articleId);
    const next = current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id];
    writeLocal(articleId, next);
    window.dispatchEvent(new Event("unstructured:reading"));
    if (user) setReadingListProgress(articleId, next);
  }

  const done = items.filter((item) => checked.includes(item.id)).length;
  const total = items.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="font-sans text-base leading-normal mb-10" aria-label="Reading list">
      <p className="font-serif text-[20px] leading-[1.7] m-0 mb-6">{intro}</p>
      <p className="m-0 mb-2 text-sm font-semibold" aria-live="polite">
        {done} of {total} read
      </p>
      <div
        className="h-1.5 bg-[var(--line)] rounded-full overflow-hidden mb-6"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total || 0}
        aria-label="Reading progress"
      >
        <div className="h-full bg-[var(--acc)]" style={{ width: `${pct}%` }} />
      </div>
      {items.length === 0 ? (
        <p className="m-0 text-[var(--mute)]">
          The editors have not added sources to this list yet.
        </p>
      ) : (
        <ol className="list-none m-0 p-0">
          {items.map((item) => {
            const on = checked.includes(item.id);
            return (
              <li
                key={item.id}
                className={`flex gap-3 py-4 border-b border-[var(--line)] ${on ? "text-[var(--mute)]" : ""}`}
              >
                <input
                  type="checkbox"
                  className="mt-1.5 w-5 h-5 shrink-0 accent-[var(--acc)]"
                  checked={on}
                  aria-label={`Mark “${item.headline}” as read`}
                  onChange={() => toggle(item.id)}
                />
                <div className="min-w-0">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-serif font-bold text-[22px] leading-snug text-[var(--ink)] hover:underline ${
                      on ? "line-through decoration-[var(--mute)]" : ""
                    }`}
                  >
                    {item.headline}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {item.source ? (
                    <p className="m-0 mt-1 text-[13px] font-semibold text-[var(--acc)]">
                      {item.source}
                    </p>
                  ) : null}
                  <p className={`m-0 mt-1 text-[15.5px] leading-normal ${on ? "line-through" : ""}`}>
                    {item.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
