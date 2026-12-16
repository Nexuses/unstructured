import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import {
  acquireLock,
  deleteArticle,
  getLock,
  getStore,
  releaseLock,
  restoreRevision,
  saveArticle,
  type ArticleWrite,
} from "@/lib/cms/store";

async function sessionOrDeny() {
  const session = await requireApiSession();
  if (isDenied(session)) return { session: null, response: session };
  return { session, response: null };
}

export async function GET(request: Request) {
  const gate = await sessionOrDeny();
  if (gate.response) return gate.response;
  const id = new URL(request.url).searchParams.get("id");
  const store = await getStore();
  if (!id) return Response.json({ ok: true, articles: store.articles });
  const article = store.articles.find((item) => item.id === id);
  if (!article) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  return Response.json({ ok: true, article, lock: await getLock(id) });
}

export async function POST(request: Request) {
  const gate = await sessionOrDeny();
  if (gate.response || !gate.session) return gate.response;
  const body = await readJson(request);
  if (body.action === "lock" && typeof body.id === "string") {
    return Response.json(await acquireLock(body.id, gate.session.email));
  }
  if (body.action === "unlock" && typeof body.id === "string") {
    await releaseLock(body.id, gate.session.email);
    return Response.json({ ok: true });
  }
  if (body.action === "restore" && typeof body.id === "string" && typeof body.revisionId === "string") {
    const result = await restoreRevision(gate.session.email, body.id, body.revisionId);
    if (result.ok) refreshPublic();
    return Response.json(result, { status: result.ok ? 200 : result.status });
  }
  const result = await saveArticle(gate.session.email, body as ArticleWrite);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function PATCH(request: Request) {
  const gate = await sessionOrDeny();
  if (gate.response || !gate.session) return gate.response;
  const body = await readJson(request);
  if (typeof body.id !== "string" || !body.id) {
    return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  }
  const result = await saveArticle(gate.session.email, body as ArticleWrite);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}

export async function DELETE(request: Request) {
  const gate = await sessionOrDeny();
  if (gate.response) return gate.response;
  const url = new URL(request.url);
  let id = url.searchParams.get("id");
  if (!id) {
    try {
      const body = await readJson(request);
      if (typeof body.id === "string") id = body.id;
    } catch {
      id = null;
    }
  }
  if (!id) return Response.json({ ok: false, error: "id is required" }, { status: 400 });
  const result = await deleteArticle(id);
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
