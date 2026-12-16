import { ArticleCard } from "./ArticleCard";
import { PageHeader } from "./PageHeader";
import { getArticlesByAudience } from "@/lib/content";
import type { AudienceCode } from "@/lib/types";

type Props = {
  code: AudienceCode;
  title: string;
  description: string;
};

export function AudienceListing({ code, title, description }: Props) {
  const articles = getArticlesByAudience(code);

  return (
    <>
      <PageHeader title={title} description={description} tip={0} bordered />
      <div className="wrap pb-16">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} variant="row" />
        ))}
      </div>
    </>
  );
}
