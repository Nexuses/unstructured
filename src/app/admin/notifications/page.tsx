import { NotificationsAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function NotificationsAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <NotificationsAdmin pushes={store.pushes} />;
}
