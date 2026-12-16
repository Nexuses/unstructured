import { addContact } from "@/lib/cms/store";
import { sendMail } from "@/lib/integrations/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!rateLimit(`contact:${clientIp(request)}`, 6, 60 * 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many messages. Try again later." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { name?: string; email?: string; message?: string; company?: string } | null;
  if (body?.company) return Response.json({ ok: true });
  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim();
  const message = String(body?.message || "").trim();
  if (!name || !email || !message) return Response.json({ ok: false, error: "Name, email, and message are required." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  await addContact({ name, email, message });
  const mailed = await sendMail({
    to: process.env.CONTACT_TO || process.env.ADMIN_EMAIL || "",
    subject: `Contact form: ${name}`,
    text: `${name} <${email}>\n\n${message}`,
  });
  return Response.json({
    ok: true,
    email: mailed.ok ? "sent" : mailed.error,
    message: "Thanks — we’ll get back to you.",
  });
}
