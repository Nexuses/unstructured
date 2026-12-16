"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArticleCard } from "./ArticleCard";
import { LATEST_FILTERS } from "@/data/topics";
import type { Article } from "@/lib/types";

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="filter-chip"
    >
      {children}
    </button>
  );
}

export function LatestFilters({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return articles;
    if (filter === "P" || filter === "T" || filter === "L") {
      return articles.filter((a) => a.au === filter);
    }
    return articles.filter((a) => a.f === filter);
  }, [articles, filter]);

  const audiences = LATEST_FILTERS.filter((item) =>
    ["all", "P", "T", "L"].includes(item.key),
  );
  const formats = LATEST_FILTERS.filter(
    (item) => !["all", "P", "T", "L"].includes(item.key),
  );

  return (
    <>
      <div className="border-y border-[var(--line)] bg-[var(--soft)]">
        <div className="wrap py-3.5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter articles"
          >
            {audiences.map((item) => (
              <FilterChip
                key={item.key}
                pressed={filter === item.key}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </FilterChip>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-[#ddd] sm:block" aria-hidden />
            {formats.map((item) => (
              <FilterChip
                key={item.key}
                pressed={filter === item.key}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </FilterChip>
            ))}
            <p className="m-0 ml-auto pl-2 text-[13px] font-medium tracking-[-0.01em] text-[var(--mute)] tabular-nums">
              {filtered.length} {filtered.length === 1 ? "story" : "stories"}
            </p>
          </div>
        </div>
      </div>
      <div className="wrap pb-16">
        {filtered.length === 0 ? (
          <p className="text-[var(--mute)] text-lg py-7">No pieces in this filter yet.</p>
        ) : (
          filtered.map((a) => <ArticleCard key={a.id} article={a} variant="row" />)
        )}
      </div>
    </>
  );
}
