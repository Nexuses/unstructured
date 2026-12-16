"use client";

import { useAuth } from "@/lib/auth";

type Props = {
  topicSlug: string;
};

export function FollowTopicButton({ topicSlug }: Props) {
  const { user, toggleFollowTopic, isFollowing } = useAuth();
  const following = isFollowing(topicSlug);

  return (
    <button
      type="button"
      aria-pressed={following}
      className={`inline-flex items-center justify-center px-5 min-h-9 text-[14px] font-medium rounded-full ${
        following
          ? "bg-[var(--green)] text-white"
          : "bg-[var(--green)] text-white hover:bg-[var(--green-dark)]"
      }`}
      onClick={() => {
        if (!user) {
          window.dispatchEvent(new CustomEvent("unstructured:signin"));
          return;
        }
        toggleFollowTopic(topicSlug);
      }}
    >
      {following ? "Following" : "Follow This Topic"}
    </button>
  );
}
