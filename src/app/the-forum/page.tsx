import type { Metadata } from "next";
import { ForumClient } from "@/components/forum/ForumClient";
import { getAllForumPosts } from "@/lib/content";

export const metadata: Metadata = {
  title: "The Forum",
  description:
    "Ask the Unstructured team a question. Posts appear after moderation; readers can’t reply to each other.",
};

export default function ForumPage() {
  return <ForumClient posts={getAllForumPosts()} />;
}
