import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { deleteNewsletter, getStore, saveNewsletter, setCurrentNewsletter } from "@/lib/cms/store";
import type { NewsletterIssue } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, newsletter: store.newsletter });
}

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<NewsletterIssue> & { action?: string };
  if (body.action === "current" && body.slug) {
    const result = await setCurrentNewsletter(String(body.slug));
    if (result.ok) refreshPublic();
    return Response.json(result, { status: result.ok ? 200 : result.status });
  }
  const result = await saveNewsletter(body);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<NewsletterIssue>;
  if (!body.slug) return Response.json({ ok: false, error: "slug is required" }, { status: 400 });
  const result = await saveNewsletter(body);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function DELETE(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const slug =
    new URL(request.url).searchParams.get("slug") ||
    String(((await readJson(request).catch(() => ({}))) as { slug?: string }).slug || "");
  if (!slug) return Response.json({ ok: false, error: "slug is required" }, { status: 400 });
  await deleteNewsletter(slug);
  refreshPublic();
  return Response.json({ ok: true });
}
