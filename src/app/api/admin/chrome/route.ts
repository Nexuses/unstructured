import { DEFAULT_FOOTER_COLUMNS, DEFAULT_LEGAL, DEFAULT_NAV } from "@/lib/cms/defaults";
import { isDenied, readJson, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { getStore, saveChrome } from "@/lib/cms/store";
import type { SiteChrome } from "@/lib/cms/types";

export async function GET() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const store = await getStore();
  return Response.json({ ok: true, chrome: store.chrome });
}

export async function POST(request: Request) {
  return PATCH(request);
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const result = await saveChrome((await readJson(request)) as SiteChrome);
  if (result.ok) refreshPublic();
  return Response.json(result);
}

export async function DELETE() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const result = await saveChrome({
    navItems: DEFAULT_NAV,
    footerColumns: DEFAULT_FOOTER_COLUMNS,
    legalLinks: DEFAULT_LEGAL,
  });
  if (result.ok) refreshPublic();
  return Response.json(result);
}
