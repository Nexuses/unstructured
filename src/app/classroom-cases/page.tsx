import type { Metadata } from "next";
import { FormatListing } from "@/components/ui/FormatListing";

export const metadata: Metadata = {
  title: "Classroom Cases",
  description: "Real classroom stories with practical takeaways.",
};

export default function ClassroomCasesPage() {
  return (
    <FormatListing
      format="Classroom Case"
      title="Classroom Cases"
      description="What happened in a real classroom, what the team tried, and what others can take from it."
      tip={2}
    />
  );
}
