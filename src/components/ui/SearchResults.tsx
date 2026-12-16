"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArticleCard } from "./ArticleCard";
import { PageHeader } from "./PageHeader";
import { getAllArticles, searchArticles } from "@/lib/content";
import { TOPIC_ORDER, TOPICS } from "@/data/topics";

export function SearchResults() {
  const params = useSearchParams();
  const initial = params.get("q") || "";
  const [q, setQ] = useState(initial);
  const [topic, setTopic] = useState("all");
  const [audience, setAudience] = useState("all");
  const [format, setFormat] = useState("all");

  const results = useMemo(() => {
    let list = q.trim().length >= 2 ? searchArticles(q) : getAllArticles();
    if (topic !== "all") list = list.filter((a) => a.tp === topic);
    if (audience !== "all") list = list.filter((a) => a.au === audience);
    if (format !== "all") list = list.filter((a) => a.f === format);
    return list;
  }, [q, topic, audience, format]);

  return (
    <>
      <PageHeader
        title="Search"
        description="Results update as you type. Filter by topic, audience, or format."
        tip={8}
        bordered
      >
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Unstructured"
          className="mt-5 w-full max-w-2xl font-serif text-2xl py-2 border-0 border-b-2 border-[var(--ink)] bg-transparent focus:outline-none focus:border-[var(--blue)]"
          aria-label="Search"
        />
        <div className="flex flex-wrap gap-2 mt-4">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="min-h-10 px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-sm font-semibold"
            aria-label="Filter by topic"
          >
            <option value="all">All topics</option>
            {TOPIC_ORDER.map((slug) => (
              <option key={slug} value={slug}>
                {TOPICS[slug].name}
              </option>
            ))}
          </select>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="min-h-10 px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-sm font-semibold"
            aria-label="Filter by audience"
          >
            <option value="all">All audiences</option>
            <option value="P">For Parents</option>
            <option value="T">For Teachers</option>
            <option value="L">For School Leaders</option>
          </select>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="min-h-10 px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-sm font-semibold"
            aria-label="Filter by format"
          >
            <option value="all">All formats</option>
            <option value="Expert Talk">Expert Talks</option>
            <option value="Classroom Case">Classroom Cases</option>
            <option value="Explainer">Explainers</option>
            <option value="Reading List">Reading Lists</option>
          </select>
          <span className="text-sm text-[var(--mute)] self-center ml-1">
            {results.length} results
          </span>
        </div>
      </PageHeader>
      <div className="wrap pb-16">
        {results.map((a) => (
          <ArticleCard key={a.id} article={a} variant="row" />
        ))}
      </div>
    </>
  );
}
