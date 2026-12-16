import { refreshPublic } from "@/lib/admin-api";
import { applyTrending, getStore, promoteDueArticles } from "@/lib/cms/store";
import { articleIdFromPath, fetchChartbeatTop } from "@/lib/integrations/chartbeat";
import { clientIp, rateLimit } from "@/lib/rate-limit";

async function refreshTrendingFromChartbeat() {
  const chartbeat = await fetchChartbeatTop();
  if (!chartbeat.ok) return { ok: false as const, error: chartbeat.error };
  const store = await getStore();
  const days = store.settings.trendingDays || store.homepage.trendingDays || 7;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const lead = new Set(store.homepage.leadIds);
  const latest = new Set(
    [...store.articles]
      .filter((article) => article.status === "Published" || article.status === "Updated")
      .filter((article) => !lead.has(article.id))
      .sort((a, b) => (a.dt < b.dt ? 1 : -1))
      .slice(0, 7)
      .map((article) => article.id),
  );
  const ranked: { id: string; views: number }[] = [];
  for (const page of chartbeat.pages) {
    const id = articleIdFromPath(page.path);
    if (!id || lead.has(id) || latest.has(id)) continue;
    const article = store.articles.find((item) => item.id === id);
    if (!article || (article.status !== "Published" && article.status !== "Updated")) continue;
    const publishedAt = Date.parse(`${article.dt}T12:00:00+05:30`);
    if (!Number.isNaN(publishedAt) && publishedAt < cutoff) continue;
    ranked.push({ id, views: page.visits });
  }
  ranked.sort((a, b) => b.views - a.views);
  const pinned = ranked.slice(0, 10).map((row) => row.id);
  if (!pinned.length) return { ok: false as const, error: "empty" };
  await applyTrending(ranked, pinned);
  return { ok: true as const, trendingIds: pinned };
}

export async function POST(request: Request) {
  if (!rateLimit(`promote:${clientIp(request)}`, 6, 10 * 60 * 1000)) {
    return Response.json({ ok: true, published: 0 });
  }
  const published = await promoteDueArticles();
  let trendingUpdated = false;
  const hours = Number(process.env.CHARTBEAT_TRENDING_REFRESH_HOURS || 24);
  // Soft refresh: attempt Chartbeat when configured; failures keep the last list.
  if (process.env.CHARTBEAT_API_KEY && process.env.CHARTBEAT_HOST) {
    const stampKey = `trend-refresh:${Math.floor(Date.now() / (Math.max(1, hours) * 60 * 60 * 1000))}`;
    if (rateLimit(stampKey, 1, Math.max(1, hours) * 60 * 60 * 1000)) {
      const result = await refreshTrendingFromChartbeat();
      trendingUpdated = result.ok;
    }
  }
  if (published > 0 || trendingUpdated) refreshPublic();
  return Response.json({ ok: true, published, trendingUpdated });
}
