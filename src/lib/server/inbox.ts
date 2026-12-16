import fs from "node:fs";
import path from "node:path";

export async function readJson(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isEmail(value: unknown): value is string {
  return (
    typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

export function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function honeypotTripped(body: Record<string, unknown>): boolean {
  const value = body.company_website ?? body.company ?? body.website;
  return typeof value === "string" && value.trim().length > 0;
}

/** Append a submission to data/cms, or log it if the file cannot be written. */
export function enqueue(
  fileName: string,
  entry: Record<string, unknown>,
): "file" | "log" {
  const record = { ...entry, receivedAt: new Date().toISOString() };
  const dir = path.join(process.cwd(), "data", "cms");
  const file = path.join(dir, fileName);
  try {
    fs.mkdirSync(dir, { recursive: true });
    let list: unknown[] = [];
    if (fs.existsSync(file)) {
      const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8") || "[]");
      if (Array.isArray(parsed)) list = parsed;
    }
    list.push(record);
    fs.writeFileSync(file, JSON.stringify(list, null, 2));
    return "file";
  } catch (error) {
    console.log(`[inbox:${fileName}]`, JSON.stringify(record), error);
    return "log";
  }
}
