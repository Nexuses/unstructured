import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowTopicButton } from "@/components/ui/FollowTopicButton";
import { GridIcon } from "@/components/ui/GridIcon";
import {
  getSubtopics,
  getTopic,
  getTopicList,
  topicPieceCount,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getTopicList().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return { title: "Topic" };
  return { title: topic.name, description: topic.description };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const subs = getSubtopics(slug);
  const count = topicPieceCount(slug);

  return (
    <div className="wrap pt-10 pb-16">
      <p className="font-semibold text-[13px] text-[var(--mute)] m-0 mb-3 flex flex-wrap gap-1.5">
        <Link href="/topics" className="text-[var(--acc)] hover:underline">
          Topics
        </Link>
      </p>
      <div className="border-t-[5px] border-[var(--ink)] pt-[18px]">
        <h1 className="flex items-center gap-3.5 font-serif font-bold text-[clamp(34px,4.2vw,48px)] leading-[1.08] m-0 mb-3 tracking-[-0.01em]">
          <GridIcon tip={topic.tipBlock ?? 8} className="w-9 h-9 shrink-0" />
          <span>{topic.name}</span>
        </h1>
        <p className="text-lg text-[var(--mute)] max-w-[66ch] m-0 mb-5">
          {topic.description}
        </p>
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <FollowTopicButton topicSlug={slug} />
          <span className="text-sm text-[var(--mute)]">{count} pieces</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px] pt-8">
        {subs.map((s) => (
          <article
            key={s.slug}
            className="border-2 border-[var(--ink)] p-6 flex flex-col gap-2.5 min-h-[210px]"
          >
            <h2 className="font-serif font-bold text-2xl m-0">
              <Link
                href={`/topics/${slug}/${s.slug}`}
                className="hover:underline"
              >
                {s.name}
              </Link>
            </h2>
            <p className="m-0 text-[14.5px] leading-normal text-[var(--mute)]">
              {s.description}
            </p>
            <div className="mt-auto flex justify-between items-center text-[13px] font-bold pt-2">
              <span>{s.count} pieces</span>
              <Link
                href={`/topics/${slug}/${s.slug}`}
                className="text-[var(--acc)] after:content-['_\2192']"
              >
                Explore
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="flex justify-end pt-8">
        <Link
          href="/topics"
          className="text-[15px] font-bold text-[var(--acc)] after:content-['_\2192']"
        >
          All Topics
        </Link>
      </div>
    </div>
  );
}
