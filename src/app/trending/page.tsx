import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  articleHref,
  audienceHref,
  audienceLabel,
  getTrendingArticles,
  topicHref,
  topicName,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Trending",
  description: "The stories readers are spending time with right now.",
};

export default function TrendingPage() {
  const items = getTrendingArticles(10);

  return (
    <>
      <PageHeader
        title="Trending"
        description="The top stories by readership in the current window, excluding lead stories and The Latest."
        tip={1}
        bordered
      />
      <div className="wrap pb-16">
        <ol className="m-0 p-0 list-none grid gap-0">
          {items.map((article, index) => (
            <li
              key={article.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 sm:gap-6 py-6 border-b border-[var(--line)]"
            >
              <span className="font-serif text-[28px] font-bold text-[var(--mute)] w-8">
                {index + 1}
              </span>
              <div>
                <div className="mb-1.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[13px]">
                  <Link href={topicHref(article.tp)} className="text-[var(--acc)] font-medium hover:underline">
                    {topicName(article.tp)}
                  </Link>
                  <Link href={audienceHref(article.au)} className="text-[var(--mute)] hover:underline">
                    {audienceLabel(article.au)}
                  </Link>
                </div>
                <Link
                  href={articleHref(article.id)}
                  className="font-serif font-bold text-[22px] sm:text-[26px] leading-[1.2] tracking-[-0.03em] hover:underline"
                >
                  {article.t}
                </Link>
                <p className="m-0 mt-2 text-[15px] text-[var(--mute)] leading-snug max-w-[54ch]">
                  {article.d}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
