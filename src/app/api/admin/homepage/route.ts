import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { getStore, saveHomepage } from "@/lib/cms/store";
import { defaultHomepage } from "@/lib/cms/store";
import type { HomepageConfig } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, homepage: store.homepage, articles: store.articles, forum: store.forum });
}

export async function POST(request: Request) {
  return PATCH(request);
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<HomepageConfig>;
  const result = await saveHomepage(body);
  if (result.ok) refreshPublic();
  return Response.json(result);
}

export async function DELETE() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  const result = await saveHomepage(defaultHomepage(store.articles));
  if (result.ok) refreshPublic();
  return Response.json(result);
}
