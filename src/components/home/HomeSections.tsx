import Link from "next/link";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { GridIcon } from "@/components/ui/GridIcon";
import { Illustration } from "@/components/ui/Illustration";
import {
  articleHref,
  audienceHref,
  audienceLabel,
  getArticle,
  getCurrentNewsletter,
  getExpertTalks,
  getForumHomePosts,
  getHeroArticles,
  getLatestArticles,
  getTopicList,
  getTrendingArticles,
  isHomeSectionHidden,
  topicHref,
  topicName,
  topicPieceCount,
} from "@/lib/content";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";

function Heading({
  href,
  title,
  more,
}: {
  href: string;
  title: string;
  more?: string;
  tip?: number;
  plain?: boolean;
}) {
  return (
    <div className="flex justify-between items-baseline flex-wrap gap-3 gap-x-6 mb-8">
      <Link href={href} className="group min-w-0">
        <h2 className="font-serif font-bold text-[26px] md:text-[32px] leading-[1.15] m-0 tracking-[-0.03em] text-[var(--ink)] group-hover:underline decoration-1 underline-offset-[5px]">
          {title}
        </h2>
      </Link>
      {more && (
        <Link
          href={href}
          className="text-[14px] font-medium text-[var(--acc)] whitespace-nowrap hover:underline underline-offset-4"
        >
          {more}
        </Link>
      )}
    </div>
  );
}

