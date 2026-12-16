import Link from "next/link";
import { ReadingChecklist } from "@/components/article/ReadingChecklist";
import type { Article } from "@/lib/types";

function sanitizeHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function ArticleStory({ article }: { article: Article }) {
  const brief = (article.inBrief || []).map((item) => item.trim()).filter(Boolean);
  const means = article.whatThisMeans;
  const hasMeans = Boolean(
    means && (means.parents.length || means.teachers.length || means.leaders.length),
  );
  const sources = (article.sources || []).filter((source) => source.title || source.url);
  const reading = article.readingListItems?.length
    ? article.readingListItems
    : (article.readingItems || []).map((item) => ({
        id: item.id,
        title: item.headline,
        note: item.description,
        href: item.url,
      }));

  return (
    <div className="wrap max-w-[680px] mx-auto font-serif text-[20px] leading-[1.7]">
      <aside className="bg-[var(--soft)] border border-[var(--line)] p-5 sm:p-6 mb-8 font-sans rounded-lg">
        <h2 className="font-sans font-medium text-[13px] m-0 mb-3.5 text-[var(--acc)]">In Brief</h2>
        {brief.length > 0 ? (
          <dl className="m-0">
            {["The worry", "What the research says", "What to do"].map((label, index) =>
              brief[index] ? (
                <div key={label}>
                  <dt className="font-bold text-[15px]">{label}</dt>
                  <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">{brief[index]}</dd>
                </div>
              ) : null,
            )}
            {brief.length > 3 &&
              brief.slice(3).map((item) => (
                <dd key={item} className="m-0.5 mb-3.5 text-[15.5px]">
                  {item}
                </dd>
              ))}
          </dl>
        ) : (
          <dl className="m-0">
            <dt className="font-bold text-[15px]">The worry</dt>
            <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">
              What should I actually do about this, without waiting for a perfect answer?
            </dd>
            <dt className="font-bold text-[15px]">What the research says</dt>
            <dd className="m-0.5 mb-3.5 text-[15.5px] leading-normal">{article.d}</dd>
            <dt className="font-bold text-[15px]">What to do</dt>
            <dd className="m-0.5 text-[15.5px] leading-normal">
              Start with one change you can keep for two weeks, then review.
            </dd>
          </dl>
        )}
      </aside>

      {article.bodyHtml ? (
        <div className="cms-body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.bodyHtml) }} />
      ) : article.body ? (
        article.body.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="m-0 mb-[1.15em]">
            {paragraph}
          </p>
        ))
      ) : (
        <>
          <p className="m-0 mb-[1.15em]">
            This is a working article template for Unstructured. Full body copy, embeds, charts and pull quotes
            will load from the CMS. Until then, the standfirst and brief boxes above carry the core idea.
          </p>
          <h2 className="font-serif font-bold text-[25px] leading-tight mt-[1.6em] mb-2">Why this matters now</h2>
          <p className="m-0 mb-[1.15em]">
            Indian parents, teachers and school leaders are making decisions under pressure—screens, exams,
            tuition, language, and classroom size. Clear research in plain language should sit beside those
            decisions, not in a journal paywall.
          </p>
          <blockquote className="font-serif italic font-normal text-[26px] leading-snug border-l-2 border-[var(--ink)] pl-5 py-1 my-[1.6em] m-0">
            “The useful question is rarely how many minutes. It is what the screen replaces, and who is beside the
            child.”
          </blockquote>
          <p className="m-0 mb-[1.15em]">
            Editors will review every AI-drafted “In Brief” and “What this means for you” box before publish.
            Nothing goes live without that human gate.
          </p>
        </>
      )}

      {reading.length > 0 && <ReadingChecklist articleId={article.id} items={reading} />}

      <aside className="bg-[var(--soft)] border border-[var(--line)] p-5 sm:p-6 my-8 font-sans rounded-lg">
        <h2 className="m-0 mb-4 text-[var(--ink)] font-serif font-bold text-[24px] tracking-[-0.02em]">
          What this means for you
        </h2>
        {hasMeans && means ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {(
              [
                ["For parents", means.parents],
                ["For teachers", means.teachers],
                ["For school leaders", means.leaders],
              ] as const
            ).map(([label, items]) => (
              <div key={label}>
                <h3 className="text-[13px] m-0 mb-1.5 text-[var(--acc)] font-medium">{label}</h3>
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {(
              [
                ["For parents", ["Agree one household rule you can keep.", "Watch together when you can.", "Protect the hour before bed."]],
                ["For teachers", ["Separate school apps from entertainment screens.", "Share the why with families.", "Keep phones out of focus time."]],
                ["For school leaders", ["Write a clear device policy.", "Ask vendors about consent.", "Train staff before rollout."]],
              ] as const
            ).map(([label, items]) => (
              <div key={label}>
                <h3 className="text-[13px] m-0 mb-1.5 text-[var(--acc)] font-medium">{label}</h3>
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
        )}
      </aside>

      <div className="font-sans text-sm leading-normal text-[var(--mute)] border-t border-[var(--line)] pt-3.5 mt-8">
        {sources.length > 0 ? (
          <p className="m-0 mb-2">
            <b className="text-[var(--ink)]">Sources: </b>
            {sources.map((source, index) => (
              <span key={`${source.title}-${source.url}`}>
                {index > 0 ? "; " : ""}
                {source.url ? (
                  <Link href={source.url} className="underline hover:text-[var(--acc)]">
                    {source.title || source.url}
                  </Link>
                ) : (
                  source.title
                )}
              </span>
            ))}
          </p>
        ) : (
          <p className="m-0 mb-2">
            <b className="text-[var(--ink)]">Sources:</b> Linked research will appear here for research-based pieces.
          </p>
        )}
        <p className="m-0">
          <b className="text-[var(--ink)]">{article.by}</b>
          {article.authorRole ? ` · ${article.authorRole}` : ""}
          {article.authorBio ? ` — ${article.authorBio}` : " writes for Unstructured."}
        </p>
      </div>
    </div>
  );
}
