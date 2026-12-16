import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleAdmin";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const store = await getStore();
  const article = store.articles.find((item) => item.id === id);
  if (!article) notFound();
  return <ArticleEditor article={article} authors={store.authors} media={store.media} />;
}
