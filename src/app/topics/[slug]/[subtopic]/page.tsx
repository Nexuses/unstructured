import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ui/ArticleCard";
import {
  getArticlesBySubtopic,
  getSubtopics,
  getTopic,
  getTopicList,
  unslugifySubtopic,
} from "@/lib/content";
import { SUBTOPIC_DESCRIPTIONS } from "@/data/topics";

type Props = { params: Promise<{ slug: string; subtopic: string }> };

export async function generateStaticParams() {
  const params: { slug: string; subtopic: string }[] = [];
  for (const t of getTopicList()) {
    for (const s of getSubtopics(t.slug)) {
      params.push({ slug: t.slug, subtopic: s.slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, subtopic } = await params;
  const name = unslugifySubtopic(slug, subtopic);
  return { title: name || "Subtopic" };
}

export default async function SubtopicPage({ params }: Props) {
  const { slug, subtopic } = await params;
  const topic = getTopic(slug);
  const name = unslugifySubtopic(slug, subtopic);
  if (!topic || !name) notFound();

  const articles = getArticlesBySubtopic(slug, name);
  const desc =
    SUBTOPIC_DESCRIPTIONS[`${slug}|${name}`] || `Pieces on ${name}.`;
  const siblings = getSubtopics(slug).filter((s) => s.slug !== subtopic);

  return (
    <div className="wrap pt-10 pb-16">
      <p className="font-semibold text-[13px] text-[var(--mute)] m-0 mb-3 flex flex-wrap gap-1.5">
        <Link href="/topics" className="text-[var(--acc)] hover:underline">
          Topics
        </Link>
        <span>/</span>
        <Link href={`/topics/${slug}`} className="text-[var(--acc)] hover:underline">
          {topic.name}
        </Link>
      </p>
      <div className="border-t-[5px] border-[var(--ink)] pt-[18px] mb-6">
        <h1 className="font-serif font-bold text-[clamp(34px,4.2vw,48px)] leading-[1.08] m-0 mb-3">
          {name}
        </h1>
        <p className="text-lg text-[var(--mute)] max-w-[66ch] m-0">
          {desc}{" "}
          <span className="text-[var(--ink)] font-semibold">
            {articles.length} pieces
          </span>
        </p>
      </div>

      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} variant="row" />
      ))}

      {siblings.length > 0 && (
        <section className="pt-12">
          <h2 className="font-serif font-bold text-2xl m-0 mb-4">
            More in {topic.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {siblings.map((s) => (
              <Link
                key={s.slug}
                href={`/topics/${slug}/${s.slug}`}
                className="border-2 border-[var(--ink)] p-5 hover:border-[var(--blue)]"
              >
                <h3 className="font-serif font-bold text-xl m-0 mb-1">{s.name}</h3>
                <p className="m-0 text-sm text-[var(--mute)]">{s.count} pieces</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
