import type { Metadata } from "next";
import { FormatListing } from "@/components/ui/FormatListing";

export const metadata: Metadata = {
  title: "Explainers",
  description: "Plain-language explainers of education research and policy.",
};

export default function ExplainersPage() {
  return (
    <FormatListing
      format="Explainer"
      title="Explainers"
      description="Complex ideas, clearly stated—policy, research methods, and school systems."
      tip={6}
    />
  );
}
