import { ChromeAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function ChromeAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <ChromeAdmin chrome={store.chrome} />;
}
