import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleStory } from "@/components/article/ArticleStory";
import { getArticleByPreviewToken, getStore, toPublicArticle } from "@/lib/cms/store";

export const instant = false;

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const article = await getArticleByPreviewToken(token);
  if (!article) notFound();
  const store = await getStore();
  const publicArticle = toPublicArticle(article, store.authors);

  return (
    <div>
      <p className="bg-[#fff6dd] text-center text-sm py-2 m-0 border-b border-[#e6d39a]">
        Preview · {article.status} · not a public link for search engines
      </p>
      <article className="pb-16">
        <header className="wrap pt-10 pb-6 max-w-[740px] mx-auto">
          <h1 className="font-serif font-bold text-[clamp(34px,5vw,48px)] leading-[1.12] m-0 mb-4">
            {publicArticle.t}
          </h1>
          <p className="text-[20px] leading-[1.45] text-[var(--mute)] m-0 font-serif">{publicArticle.d}</p>
        </header>
        <ArticleStory article={publicArticle} />
      </article>
    </div>
  );
}
