import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { getStore, saveForumItem } from "@/lib/cms/store";
import { sendMail } from "@/lib/integrations/email";
import type { ForumSubmission } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, forum: store.forum });
}

export async function POST(request: Request) {
  return PATCH(request);
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = (await readJson(request)) as Partial<ForumSubmission> & { id?: string };
  if (!body.id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  const before = (await getStore()).forum.find((item) => item.id === body.id);
  const result = await saveForumItem({ ...body, id: body.id });
  if (!result.ok) return Response.json(result, { status: result.status });
  refreshPublic();
  let email: { ok: boolean; error?: string } | null = null;
  const becameAnswered =
    result.item.status === "published" &&
    result.item.answer &&
    result.item.email &&
    (before?.answer !== result.item.answer || before?.status !== "published");
  if (becameAnswered) {
    email = await sendMail({
      to: result.item.email,
      subject: "The Unstructured team replied",
      text: `Hello ${result.item.firstName || ""},\n\n${result.item.answer}\n\n— Unstructured`,
    });
  }
  return Response.json({ ...result, email });
}

export async function DELETE(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const id = new URL(request.url).searchParams.get("id") || String(((await readJson(request).catch(() => ({}))) as { id?: string }).id || "");
  if (!id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  const result = await saveForumItem({ id, status: "rejected" });
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
