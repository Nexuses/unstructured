import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";

type PushSubscriptionRecord = {
  endpoint: string;
  keys?: { p256dh?: string; auth?: string };
  expirationTime?: number | null;
  createdAt: string;
  updatedAt: string;
};

function subscriptionsFile() {
  return path.join(process.cwd(), "data", "cms", "push-subscriptions.json");
}

export async function GET() {
  await connection();
  const days = Number(
    process.env.PUSH_DECLINE_COOLDOWN_DAYS ||
      process.env.NEXT_PUBLIC_PUSH_DECLINE_COOLDOWN_DAYS ||
      30,
  );
  return Response.json({
    ok: true,
    vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY || "",
    cooldownDays: Number.isFinite(days) && days > 0 ? days : 30,
  });
}

export async function POST(request: Request) {
  await connection();
  const body = (await request.json().catch(() => null)) as {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
    expirationTime?: number | null;
  } | null;
  const endpoint = String(body?.endpoint || "");
  if (!endpoint.startsWith("https://")) {
    return Response.json({ ok: false, error: "Invalid subscription." }, { status: 400 });
  }

  const file = subscriptionsFile();
  await mkdir(path.dirname(file), { recursive: true });
  let list: PushSubscriptionRecord[] = [];
  try {
    const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
    if (Array.isArray(parsed)) list = parsed as PushSubscriptionRecord[];
  } catch {
    list = [];
  }

  const now = new Date().toISOString();
  const previous = list.find((item) => item.endpoint === endpoint);
  const next: PushSubscriptionRecord = {
    endpoint,
    keys: body?.keys,
    expirationTime: body?.expirationTime ?? null,
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };
  const saved = [next, ...list.filter((item) => item.endpoint !== endpoint)].slice(0, 5000);
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(saved, null, 2));
  await rename(tmp, file);
  return Response.json({ ok: true });
}
