import { addReaderToken, consumeReaderToken } from "@/lib/cms/store";
import { sendMail } from "@/lib/integrations/email";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; token?: string } | null;
  const token = String(body?.token || "");
  const email = String(body?.email || "").trim().toLowerCase();
  if (token) {
    const found = await consumeReaderToken(token, "verify");
    if (!found) return Response.json({ ok: false, error: "That verification link is invalid or already used." }, { status: 400 });
    return Response.json({ ok: true, email: found.email, message: "Email verified." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  const created = await addReaderToken(email, "verify");
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "";
  const mailed = await sendMail({
    to: email,
    subject: "Confirm your Unstructured email",
    text: `Confirm your email: ${origin}/api/auth/verify?token=${created.token}`,
  });
  return Response.json({
    ok: true,
    delivered: mailed.ok,
    error: mailed.ok ? undefined : mailed.error,
    message: mailed.ok ? "Confirmation email sent." : "Verification token created. Email is not configured.",
  });
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  const browser = (request.headers.get("accept") || "").includes("text/html");
  const back = (verified: "0" | "1", email?: string) => {
    const url = new URL("/", request.url);
    url.searchParams.set("verified", verified);
    if (email) url.searchParams.set("email", email);
    return Response.redirect(url);
  };
  if (!token) {
    if (browser) return back("0");
    return Response.json({ ok: false, error: "Missing token." }, { status: 400 });
  }
  const found = await consumeReaderToken(token, "verify");
  if (!found) {
    if (browser) return back("0");
    return Response.json({ ok: false, error: "That verification link is invalid or already used." }, { status: 400 });
  }
  if (browser) return back("1", found.email);
  return Response.json({ ok: true, email: found.email, message: "Email verified." });
}
