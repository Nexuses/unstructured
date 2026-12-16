import { addReaderToken, consumeReaderToken } from "@/lib/cms/store";
import { sendMail } from "@/lib/integrations/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; token?: string } | null;
  const resetToken = String(body?.token || "");
  if (resetToken) {
    const found = await consumeReaderToken(resetToken, "reset");
    if (!found) {
      return Response.json({ ok: false, error: "That reset link is invalid or already used." }, { status: 400 });
    }
    return Response.json({
      ok: true,
      email: found.email,
      message: "You can set a new password on this device.",
    });
  }
  if (!rateLimit(`reset:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
    return Response.json({ ok: true, message: "If that email has an account, a reset link is on its way." });
  }
  const email = String(body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  const token = await addReaderToken(email, "reset");
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "";
  const mailed = await sendMail({
    to: email,
    subject: "Reset your Unstructured password",
    text: `Use this link to reset your password: ${origin}/account/settings?reset=${token.token}`,
  });
  return Response.json({
    ok: true,
    delivered: mailed.ok,
    error: mailed.ok ? undefined : mailed.error,
    message: mailed.ok
      ? "If that email has an account, a reset link is on its way."
      : "Reset link created. Email is not configured, so it was not sent.",
  });
}
