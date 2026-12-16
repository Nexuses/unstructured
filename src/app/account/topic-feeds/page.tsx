import type { Metadata } from "next";
import { TopicFeedsClient } from "@/components/account/TopicFeedsClient";

export const metadata: Metadata = { title: "Followed topics" };

export default function TopicFeedsPage() {
  return <TopicFeedsClient />;
}
