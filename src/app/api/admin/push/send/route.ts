import { isDenied, readJson, requireApiSession } from "@/lib/admin-api";
import { getStore, savePush } from "@/lib/cms/store";
import { sendPush } from "@/lib/integrations/push";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, pushes: store.pushes });
}

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  const title = String(body.title || "").trim();
  const text = String(body.body || "").trim();
  const url = String(body.url || "").trim();
  if (!title || !text) return Response.json({ ok: false, error: "Title and message are required." }, { status: 400 });
  const sent = await sendPush({ title, body: text, url });
  const campaign = await savePush({
    title,
    body: text,
    url,
    status: sent.ok ? "sent" : "failed",
    sentAt: sent.ok ? new Date().toISOString() : undefined,
    error: sent.ok ? undefined : sent.error,
  });
  return Response.json(
    { ok: sent.ok, error: sent.ok ? undefined : sent.error, campaign },
    { status: sent.ok ? 200 : sent.error === "Not configured" ? 200 : 502 },
  );
}
