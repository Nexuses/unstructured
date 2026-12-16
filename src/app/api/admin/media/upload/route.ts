import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { isDenied, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { saveMedia } from "@/lib/cms/store";

const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ ok: false, error: "Invalid upload." }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "Choose an image file." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return Response.json({ ok: false, error: "Use JPEG, PNG, WebP or GIF." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "Images must be under 12 MB." }, { status: 400 });
  }

  const alt = String(form.get("alt") || "").trim();
  if (!alt) return Response.json({ ok: false, error: "Alt text is required." }, { status: 400 });

  const caption = String(form.get("caption") || "");
  const credit = String(form.get("credit") || "");
  const focusX = Number(form.get("focusX") || 50);
  const focusY = Number(form.get("focusY") || 50);

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : file.type === "image/gif"
          ? "gif"
          : "jpg";
  const name = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), buffer);

  const url = `/uploads/${name}`;
  const result = await saveMedia({ url, alt, caption, credit, focusX, focusY });
  if (result.ok) refreshPublic();
  return Response.json(result, { status: result.ok ? 200 : result.status });
}
