import { enqueue, honeypotTripped, isEmail, readJson, text } from "@/lib/server/inbox";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) {
    return Response.json({ ok: false, error: "We could not read that pitch." }, { status: 400 });
  }
  if (honeypotTripped(body)) return Response.json({ ok: true });

  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const role = text(body.role, 80);
  const headline = text(body.headline, 200);
  const summary = text(body.summary, 4000);
  const clips = text(body.clips, 1000);
  if (!name || !isEmail(email) || !headline || summary.length < 20) {
    return Response.json(
      { ok: false, error: "Add your name, email, a headline and a short pitch." },
      { status: 400 },
    );
  }

  console.log("[pitch]", { name, email, headline });
  enqueue("pitch-queue.json", { kind: "pitch", name, email, role, headline, summary, clips });
  return Response.json({ ok: true });
}
