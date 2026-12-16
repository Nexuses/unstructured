import { SettingsAdmin } from "@/components/admin/panels";
import { requireAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function SettingsAdminPage() {
  await requireAdmin();
  const store = await getStore();
  return <SettingsAdmin settings={store.settings} />;
}
