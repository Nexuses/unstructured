import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { LatestFilters } from "@/components/ui/LatestFilters";
import { getAllArticles } from "@/lib/content";

export const metadata: Metadata = {
  title: "The Latest",
  description: "Every published piece on Unstructured, newest first.",
};

export default function LatestPage() {
  const articles = getAllArticles();

  return (
    <>
      <PageHeader
        title="The Latest"
        description="Every published piece, newest first. Filter by audience or format."
        tip={0}
      />
      <LatestFilters articles={articles} />
    </>
  );
}
