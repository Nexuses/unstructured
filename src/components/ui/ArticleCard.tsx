import Link from "next/link";
import {
  articleHref,
  audienceHref,
  audienceLabel,
  formatDate,
  formatHref,
  topicHref,
  topicName,
} from "@/lib/content";
import type { Article } from "@/lib/types";
import { Illustration } from "./Illustration";

type Props = {
  article: Article;
  variant?: "card" | "row" | "compact" | "lead" | "side";
  showDek?: boolean;
};

export function ArticleCard({
  article,
  variant = "card",
  showDek = true,
}: Props) {
  const topic = topicName(article.tp);
  const audience = audienceLabel(article.au);
  const fmtLink = formatHref(article.f);

  if (variant === "row") {
    return (
      <article className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_200px] gap-5 sm:gap-8 py-8 border-b border-[var(--line)] items-start">
        <div className="min-w-0 order-1">
          <Labels article={article} topic={topic} fmtLink={fmtLink} />
          <h3 className="font-serif font-bold text-[22px] sm:text-[26px] leading-[1.2] m-0 mb-2 tracking-[-0.025em] text-balance">
            <Link href={articleHref(article.id)} className="hover:underline underline-offset-[3px]">
              {article.t}
            </Link>
          </h3>
          {showDek && (
            <p className="hidden sm:block text-[16px] leading-[1.5] text-[var(--mute)] m-0 mb-3 max-w-[62ch]">
              {article.d}
            </p>
          )}
          <Byline article={article} audience={audience} />
        </div>
        <Link
          href={articleHref(article.id)}
          className="block order-2 aspect-[16/10] overflow-hidden rounded"
          tabIndex={-1}
          aria-hidden
        >
          <Illustration seed={article.img} className="!mb-0 !aspect-auto h-full w-full" alt="" />
        </Link>
      </article>
    );
  }

  if (variant === "lead") {
    return (
      <article className="lead min-w-0">
        <Link
          href={articleHref(article.id)}
          className="block mb-5 overflow-hidden rounded"
          tabIndex={-1}
          aria-hidden
        >
          <Illustration
            seed={article.img}
            className="!mb-0 aspect-[16/9]"
            alt=""
            priority
          />
        </Link>
        <Labels article={article} topic={topic} fmtLink={fmtLink} />
        <h2 className="font-serif font-bold text-[clamp(32px,4vw,48px)] leading-[1.1] m-0 mb-3 tracking-[-0.035em] text-balance">
          <Link href={articleHref(article.id)} className="hover:underline underline-offset-4">
            {article.t}
          </Link>
        </h2>
        <p className="text-[18px] leading-[1.5] text-[var(--mute)] max-w-[36em] m-0 mb-4">
          {article.d}
        </p>
        <Byline article={article} audience={audience} />
      </article>
    );
  }

  if (variant === "side" || variant === "compact") {
    return (
      <article className="min-w-0 py-5 border-b border-[var(--line)] last:border-0 last:pb-0 first:pt-0">
        <Labels article={article} topic={topic} fmtLink={fmtLink} />
        <h3 className="font-serif font-bold text-[18px] md:text-[20px] leading-[1.25] m-0 mb-2 tracking-[-0.02em]">
          <Link href={articleHref(article.id)} className="hover:underline underline-offset-[3px]">
            {article.t}
          </Link>
        </h3>
        <Byline article={article} audience={audience} />
      </article>
    );
  }

  return (
    <article className="card min-w-0 flex flex-col h-full">
      <Link
        href={articleHref(article.id)}
        className="block overflow-hidden rounded mb-0"
        tabIndex={-1}
        aria-hidden
      >
        <Illustration seed={article.img} alt="" />
      </Link>
      <Labels article={article} topic={topic} fmtLink={fmtLink} />
      <h3 className="font-serif font-bold text-[18px] md:text-[20px] leading-[1.25] m-0 mb-2 tracking-[-0.02em] text-balance">
        <Link href={articleHref(article.id)} className="hover:underline underline-offset-[3px]">
          {article.t}
        </Link>
      </h3>
      {showDek && (
        <p className="text-[15px] leading-[1.5] text-[var(--mute)] m-0 mb-3 line-clamp-3 flex-1">
          {article.d}
        </p>
      )}
      <div className="mt-auto">
        <Byline article={article} audience={audience} />
      </div>
    </article>
  );
}

function Labels({
  article,
  topic,
  fmtLink,
}: {
  article: Article;
  topic: string;
  fmtLink?: string;
}) {
  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-y-1.5">
      <Link href={topicHref(article.tp)} className="lbl hover:underline underline-offset-[3px]">
        {topic}
      </Link>
      {article.f &&
        (fmtLink ? (
          <Link
            href={fmtLink}
            className="fmt hover:underline hover:text-[var(--acc)] underline-offset-[3px]"
          >
            {article.f}
          </Link>
        ) : (
          <span className="fmt">{article.f}</span>
        ))}
    </div>
  );
}

function Byline({
  article,
  audience,
}: {
  article: Article;
  audience: string;
}) {
  return (
    <p className="text-[13px] leading-snug text-[var(--mute)] m-0">
      <span className="text-[var(--ink)] font-medium">{article.by}</span>
      <span className="mx-1.5">·</span>
      {formatDate(article.dt)}
      <span className="mx-1.5">·</span>
      <Link
        href={audienceHref(article.au)}
        className="hover:underline hover:text-[var(--acc)] underline-offset-[3px]"
      >
        {audience}
      </Link>
    </p>
  );
}
