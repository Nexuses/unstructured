"use client";

import Link from "next/link";
import { AccountGate } from "./AccountGate";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/lib/auth";
import { getAllArticles, topicHref, topicName } from "@/lib/content";
import { TOPIC_ORDER, TOPICS } from "@/data/topics";

export function TopicFeedsClient() {
  return (
    <AccountGate title="Followed topics">
      <Feeds />
    </AccountGate>
  );
}

function Feeds() {
  const { user, toggleFollowTopic, isFollowing } = useAuth();
  const followed = user!.followedTopics;

  const feedArticles = getAllArticles()
    .filter((a) => followed.includes(a.tp))
    .slice(0, 20);

  return (
    <>
      <PageHeader
        title="Followed topics"
        description="Topics you follow, plus new pieces from them."
        tip={4}
        bordered
      />
      <div className="wrap pb-16 pt-6">
        <h2 className="font-serif font-bold text-2xl m-0 mb-4">Your topics</h2>
        <div className="flex flex-wrap gap-2 mb-10">
          {TOPIC_ORDER.map((slug) => {
            const on = isFollowing(slug);
            return (
              <button
                key={slug}
                type="button"
                aria-pressed={on}
                onClick={() => toggleFollowTopic(slug)}
                className={`border-[1.5px] px-4 min-h-10 text-[13.5px] font-semibold ${
                  on
                    ? "bg-[var(--green)] text-white border-[var(--green)] rounded-full"
                    : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)] rounded-full"
                }`}
              >
                {TOPICS[slug].name}
              </button>
            );
          })}
        </div>

        {followed.length === 0 ? (
          <p className="text-[var(--mute)] m-0">
            You&apos;re not following any topics yet. Tap a topic above, or use{" "}
            <b className="text-[var(--ink)]">Follow This Topic</b> on a topic page.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 mb-6">
              {followed.map((slug) => (
                <Link
                  key={slug}
                  href={topicHref(slug)}
                  className="text-sm font-bold text-[var(--acc)] hover:underline"
                >
                  {topicName(slug)} →
                </Link>
              ))}
            </div>
            <h2 className="font-serif font-bold text-2xl m-0 mb-2">New from your topics</h2>
            {feedArticles.length === 0 ? (
              <p className="text-[var(--mute)]">No pieces yet in followed topics.</p>
            ) : (
              feedArticles.map((a) => <ArticleCard key={a.id} article={a} variant="row" />)
            )}
          </>
        )}
      </div>
    </>
  );
}
