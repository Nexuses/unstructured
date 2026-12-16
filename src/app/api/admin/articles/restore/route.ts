import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { restoreRevision } from "@/lib/cms/store";

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  if (typeof body.id !== "string" || typeof body.revisionId !== "string") {
    return Response.json({ ok: false, error: "id and revisionId are required" }, { status: 400 });
  }
  const result = await restoreRevision(session.email, body.id, body.revisionId);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
