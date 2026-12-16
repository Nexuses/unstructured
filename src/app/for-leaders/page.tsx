import type { Metadata } from "next";
import { AudienceListing } from "@/components/ui/AudienceListing";

export const metadata: Metadata = {
  title: "For School Leaders",
  description: "Evidence for principals and leadership teams.",
};

export default function ForLeadersPage() {
  return (
    <AudienceListing
      code="L"
      title="For School Leaders"
      description="Policy, culture, observation, and parent communication—without the jargon."
    />
  );
}
