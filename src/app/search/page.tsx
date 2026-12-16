import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/ui/SearchResults";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Unstructured headlines, summaries, topics and authors.",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="wrap py-10">Searching…</div>}>
      <SearchResults />
    </Suspense>
  );
}
