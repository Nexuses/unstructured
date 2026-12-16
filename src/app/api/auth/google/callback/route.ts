function readCookie(request: Request, name: string) {
  const raw = request.headers.get("cookie") || "";
  const found = raw.split(/; */).find((part) => part.startsWith(`${name}=`));
  if (!found) return "";
  return decodeURIComponent(found.slice(name.length + 1));
}

function cookie(name: string, value: string, maxAge: number, httpOnly: boolean, secure: boolean) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "SameSite=Lax",
  ];
  if (httpOnly) parts.push("HttpOnly");
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function redirectWith(location: string, cookies: string[]) {
  const headers = new Headers({ Location: location });
  for (const item of cookies) headers.append("Set-Cookie", item);
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const secure = origin.startsWith("https:");
  const clearState = cookie("unstructured_oauth_state", "", 0, true, secure);
  const fail = (reason: string) =>
    redirectWith(
      new URL(`/?auth=google-error&reason=${encodeURIComponent(reason)}`, origin).toString(),
      [clearState],
    );

  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const expected = readCookie(request, "unstructured_oauth_state");
  if (!code || !state || !expected || state !== expected) return fail("state");

  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const secret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  if (!clientId || !secret) return fail("config");

  const redirectUri = `${origin}/api/auth/google/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: secret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokenJson = (await tokenRes.json().catch(() => null)) as { access_token?: string } | null;
  if (!tokenRes.ok || !tokenJson?.access_token) return fail("token");

  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  const profile = (await profileRes.json().catch(() => null)) as {
    email?: string;
    given_name?: string;
    name?: string;
    email_verified?: boolean;
  } | null;
  const email = profile?.email?.trim().toLowerCase() || "";
  if (!profileRes.ok || !profile || !email) return fail("profile");

  const handoff = JSON.stringify({
    email,
    firstName: profile.given_name || profile.name?.split(" ")[0] || "Reader",
    emailVerified: profile.email_verified !== false,
    googleLinked: true,
  });
  return redirectWith(new URL("/?auth=google", origin).toString(), [
    clearState,
    cookie("unstructured_google", handoff, 120, false, secure),
  ]);
}
