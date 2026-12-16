import { checkLogin, setSessionCookie } from "@/lib/admin-auth";
import { readJson } from "@/lib/admin-api";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readJson(request);
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const email = String(body.email || "");
  const password = String(body.password || "");
  const result = checkLogin(email, password);
  if (!result.ok) {
    const status = result.error === "Not configured" ? 500 : 401;
    return Response.json({ ok: false, error: result.error }, { status });
  }
  await setSessionCookie(email.trim().toLowerCase());
  return Response.json({ ok: true });
}
