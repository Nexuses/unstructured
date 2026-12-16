import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { getAuthor, getAuthors, slugifyByName } from "@/lib/authors";
import { getArticlesByAuthor } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = new Set<string>();
  for (const author of getAuthors()) {
    slugs.add(author.slug);
    slugs.add(slugifyByName(author.name));
  }
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) return { title: "Author" };
  return {
    title: author.name,
    description: author.bio,
    openGraph: {
      title: author.name,
      description: author.bio,
      type: "profile",
      images: author.photo ? [{ url: author.photo, alt: `Photo of ${author.name}` }] : undefined,
    },
  };
}

function initials(name: string) {
  const letters = name
    .split(/\s+/)
    .filter((word) => /^[A-Z]/.test(word))
    .map((word) => word[0]);
  return (letters.slice(0, 2).join("") || name.slice(0, 1)).toUpperCase();
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) notFound();
  const articles = getArticlesByAuthor(author.name);

  return (
    <article className="pb-16">
      <header className="wrap pt-12 md:pt-16 pb-8 border-b border-[var(--line)]">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {author.photo ? (
            <Image
              src={author.photo}
              alt={`Photo of ${author.name}`}
              width={224}
              height={224}
              className="w-28 h-28 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              className="w-28 h-28 rounded-full bg-[var(--navy)] text-white grid place-items-center font-serif text-3xl font-bold shrink-0"
              aria-hidden
            >
              {initials(author.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="m-0 mb-1 text-[13px] font-medium text-[var(--acc)]">{author.role}</p>
            <h1 className="font-serif font-bold text-[clamp(36px,5vw,52px)] leading-[1.08] tracking-[-0.035em] m-0 mb-4">
              {author.name}
            </h1>
            <p className="m-0 mb-4 max-w-[62ch] text-[18px] leading-relaxed text-[var(--ink)]">
              {author.bio}
            </p>
            {author.links.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2 list-none m-0 p-0 text-sm font-semibold">
                {author.links.map((link) => (
                  <li key={link.href + link.label}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} className="text-[var(--acc)] hover:underline">
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-[var(--acc)] hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </header>
      <section className="wrap pt-8">
        <h2 className="font-serif font-bold text-3xl m-0 mb-2">Stories</h2>
        {articles.length === 0 ? (
          <p className="text-[var(--mute)]">No stories under this byline yet.</p>
        ) : (
          articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="row" />
          ))
        )}
      </section>
    </article>
  );
}
