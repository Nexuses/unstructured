import { isDenied, readJson, requireApiSession } from "@/lib/admin-api";
import { draftEditorialBoxes } from "@/lib/integrations/ai-draft";

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  const result = await draftEditorialBoxes({
    title: String(body.title || ""),
    dek: String(body.dek || body.d || ""),
    body: String(body.body || body.bodyHtml || ""),
  });
  return Response.json(result, { status: result.ok ? 200 : result.error === "Not configured" ? 200 : 502 });
}
