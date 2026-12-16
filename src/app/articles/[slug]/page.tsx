import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToGoogleButton } from "@/components/article/AddToGoogleButton";
import { ArticleActions } from "@/components/article/ArticleActions";
import { ReadingListChecklist } from "@/components/article/ReadingListChecklist";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { GetNotificationsPrompt } from "@/components/ui/GetNotificationsPrompt";
import { Illustration } from "@/components/ui/Illustration";
import { getReadingListContent } from "@/data/reading-lists";
import {
  articleHref,
  audienceHref,
  audienceLabel,
  formatDate,
  formatHref,
  getAllArticles,
  getArticle,
  getRelatedArticles,
  slugify,
  subtopicHref,
  topicHref,
  topicName,
} from "@/lib/content";
import type { ReadingListItem } from "@/lib/types";
import "@/lib/cms/store";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

const BRIEF_LABELS = ["The worry", "What the research says", "What to do"];

function sanitizeHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function filled(items: string[] | undefined) {
  return (items || []).map((item) => item.trim()).filter(Boolean);
}

export async function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article" };
  const title = article.seoTitle?.trim() || article.t;
  const description = article.seoDescription?.trim() || article.d;
  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article, 4);
  const fmtLink = formatHref(article.f);
  const topic = topicName(article.tp);
  const authorHref = `/authors/${slugify(article.by)}`;
  const brief = (article.inBrief || []).map((item) => item.trim());
  const hasBrief = brief.some(Boolean);
  const means = article.whatThisMeans
    ? (
        [
          ["For parents", filled(article.whatThisMeans.parents)],
          ["For teachers", filled(article.whatThisMeans.teachers)],
          ["For school leaders", filled(article.whatThisMeans.leaders)],
        ] as const
      ).filter((column) => column[1].length > 0)
    : null;
  const sources = (article.sources || []).filter((source) => source.title || source.url);
  const readingItems: ReadingListItem[] = article.readingItems?.length
    ? article.readingItems
    : (article.readingListItems || []).map((item) => ({
        id: item.id,
        headline: item.title,
        url: item.href || "",
        source: "",
        description: item.note || "",
      }));
  const readingList =
    article.f === "Reading List"
      ? getReadingListContent(article.id, article.d, readingItems)
      : null;

  return (
    <article className="pb-20">
      <header className="wrap pt-10 md:pt-14 pb-6 max-w-[740px] mx-auto">
        <div className="mb-3">
          <Link
            href={topicHref(article.tp)}
            className="inline-block text-[14px] font-medium text-[var(--acc)] hover:underline"
          >
            {topic}
          </Link>
          {article.f &&
            (fmtLink ? (
              <Link
                href={fmtLink}
                className="inline-block text-[14px] font-medium text-[var(--mute)] ml-2.5 hover:underline hover:text-[var(--acc)]"
              >
                {article.f}
              </Link>
            ) : (
              <span className="inline-block text-[14px] font-medium text-[var(--mute)] ml-2.5">
                {article.f}
              </span>
            ))}
        </div>
        <h1 className="font-serif font-bold text-[clamp(34px,5vw,48px)] leading-[1.12] m-0 mb-4 text-balance tracking-[-0.035em]">
          {article.t}
        </h1>
        <p className="text-[20px] leading-[1.45] text-[var(--mute)] m-0 mb-2 font-serif">
          {article.d}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 items-center text-[14px] text-[var(--mute)] mt-6 pt-5 border-t border-[var(--line)]">
          <Link href={authorHref} className="text-[var(--ink)] font-medium hover:underline">
            {article.by}
          </Link>
          <span>{formatDate(article.dt)}</span>
          <span>{article.m} min read</span>
          <Link
            href={audienceHref(article.au)}
            className="hover:underline hover:text-[var(--acc)]"
          >
            {audienceLabel(article.au)}
          </Link>
          <ArticleActions articleId={article.id} title={article.t} />
        </div>
      </header>

      <div className="wrap max-w-[1100px] mx-auto">
        <Illustration
          seed={article.img}
          className="aspect-[2/1] mb-9"
          alt={`Illustration for ${article.t}`}
        />
      </div>

      <div className="wrap max-w-[680px] mx-auto font-serif text-[20px] leading-[1.7]">
        <aside className="bg-[var(--soft)] border border-[var(--line)] p-5 sm:p-6 mb-8 font-sans rounded-lg">
          <h2 className="font-sans font-medium text-[13px] m-0 mb-3.5 text-[var(--acc)]">
            In Brief
          </h2>
          {hasBrief ? (
            <dl className="m-0">
              {BRIEF_LABELS.map((label, index) =>
                brief[index] ? (
                  <div key={label}>
                    <dt className="font-bold text-[15px]">{label}</dt>
                    <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">{brief[index]}</dd>
                  </div>
                ) : null,
              )}
              {brief.slice(BRIEF_LABELS.length).filter(Boolean).map((item) => (
                <dd key={item} className="m-0.5 mb-3.5 text-[15.5px] leading-normal">
                  {item}
                </dd>
              ))}
            </dl>
          ) : (
            <dl className="m-0">
              <dt className="font-bold text-[15px]">The worry</dt>
              <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">
                What should I actually do about this, without waiting for a perfect
                answer?
              </dd>
              <dt className="font-bold text-[15px]">What the research says</dt>
              <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">
                {article.d}
              </dd>
              <dt className="font-bold text-[15px]">What to do</dt>
              <dd className="m-0.5 text-[15.5px] leading-normal">
                Start with one change you can keep for two weeks, then review.
              </dd>
            </dl>
          )}
        </aside>

        {article.bodyHtml ? (
          <div
            className="cms-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.bodyHtml) }}
          />
        ) : article.body ? (
          article.body.split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="m-0 mb-[1.15em]">
              {paragraph}
            </p>
          ))
        ) : (
          <>
            <p className="m-0 mb-[1.15em]">
              This is a working article template for Unstructured. Full body copy,
              embeds, charts and pull quotes will load from the CMS. Until then,
              the standfirst and brief boxes above carry the core idea.
            </p>
            <h2 className="font-serif font-bold text-[25px] leading-tight mt-[1.6em] mb-2">
              Why this matters now
            </h2>
            <p className="m-0 mb-[1.15em]">
              Indian parents, teachers and school leaders are making decisions under
              pressure—screens, exams, tuition, language, and classroom size. Clear
              research in plain language should sit beside those decisions, not in a
              journal paywall.
            </p>
            <blockquote className="font-serif italic font-normal text-[26px] leading-snug border-l-2 border-[var(--ink)] pl-5 py-1 my-[1.6em] m-0">
              “The useful question is rarely how many minutes. It is what the screen
              replaces, and who is beside the child.”
            </blockquote>
            <p className="m-0 mb-[1.15em]">
              Editors will review every AI-drafted “In Brief” and “What this means
              for you” box before publish. Nothing goes live without that human
              gate.
            </p>
          </>
        )}

        {readingList && (
          <>
            {readingList.intro ? (
              <p className="m-0 mb-6">{readingList.intro}</p>
            ) : null}
            <ReadingListChecklist
              articleId={article.id}
              intro={readingList.intro || ""}
              items={readingList.items}
            />
          </>
        )}

        {means && means.length > 0 ? (
          <aside className="bg-[var(--soft)] border border-[var(--line)] p-5 sm:p-6 my-8 font-sans rounded-lg">
            <h2 className="m-0 mb-4 text-[var(--ink)] font-serif font-bold text-[24px] tracking-[-0.02em]">
              What this means for you
            </h2>
            <div
              className={`grid grid-cols-1 gap-5 ${
                means.length > 1 ? "sm:grid-cols-3" : ""
              }`}
            >
              {means.map(([title, items]) => (
                <div key={title}>
                  <h3 className="text-[13px] m-0 mb-1.5 text-[var(--acc)] font-medium">
                    {title}
                  </h3>
                  <ul className="m-0 pl-[18px] text-[15px] leading-normal">
                    {items.map((item) => (
                      <li key={item} className="mb-1.5">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        ) : article.whatThisMeans ? null : (
          <aside className="bg-[var(--soft)] border border-[var(--line)] p-5 sm:p-6 my-8 font-sans rounded-lg">
            <h2 className="m-0 mb-4 text-[var(--ink)] font-serif font-bold text-[24px] tracking-[-0.02em]">
              What this means for you
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {(
                [
                  ["For parents", ["Agree one household rule you can keep.", "Watch together when you can.", "Protect the hour before bed."]],
                  ["For teachers", ["Separate school apps from entertainment screens.", "Share the why with families.", "Keep phones out of focus time."]],
                  ["For school leaders", ["Write a clear device policy.", "Ask vendors about consent.", "Train staff before rollout."]],
                ] as const
              ).map(([title, items]) => (
                <div key={title}>
                  <h3 className="text-[13px] m-0 mb-1.5 text-[var(--acc)] font-medium">
                    {title}
                  </h3>
                  <ul className="m-0 pl-[18px] text-[15px] leading-normal">
                    {items.map((item) => (
                      <li key={item} className="mb-1.5">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        )}

        <div className="font-sans text-sm leading-normal text-[var(--mute)] border-t border-[var(--line)] pt-3.5 mt-8">
          {sources.length > 0 ? (
            <p className="m-0 mb-2">
              <b className="text-[var(--ink)]">Sources: </b>
              {sources.map((source, index) => (
                <span key={`${source.title}-${source.url}`}>
                  {index > 0 ? "; " : ""}
                  {source.url ? (
                    <a
                      href={source.url}
                      className="underline hover:text-[var(--acc)]"
                      target={source.url.startsWith("http") ? "_blank" : undefined}
                      rel={source.url.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {source.title || source.url}
                    </a>
                  ) : (
                    source.title
                  )}
                </span>
              ))}
            </p>
          ) : (
            <p className="m-0 mb-2">
              <b className="text-[var(--ink)]">Sources:</b> Linked research will
              appear here for research-based pieces.
            </p>
          )}
          <p className="m-0">
            <Link href={authorHref} className="text-[var(--ink)] font-bold hover:underline">
              {article.by}
            </Link>
            {article.authorRole ? ` · ${article.authorRole}` : ""}
            {article.authorBio
              ? ` — ${article.authorBio}`
              : ` writes for Unstructured on ${topic.toLowerCase()}.`}
          </p>
        </div>

        <div id="article-end" className="mt-8 flex flex-wrap gap-3 items-center">
          <AddToGoogleButton />
        </div>
        <GetNotificationsPrompt variant="article" />

        <div className="flex flex-wrap gap-2 items-center font-sans text-sm mt-8 pt-[18px] border-t border-[var(--line)]">
          <span className="text-[var(--mute)]">Read more on</span>
          <Link
            href={subtopicHref(article.tp, article.sub)}
            className="border-[1.5px] border-[var(--line)] px-3.5 py-1.5 font-semibold hover:border-[var(--ink)]"
          >
            {article.sub}
          </Link>
          <Link
            href={topicHref(article.tp)}
            className="border-[1.5px] border-[var(--line)] px-3.5 py-1.5 font-semibold hover:border-[var(--ink)]"
          >
            {topic}
          </Link>
        </div>
      </div>

      <section className="wrap pt-14">
        <h2 className="font-serif font-bold text-3xl m-0 mb-7 border-t-[5px] border-[var(--ink)] pt-4">
          Recommended For You
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {related.map((item) => (
            <ArticleCard key={item.id} article={item} showDek={false} />
          ))}
        </div>
        {related.length === 0 && (
          <p className="text-[var(--mute)]">
            <Link href="/latest" className="text-[var(--acc)] font-bold">
              Browse The Latest →
            </Link>
          </p>
        )}
        <p className="sr-only">{articleHref(article.id)}</p>
      </section>
    </article>
  );
}
