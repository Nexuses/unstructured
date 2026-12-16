"use client";

import { ArticleCard } from "@/components/ui/ArticleCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/lib/auth";
import { getArticle } from "@/lib/content";

export function MyLibraryClient() {
  const { user, ready, toggleSaveArticle } = useAuth();

  if (!ready) {
    return <div className="wrap py-16 text-[var(--mute)]">Loading…</div>;
  }

  if (!user) {
    return (
      <>
        <PageHeader
          title="My Library"
          description="Saved articles appear here once you sign in. They sync across devices."
          tip={8}
          bordered
        />
        <div className="wrap pb-16 max-w-lg py-6">
          <p className="text-lg text-[var(--mute)] m-0 mb-5">
            Sign in to save pieces and pick them up on any device.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.dispatchEvent(new CustomEvent("unstructured:signin"))}
          >
            Sign in
          </button>
        </div>
      </>
    );
  }

  const articles = user.savedArticleIds
    .map((id) => getArticle(id))
    .filter(Boolean);

  return (
    <>
      <PageHeader
        title="My Library"
        description={`Hi ${user.firstName} — articles you’ve saved, most recently first.`}
        tip={8}
        bordered
      />
      <div className="wrap pb-16">
        {articles.length === 0 ? (
          <p className="text-[var(--mute)] text-lg py-8 m-0">
            Nothing saved yet. Open any article and tap <b className="text-[var(--ink)]">Save</b>.
          </p>
        ) : (
          articles.map((a) => (
            <div key={a!.id} className="relative">
              <ArticleCard article={a!} variant="row" />
              <button
                type="button"
                className="absolute right-0 top-6 text-[13px] font-semibold text-[var(--acc)] hover:underline"
                onClick={() => toggleSaveArticle(a!.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}
