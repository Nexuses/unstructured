import { getSession, type AdminSession } from "@/lib/admin-auth";
import { revalidateCms } from "@/lib/revalidate-cms";

export async function requireApiSession(): Promise<AdminSession | Response> {
  try {
    const session = await getSession();
    if (!session) return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    return session;
  } catch {
    return Response.json({ ok: false, error: "Not configured" }, { status: 500 });
  }
}

export function isDenied(result: AdminSession | Response): result is Response {
  return result instanceof Response;
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (!text) return {};
  const data = JSON.parse(text) as unknown;
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return data as Record<string, unknown>;
}

export function refreshPublic() {
  try {
    revalidateCms();
  } catch {
    // Static generation has no request store yet.
  }
}
