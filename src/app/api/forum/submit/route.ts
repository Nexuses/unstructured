import { addForumSubmission, getStore } from "@/lib/cms/store";
import { sendMail } from "@/lib/integrations/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { spamFlags, verifyTurnstile } from "@/lib/spam";

const TYPES = new Set(["Question", "Feedback", "Suggestion"]);

export async function POST(request: Request) {
  const ip = clientIp(request);
  const maxPerHour = Number(process.env.FORUM_MAX_POSTS_PER_HOUR || 3);
  if (!rateLimit(`forum:${ip}`, Math.max(maxPerHour, 5), 60 * 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many posts from this network. Try again in a little while." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  if (body.company || body.website) return Response.json({ ok: true, message: "Thank you." });
  const human = await verifyTurnstile(body.turnstileToken || body["cf-turnstile-response"], ip);
  if (!human.ok) {
    return Response.json({ ok: false, error: human.error }, { status: 400 });
  }
  const type = TYPES.has(body.type) ? (body.type as "Question" | "Feedback" | "Suggestion") : null;
  const topic = String(body.topic || "");
  const role = String(body.role || "");
  const email = String(body.email || "").trim().toLowerCase();
  const text = String(body.text || "").trim();
  if (!type || !topic || !role || !email || !text) {
    return Response.json({ ok: false, error: "Please complete the required fields." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  if (text.length > 1200) return Response.json({ ok: false, error: "Posts can be up to 1,200 characters." }, { status: 400 });
  if (!rateLimit(`forum-email:${email}`, maxPerHour, 60 * 60 * 1000)) {
    return Response.json({ ok: false, error: "That email has sent several posts recently." }, { status: 429 });
  }
  const flags = spamFlags(text);
  const item = await addForumSubmission({
    type,
    topic,
    role,
    firstName: String(body.firstName || "").slice(0, 80),
    city: String(body.city || "").slice(0, 80),
    email,
    text,
    flagged: flags.flagged,
    flagReasons: flags.reasons,
  });
  const confirmation = await sendMail({
    to: email,
    subject: "We received your Forum post",
    text: "Thank you. Your post will appear on Unstructured after the team has reviewed it. Nothing is published before then.",
  });
  const store = await getStore();
  const notify = process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  if (store.settings.forumDigest === "instant" && notify) {
    await sendMail({
      to: notify,
      subject: `Forum ${item.type.toLowerCase()} waiting for review`,
      text: `${item.firstName || "A reader"} (${item.role}, ${item.city || "city not given"})\n\n${item.text}`,
    });
  }
  return Response.json({
    ok: true,
    id: item.id,
    flagged: item.flagged,
    email: confirmation.ok ? "sent" : confirmation.error,
    message: "Thank you. Your post will appear once our team has reviewed it.",
  });
}