export function LeadStories() {
  if (isHomeSectionHidden("lead")) return null;
  const hero = getHeroArticles();
  if (hero.length === 0) return null;
  const [lead, ...side] = hero;

  return (
    <section className="wrap pt-12 md:pt-16 pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
        <ArticleCard article={lead} variant="lead" />
        <div className="grid gap-0 content-start border-t border-[var(--line)] lg:border-t-0 lg:border-l lg:pl-10 pt-6 lg:pt-0">
          {side.map((a) => (
            <ArticleCard key={a.id} article={a} variant="side" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LatestSection() {
  if (isHomeSectionHidden("latest")) return null;
  const heroIds = getHeroArticles().map((a) => a.id);
  const latest = getLatestArticles(7, heroIds);

  return (
    <section className="wrap sec-pad border-t border-[var(--line)]">
      <Heading href="/latest" title="Latest" more="See all" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 items-stretch">
        {latest.slice(0, 3).map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
        <div className="bg-[var(--soft)] border border-[var(--line)] p-6 flex flex-col gap-3 h-full min-h-[280px] rounded-lg">
          <span className="text-[13px] font-medium text-[var(--acc)]">Newsletter</span>
          <h3 className="font-serif font-bold text-[22px] leading-[1.2] m-0 tracking-[-0.02em]">
            Research you can use, once a month
          </h3>
          <p className="m-0 text-[15px] leading-snug text-[var(--mute)]">
            Our deepest pieces on one theme, sent to your inbox.
          </p>
          <div className="mt-auto pt-4">
            <NewsletterSignup />
          </div>
        </div>
        {latest.slice(3).map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
    </section>
  );
}

export function TrendingSection() {
  if (isHomeSectionHidden("trending")) return null;
  const items = getTrendingArticles(4);

  return (
    <section className="bg-[var(--soft)] sec-pad border-y border-[var(--line)]">
      <div className="wrap">
        <Heading href="/trending" title="Trending" more="See all" />
        <ol className="list-none p-0 m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
          {items.map((a, i) => (
            <li
              key={a.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 pt-1"
            >
              <span className="font-serif font-bold text-[32px] leading-none text-[var(--line)] shrink-0 w-8">
                {i + 1}
              </span>
              <div>
                <Link
                  href={topicHref(a.tp)}
                  className="inline-block text-[13px] font-medium text-[var(--acc)] hover:underline"
                >
                  {topicName(a.tp)}
                </Link>
                <h3 className="font-serif font-bold text-[18px] leading-[1.25] m-0 my-1.5 tracking-[-0.02em]">
                  <Link href={articleHref(a.id)} className="hover:underline">
                    {a.t}
                  </Link>
                </h3>
                <p className="text-[13px] text-[var(--mute)] m-0">
                  {a.by}
                  {" · "}
                  <Link href={audienceHref(a.au)} className="hover:underline">
                    {audienceLabel(a.au)}
                  </Link>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ForumSection() {
  if (isHomeSectionHidden("forum")) return null;
  const posts = getForumHomePosts();

  return (
    <section className="wrap sec-pad">
      <Heading href="/the-forum" title="From the Forum" more="Visit the Forum" />
      <p className="text-[16px] text-[var(--mute)] max-w-[54ch] -mt-4 mb-8 leading-relaxed">
        Readers ask; the Unstructured team answers in public. No peer replies.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((p) => {
          const long = p.q.length > 160;
          const text = long ? p.q.slice(0, 150).trimEnd() + "…" : p.q;
          return (
            <div key={p.id} className="flex flex-col gap-3 border border-[var(--line)] p-5 rounded-lg bg-[var(--bg)]">
              <p className="m-0 text-[15px] leading-relaxed text-[var(--ink)]">{text}</p>
              {long && (
                <Link
                  href={`/the-forum#${p.id}`}
                  className="text-[14px] font-medium text-[var(--acc)] hover:underline"
                >
                  Read more
                </Link>
              )}
              <p className="text-[13px] text-[var(--mute)] m-0 mt-auto pt-2">
                <b className="text-[var(--ink)] font-medium">{p.who}</b>
                {" · "}
                {p.role.includes("Parent")
                  ? "Parent"
                  : p.role.includes("teacher")
                    ? "Teacher"
                    : p.role.includes("leader") || p.role.includes("Principal")
                      ? "School leader"
                      : p.role.split(",")[0]}
              </p>
            </div>
          );
        })}
      </div>
      <div className="mt-8">
        <Link href="/the-forum#ask" className="btn-primary">
          Ask the team a question
        </Link>
      </div>
    </section>
  );
}

export function ExpertTalksSection() {
  if (isHomeSectionHidden("expert")) return null;
  const talks = getExpertTalks(3);

  return (
    <section className="bg-[var(--soft)] sec-pad border-y border-[var(--line)]">
      <div className="wrap">
        <Heading href="/expert-talks" title="Expert Talks" more="More talks" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {talks.map((a) => (
            <article key={a.id} className="flex flex-col gap-4">
              <div className="expert-photo w-[72px] h-[72px] overflow-hidden bg-[var(--bg)]">
                <Illustration seed={a.by} className="!mb-0 !aspect-square h-full" alt="" />
              </div>
              <div>
                <Link
                  href={topicHref(a.tp)}
                  className="text-[13px] font-medium text-[var(--acc)] hover:underline"
                >
                  {topicName(a.tp)}
                </Link>
                <h3 className="font-serif font-bold text-[20px] leading-[1.25] m-0 mt-1.5 mb-2 tracking-[-0.02em]">
                  <Link href={articleHref(a.id)} className="hover:underline">
                    {a.t}
                  </Link>
                </h3>
                <p className="text-[15px] text-[var(--mute)] m-0 mb-3 leading-relaxed">{a.d}</p>
                <Link
                  href={articleHref(a.id)}
                  className="text-[14px] font-medium text-[var(--ink)] hover:text-[var(--acc)]"
                >
                  Read the conversation →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  if (isHomeSectionHidden("newsletter")) return null;
  const issue = getCurrentNewsletter();
  if (!issue) return null;
  const leadId = issue.ids[0];
  const others = issue.ids.slice(1, 3);

  return (
    <section className="wrap sec-pad">
      <div className="border border-[var(--line)] rounded-xl p-6 sm:p-10 md:p-12 bg-[var(--bg)]">
        <div className="flex justify-between items-baseline flex-wrap gap-3 mb-3">
          <h2 className="font-serif font-bold text-[26px] md:text-[32px] m-0 tracking-[-0.03em]">
            Newsletter
          </h2>
          <Link
            href="/newsletter"
            className="text-[14px] font-medium text-[var(--acc)] hover:underline"
          >
            Past issues
          </Link>
        </div>
        <p className="m-0 mb-8 text-[16px] text-[var(--mute)] max-w-[54ch]">
          Each month, our most in-depth pieces on one theme, sent to your inbox.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-8 md:gap-10 items-start">
          <Link href={`/newsletter/${issue.slug}`} className="block max-w-[220px]">
            <Illustration seed={issue.img} className="!mb-0 rounded-md" alt="" />
          </Link>
          <div>
            <p className="text-[13px] font-medium text-[var(--mute)] m-0 mb-1">
              {issue.month}
            </p>
            <h3 className="font-serif font-bold text-[clamp(26px,3vw,36px)] leading-[1.15] m-0 mb-3 tracking-[-0.03em]">
              {issue.title.join(" ")}
            </h3>
            {issue.note && (
              <p className="text-[16px] max-w-[54ch] m-0 mb-4 text-[var(--mute)] leading-relaxed">
                {issue.note}
              </p>
            )}
            {leadId && getArticle(leadId) && (
              <article className="py-4 border-t border-[var(--line)]">
                <p className="text-[13px] font-medium text-[var(--acc)] m-0 mb-1">
                  The Big Idea
                </p>
                <Link
                  href={articleHref(leadId)}
                  className="font-serif font-bold text-[20px] hover:underline tracking-[-0.02em]"
                >
                  {getArticle(leadId)!.t}
                </Link>
              </article>
            )}
            {others.map((id) => {
              const a = getArticle(id);
              if (!a) return null;
              return (
                <article key={id} className="py-4 border-t border-[var(--line)]">
                  <Link
                    href={articleHref(id)}
                    className="font-serif font-bold text-[18px] hover:underline tracking-[-0.02em]"
                  >
                    {a.t}
                  </Link>
                </article>
              );
            })}
            <div className="mt-6 pt-5 border-t border-[var(--line)] max-w-[480px]">
              <p className="m-0 mb-3 text-[14px] font-medium">Get it in your inbox</p>
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TopicsSection() {
  if (isHomeSectionHidden("topics")) return null;
  const topics = getTopicList();

  return (
    <section className="wrap sec-pad pb-20 border-t border-[var(--line)]">
      <Heading href="/topics" title="Topics" more="All topics" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {topics.map((t, i) => (
          <Link
            key={t.slug}
            href={topicHref(t.slug)}
            className="flex flex-col gap-3 p-5 min-h-[260px] border border-[var(--line)] rounded-lg hover:border-[var(--ink)] transition-colors bg-[var(--bg)]"
          >
            <GridIcon tip={t.tipBlock ?? i} className="w-8 h-8" />
            <h3 className="font-serif font-bold text-[20px] leading-[1.2] m-0 tracking-[-0.02em]">
              {t.name}
            </h3>
            <p className="m-0 text-[14px] leading-[1.5] text-[var(--mute)] line-clamp-4">
              {t.description}
            </p>
            <div className="mt-auto flex justify-between items-center gap-2 text-[13px] text-[var(--mute)] pt-2">
              <span>{topicPieceCount(t.slug)} pieces</span>
              <span className="text-[var(--acc)] font-medium">Explore →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
