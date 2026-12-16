import { ForumAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function ForumAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <ForumAdmin posts={store.forum} articles={store.articles} />;
}
