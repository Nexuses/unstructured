import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";
import { Illustration } from "@/components/ui/Illustration";
import {
  articleHref,
  getArticle,
  getCurrentNewsletter,
  getNewsletterIssues,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Each month, our most in-depth pieces on one theme, sent to your inbox.",
};

export default function NewsletterPage() {
  const current = getCurrentNewsletter();
  const past = getNewsletterIssues().filter((i) => !i.current);
  const lead = current.ids[0] ? getArticle(current.ids[0]) : undefined;
  const others = current.ids
    .slice(1, 3)
    .map((id) => getArticle(id))
    .filter(Boolean);

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Each month, our most in-depth pieces on one theme, sent to your inbox."
        tip={5}
        bordered
      >
        <div className="mt-5 max-w-md">
          <NewsletterSignup />
        </div>
      </PageHeader>

      <section className="wrap py-10">
        <h2 className="font-serif font-bold text-3xl m-0 mb-6">This Month&apos;s Issue</h2>
        <div className="grid grid-cols-1 md:grid-cols-[250px_minmax(0,1fr)] gap-8 bg-[var(--soft)] p-6 sm:p-8">
          <Link href={`/newsletter/${current.slug}`}>
            <Illustration seed={current.img} className="!mb-0" alt="" />
          </Link>
          <div>
            <p className="font-bold text-[13px] uppercase tracking-[0.07em] text-[var(--mute)] m-0 mb-1">
              {current.month}
            </p>
            <h3 className="font-serif font-bold text-[clamp(28px,3vw,40px)] m-0 mb-3">
              {current.title.join(" ")}
            </h3>
            {current.note && (
              <p className="text-[var(--mute)] m-0 mb-4 max-w-[60ch]">{current.note}</p>
            )}
            {lead && (
              <p className="m-0 mb-2">
                <span className="font-bold text-[11.5px] uppercase tracking-[0.07em] text-[var(--acc)]">
                  The Big Idea ·{" "}
                </span>
                <Link href={articleHref(lead.id)} className="font-serif font-semibold text-xl hover:underline">
                  {lead.t}
                </Link>
              </p>
            )}
            <Link
              href={`/newsletter/${current.slug}`}
              className="inline-block mt-4 text-sm font-bold text-[var(--acc)] after:content-['_\2192']"
            >
              Read the current issue
            </Link>
          </div>
        </div>

        {others.length > 0 && (
          <div className="mt-8">
            <h3 className="font-serif font-bold text-2xl m-0 mb-2">Also in This Issue</h3>
            {others.map((a) => (
              <article key={a!.id} className="py-4 border-b border-[var(--line)]">
                <Link href={articleHref(a!.id)} className="font-serif font-semibold text-[22px] hover:underline">
                  {a!.t}
                </Link>
                <p className="text-[var(--mute)] m-0 mt-1">{a!.d}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="wrap pb-16">
        <h2 className="font-serif font-bold text-3xl m-0 mb-6">Past Issues</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {past.map((issue) => (
            <Link key={issue.slug} href={`/newsletter/${issue.slug}`} className="block group">
              <Illustration seed={issue.img} className="!mb-0" alt="" />
              <span className="block font-semibold mt-3 group-hover:text-[var(--acc)]">
                {issue.month}
              </span>
              <span className="block font-serif font-bold text-lg">
                {issue.title.join(" ")}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
