import type { Metadata } from "next";
import { AudienceListing } from "@/components/ui/AudienceListing";

export const metadata: Metadata = {
  title: "For Parents",
  description: "Practical research insights for Indian parents.",
};

export default function ForParentsPage() {
  return (
    <AudienceListing
      code="P"
      title="For Parents"
      description="Clear takeaways you can use at home—screens, reading, exams, and talking with school."
    />
  );
}
