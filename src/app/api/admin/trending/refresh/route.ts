import { isDenied, refreshPublic, requireApiSession } from "@/lib/admin-api";
import { applyTrending, getStore } from "@/lib/cms/store";
import { articleIdFromPath, fetchChartbeatTop } from "@/lib/integrations/chartbeat";

export async function POST() {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const chartbeat = await fetchChartbeatTop();
  if (!chartbeat.ok) {
    return Response.json(chartbeat, { status: chartbeat.error === "Not configured" ? 200 : 502 });
  }
  const store = await getStore();
  const days = store.settings.trendingDays || store.homepage.trendingDays || 7;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const lead = new Set(store.homepage.leadIds);
  const ranked: { id: string; views: number }[] = [];
  for (const page of chartbeat.pages) {
    const id = articleIdFromPath(page.path);
    if (!id || lead.has(id)) continue;
    const article = store.articles.find((item) => item.id === id);
    if (!article || (article.status !== "Published" && article.status !== "Updated")) continue;
    const publishedAt = Date.parse(`${article.dt}T12:00:00+05:30`);
    if (!Number.isNaN(publishedAt) && publishedAt < cutoff) continue;
    ranked.push({ id, views: page.visits });
  }
  ranked.sort((a, b) => b.views - a.views);
  const pinned = ranked.slice(0, 10).map((row) => row.id);
  if (!pinned.length) {
    return Response.json({
      ok: false,
      error: "Chartbeat returned no stories in the current trending window. The previous list was kept.",
    });
  }
  await applyTrending(ranked, pinned);
  refreshPublic();
  return Response.json({ ok: true, trendingIds: pinned });
}
