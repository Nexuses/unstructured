import type { Metadata } from "next";
import { AudienceListing } from "@/components/ui/AudienceListing";

export const metadata: Metadata = {
  title: "For Teachers",
  description: "Classroom-ready insights from education research.",
};

export default function ForTeachersPage() {
  return (
    <AudienceListing
      code="T"
      title="For Teachers"
      description="Ideas that fit a real timetable—differentiation, literacy, assessment, and peer learning."
    />
  );
}
