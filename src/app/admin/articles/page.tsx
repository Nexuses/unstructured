import { ArticleTable } from "@/components/admin/ArticleAdmin";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function AdminArticlesPage() {
  await requireAdmin();
  const store = await getStore();
  return <ArticleTable articles={store.articles} />;
}
