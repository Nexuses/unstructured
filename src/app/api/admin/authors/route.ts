import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { deleteAuthor, getStore, saveAuthor } from "@/lib/cms/store";
import type { Author } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, authors: store.authors });
}

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<Author>;
  const result = await saveAuthor(body);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<Author>;
  if (!body.id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  const result = await saveAuthor(body);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function DELETE(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const payload = await readJson(request).catch(() => ({} as Record<string, unknown>));
  const id = new URL(request.url).searchParams.get("id") || String(payload.id || "");
  if (!id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  await deleteAuthor(id);
  refreshPublic();
  return Response.json({ ok: true });
}
