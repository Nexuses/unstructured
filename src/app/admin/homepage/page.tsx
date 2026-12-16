import { HomepageAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function HomepageAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <HomepageAdmin homepage={store.homepage} articles={store.articles} forum={store.forum} />;
}
