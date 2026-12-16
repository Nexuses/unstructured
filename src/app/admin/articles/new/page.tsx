import { ArticleEditor } from "@/components/admin/ArticleAdmin";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function NewArticlePage() {
  await requireAdmin();
  const store = await getStore();
  return <ArticleEditor article={null} authors={store.authors} media={store.media} />;
}
