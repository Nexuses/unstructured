import { isDenied, readJson, requireApiSession } from "@/lib/admin-api";
import { acquireLock, releaseLock } from "@/lib/cms/store";

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  if (typeof body.id !== "string") return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  return Response.json(await acquireLock(body.id, session.email));
}

export async function DELETE(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  const id = typeof body.id === "string" ? body.id : new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  await releaseLock(id, session.email);
  return Response.json({ ok: true });
}
