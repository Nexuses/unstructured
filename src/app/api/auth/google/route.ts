import { randomBytes } from "node:crypto";

function redirectWith(location: string, cookies: string[] = []) {
  const headers = new Headers({ Location: location });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function stateCookie(value: string, maxAge: number, secure: boolean) {
  const parts = [
    `unstructured_oauth_state=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const secure = origin.startsWith("https:");
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();
  if (clientId) {
    const state = randomBytes(24).toString("base64url");
    const redirectUri = `${origin}/api/auth/google/callback`;
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", state);
    url.searchParams.set("prompt", "select_account");
    return redirectWith(url.toString(), [stateCookie(state, 600, secure)]);
  }

  const demo =
    process.env.AUTH_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_AUTH_DEMO_MODE === "true";
  if (demo) return Response.redirect(new URL("/?auth=google-demo", request.url));
  return Response.redirect(new URL("/?auth=google-unavailable", request.url));
}
