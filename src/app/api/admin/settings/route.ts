import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { getStore, saveSettings } from "@/lib/cms/store";
import type { AdminSettings } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, settings: store.settings });
}

export async function POST(request: Request) {
  return PATCH(request);
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const result = await saveSettings((await readJson(request)) as Partial<AdminSettings>);
  if (result.ok) refreshPublic();
  return Response.json(result);
}

export async function DELETE() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const result = await saveSettings({ forumDigest: "instant", trendingDays: 7 });
  if (result.ok) refreshPublic();
  return Response.json(result);
}
