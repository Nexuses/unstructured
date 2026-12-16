import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { Illustration } from "@/components/ui/Illustration";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";
import {
  getArticle,
  getNewsletterIssue,
  getNewsletterIssues,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getNewsletterIssues().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const issue = getNewsletterIssue(slug);
  if (!issue) return { title: "Newsletter" };
  return { title: `${issue.month}: ${issue.title.join(" ")}` };
}

export default async function NewsletterIssuePage({ params }: Props) {
  const { slug } = await params;
  const issue = getNewsletterIssue(slug);
  if (!issue) notFound();

  const pieces = issue.ids.map((id) => getArticle(id)).filter(Boolean);
  const [lead, ...rest] = pieces;

  return (
    <div className="wrap pt-10 pb-16">
      <p className="font-semibold text-[13px] text-[var(--mute)] m-0 mb-3">
        <Link href="/newsletter" className="text-[var(--acc)] hover:underline">
          Newsletter
        </Link>
      </p>
      <div
        className="grid grid-cols-1 md:grid-cols-[250px_minmax(0,1fr)] gap-8 p-6 sm:p-8 text-white mb-10"
        style={{ background: issue.bg }}
      >
        <Illustration seed={issue.img} className="!mb-0" alt="" />
        <div>
          <p className="font-bold text-[13px] uppercase tracking-[0.07em] opacity-85 m-0 mb-1">
            {issue.month}
          </p>
          <h1 className="font-serif font-bold text-[clamp(30px,3.4vw,44px)] leading-[1.08] m-0 mb-3">
            {issue.title.join(" ")}
          </h1>
          {issue.note && <p className="m-0 text-white/90 max-w-[60ch]">{issue.note}</p>}
        </div>
      </div>

      {lead && (
        <section className="mb-8">
          <h2 className="font-serif font-bold text-2xl m-0 mb-2">The Big Idea</h2>
          <ArticleCard article={lead!} variant="row" />
        </section>
      )}

      {rest.length > 0 && (
        <section className="mb-10">
          <h2 className="font-serif font-bold text-2xl m-0 mb-2">Also in This Issue</h2>
          {rest.map((a) => (
            <ArticleCard key={a!.id} article={a!} variant="row" />
          ))}
        </section>
      )}

      {pieces.length === 0 && (
        <p className="text-[var(--mute)] mb-10">
          Stories for this issue will appear here once linked in the admin.
        </p>
      )}

      <div className="max-w-md border-t border-[var(--line)] pt-6">
        <p className="font-semibold m-0 mb-3">Get future issues in your inbox</p>
        <NewsletterSignup />
      </div>
    </div>
  );
}
