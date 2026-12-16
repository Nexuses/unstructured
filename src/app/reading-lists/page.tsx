import type { Metadata } from "next";
import { FormatListing } from "@/components/ui/FormatListing";

export const metadata: Metadata = {
  title: "Reading Lists",
  description: "Curated checklists of essential reading, with progress you can track.",
};

export default function ReadingListsPage() {
  return (
    <FormatListing
      format="Reading List"
      title="Reading Lists"
      description="What we read, why it matters, and a checklist you can tick as you go."
      tip={7}
    />
  );
}
