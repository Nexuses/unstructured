import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { deleteMedia, getStore, saveMedia } from "@/lib/cms/store";
import type { MediaAsset } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, media: store.media });
}

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const result = await saveMedia((await readJson(request)) as Partial<MediaAsset>);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<MediaAsset>;
  if (!body.id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  const result = await saveMedia(body);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function DELETE(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const id =
    new URL(request.url).searchParams.get("id") ||
    String(((await readJson(request).catch(() => ({}))) as { id?: string }).id || "");
  if (!id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  await deleteMedia(id);
  refreshPublic();
  return Response.json({ ok: true });
}
