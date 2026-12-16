import { NewsletterAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function NewsletterAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <NewsletterAdmin issues={store.newsletter} articles={store.articles} />;
}
