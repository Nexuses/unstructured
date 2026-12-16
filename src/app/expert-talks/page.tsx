import type { Metadata } from "next";
import { FormatListing } from "@/components/ui/FormatListing";

export const metadata: Metadata = {
  title: "Expert Talks",
  description: "Conversations with researchers and practitioners.",
};

export default function ExpertTalksPage() {
  return (
    <FormatListing
      format="Expert Talk"
      title="Expert Talks"
      description="Interviews with researchers and practitioners, edited for clarity and action."
      tip={3}
    />
  );
}
