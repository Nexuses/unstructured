"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/lib/auth";

const storageKey = (articleId: string) => `unstructured-rl:${articleId}`;

function readLocal(articleId: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey(articleId));
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === "string");
    }
  } catch {
    /* try the older map */
  }
  try {
    const legacy: unknown = JSON.parse(localStorage.getItem(`reading-list-${articleId}`) || "{}");
    if (legacy && typeof legacy === "object" && !Array.isArray(legacy)) {
      return Object.entries(legacy as Record<string, unknown>)
        .filter(([, on]) => on === true)
        .map(([id]) => id);
    }
  } catch {
    return [];
  }
  return [];
}

function writeLocal(articleId: string, ids: string[]) {
  try {
    localStorage.setItem(storageKey(articleId), JSON.stringify(ids));
  } catch {
    /* private mode */
  }
}

export function ReadingChecklist({
  articleId,
  items,
}: {
  articleId: string;
  items: { id: string; title: string; note?: string; href?: string }[];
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
    <section className="font-sans my-8 border border-[var(--line)] p-5" aria-label="Reading list">
      <h2 className="font-serif font-bold text-[24px] m-0 mb-3">On this list</h2>
      <p className="m-0 mb-2 text-sm font-semibold" aria-live="polite">
        {done} of {total} read
      </p>
      <div
        className="h-1.5 bg-[var(--line)] rounded-full overflow-hidden mb-4"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total || 0}
        aria-label="Reading progress"
      >
        <div className="h-full bg-[var(--acc)]" style={{ width: `${pct}%` }} />
      </div>
      <ul className="m-0 p-0 list-none grid gap-3">
        {items.map((item) => {
          const on = checked.includes(item.id);
          return (
            <li key={item.id} className={on ? "text-[var(--mute)]" : undefined}>
              <label className="flex gap-3 items-start text-[15px] leading-snug">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={on}
                  onChange={() => toggle(item.id)}
                />
                <span>
                  {item.href ? (
                    <a
                      href={item.href}
                      className={`font-semibold underline ${on ? "line-through decoration-[var(--mute)]" : ""}`}
                    >
                      {item.title}
                    </a>
                  ) : (
                    <span className={`font-semibold ${on ? "line-through" : ""}`}>{item.title}</span>
                  )}
                  {item.note && (
                    <span className={`block text-[var(--mute)] mt-1 ${on ? "line-through" : ""}`}>
                      {item.note}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
