import { ArticleCard } from "./ArticleCard";
import { PageHeader } from "./PageHeader";
import { getArticlesByFormat } from "@/lib/content";

type Props = {
  format: string;
  title: string;
  description: string;
  tip?: number;
};

export function FormatListing({ format, title, description, tip = 2 }: Props) {
  const articles = getArticlesByFormat(format);

  return (
    <>
      <PageHeader title={title} description={description} tip={tip} bordered />
      <div className="wrap pb-16">
        {articles.length === 0 ? (
          <p className="text-[var(--mute)] text-lg py-7">No pieces in this format yet.</p>
        ) : (
          articles.map((a) => <ArticleCard key={a.id} article={a} variant="row" />)
        )}
      </div>
    </>
  );
}
