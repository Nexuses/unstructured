export type ChartbeatPage = { path: string; visits: number };

export async function fetchChartbeatTop(): Promise<
  { ok: true; pages: ChartbeatPage[] } | { ok: false; error: string }
> {
  const key = process.env.CHARTBEAT_API_KEY;
  const host = process.env.CHARTBEAT_HOST;
  if (!key || !host) return { ok: false, error: "Not configured" };
  try {
    const url = new URL("https://api.chartbeat.com/live/toppages/v3/");
    url.searchParams.set("apikey", key);
    url.searchParams.set("host", host);
    url.searchParams.set("limit", "20");
    const response = await fetch(url);
    if (!response.ok) return { ok: false, error: `Chartbeat error ${response.status}` };
    const json = (await response.json()) as { pages?: { path?: string; stats?: { visits?: number } }[] };
    const pages = (json.pages || [])
      .map((page) => ({
        path: String(page.path || ""),
        visits: Number(page.stats?.visits || 0),
      }))
      .filter((page) => page.path);
    return { ok: true, pages };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Chartbeat failed" };
  }
}

export function articleIdFromPath(pathname: string) {
  const match = pathname.match(/\/articles\/([^/?#]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}
