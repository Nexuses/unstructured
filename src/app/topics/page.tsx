import type { Metadata } from "next";
import Link from "next/link";
import { GridIcon } from "@/components/ui/GridIcon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSubtopics, getTopicList, topicHref, topicPieceCount } from "@/lib/content";

export const metadata: Metadata = {
  title: "Topics",
  description: "Explore Unstructured by the questions families and schools ask most.",
};

export default function TopicsPage() {
  const topics = getTopicList();

  return (
    <>
      <PageHeader
        title="Topics"
        description="Five parent-centric topics (a sixth is coming). Each opens into subtopics you can follow."
        tip={4}
        bordered
      />
      <div className="wrap pb-16 grid grid-cols-1 md:grid-cols-2 gap-5 pt-8">
        {topics.map((t) => {
          const subs = getSubtopics(t.slug);
          return (
            <article
              key={t.slug}
              className="flex flex-col gap-3 p-6 border-2 border-[var(--ink)] min-h-[280px]"
            >
              <GridIcon tip={t.tipBlock ?? 8} className="w-11 h-11" />
              <h2 className="font-serif font-bold text-[28px] m-0">
                <Link href={topicHref(t.slug)} className="hover:underline">
                  {t.name}
                </Link>
              </h2>
              <p className="m-0 text-[14.5px] leading-normal text-[var(--mute)]">
                {t.description}
              </p>
              <p className="font-bold text-[11.5px] uppercase tracking-[0.07em] text-[var(--mute)] m-2 p-0">
                Subtopics
              </p>
              <ul className="list-none m-0 p-0 border-t border-[var(--line)]">
                {subs.slice(0, 5).map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/topics/${t.slug}/${s.slug}`}
                      className="flex justify-between gap-3 py-2.5 border-b border-[var(--line)] font-semibold text-[15px] hover:text-[var(--acc)]"
                    >
                      <span>{s.name}</span>
                      <span className="text-[var(--mute)] font-medium text-[13px]">
                        {s.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex justify-between items-center pt-3 text-[13px] font-bold">
                <span>{topicPieceCount(t.slug)} pieces</span>
                <Link
                  href={topicHref(t.slug)}
                  className="text-[var(--acc)] after:content-['_\2192']"
                >
                  Explore
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
