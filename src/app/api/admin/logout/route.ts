import { destroySession } from "@/lib/admin-auth";

export async function POST() {
  await destroySession();
  return Response.json({ ok: true });
}
