import { readFile } from "node:fs/promises";
import path from "node:path";
import { addSubscriber } from "@/lib/cms/store";
import { subscribeToMailchimp } from "@/lib/integrations/mailchimp";
import { clientIp, rateLimit } from "@/lib/rate-limit";

async function alreadyOnFile(email: string) {
  try {
    const raw = await readFile(path.join(process.cwd(), "data", "cms", "subscribers.json"), "utf8");
    const list = JSON.parse(raw) as { email?: string }[];
    return Array.isArray(list) && list.some((item) => item.email === email);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!rateLimit(`news:${clientIp(request)}`, 8, 60 * 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many signups from this network. Try again later." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { email?: string; source?: string; role?: string; company?: string } | null;
  if (body?.company) return Response.json({ ok: true });
  const email = String(body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  if (await alreadyOnFile(email)) {
    return Response.json({ ok: true, already: true, message: "You’re already subscribed." });
  }
  await addSubscriber({ email, source: body?.source || "website", role: body?.role, status: "pending" });
  const mailchimp = await subscribeToMailchimp({ email, source: body?.source, role: body?.role });
  if (mailchimp.ok && mailchimp.data?.already) {
    return Response.json({
      ok: true,
      already: true,
      mailchimp: true,
      message: "You’re already subscribed.",
    });
  }
  if (!mailchimp.ok && mailchimp.error === "Not configured") {
    return Response.json({
      ok: true,
      mailchimp: false,
      message: "You’re on the list. Mailchimp isn’t configured yet, so this signup is stored on the site.",
    });
  }
  if (!mailchimp.ok) return Response.json({ ok: false, error: mailchimp.error }, { status: 502 });
  return Response.json({
    ok: true,
    mailchimp: true,
    message: "Check your inbox to confirm. We use double opt-in.",
  });
}
