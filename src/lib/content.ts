import articlesData from "@/data/articles.json";
import forumData from "@/data/forum.json";
import {
  AUDIENCE_LABELS,
  AUDIENCE_SLUGS,
  FORMAT_SLUGS,
  FORUM_HOME_IDS,
  HERO_IDS,
  NEWSLETTER_ISSUES,
  SUBTOPIC_DESCRIPTIONS,
  TOPIC_ORDER,
  TOPICS,
  TREND_IDS,
} from "@/data/topics";
import { getInstalledSnapshot } from "@/lib/public-snapshot-state";
import type { Article, AudienceCode, ForumPost } from "@/lib/types";

const articles = articlesData as Article[];
const forumPosts = forumData as ForumPost[];

const DEFAULT_SECTION_ORDER = [
  "lead",
  "latest",
  "trending",
  "forum",
  "expert",
  "newsletter",
  "topics",
];

function snapshot() {
  return getInstalledSnapshot();
}

function articlesNow(): Article[] {
  const snap = snapshot();
  if (snap) return snap.articles;
  return articles;
}

function forumNow(): ForumPost[] {
  const snap = snapshot();
  if (snap) return snap.forum;
  return forumPosts;
}

function newslettersNow() {
  const list = snapshot()?.newsletters;
  if (list?.length) return list;
  return NEWSLETTER_ISSUES;
}

function pickArticles(ids: readonly string[]): Article[] {
  return ids
    .map((id) => getArticle(id))
    .filter((article): article is Article => Boolean(article));
}

export function getAllArticles(): Article[] {
  return [...articlesNow()].sort((a, b) => (a.dt < b.dt ? 1 : -1));
}

export function getArticle(id: string): Article | undefined {
  return articlesNow().find((article) => article.id === id);
}

export function getArticlesByTopic(topicSlug: string): Article[] {
  return getAllArticles().filter((article) => article.tp === topicSlug);
}

export function getArticlesBySubtopic(topicSlug: string, subtopic: string): Article[] {
  return getAllArticles().filter((article) => article.tp === topicSlug && article.sub === subtopic);
}

export function getArticlesByFormat(format: string): Article[] {
  return getAllArticles().filter((article) => article.f === format);
}

export function getArticlesByAudience(code: AudienceCode): Article[] {
  return getAllArticles().filter((article) => article.au === code);
}

export function getArticlesByAuthor(name: string): Article[] {
  const target = name.trim().toLowerCase();
  if (!target) return [];
  return getAllArticles().filter((article) => article.by.trim().toLowerCase() === target);
}

export function getHeroArticles(): Article[] {
  const ids = snapshot()?.homepage.leadIds?.filter(Boolean);
  return pickArticles(ids?.length ? ids : HERO_IDS);
}

export function getLatestArticles(limit = 7, excludeIds: string[] = []): Article[] {
  const exclude = new Set(excludeIds);
  return getAllArticles()
    .filter((article) => !exclude.has(article.id))
    .slice(0, limit);
}

export function getTrendingArticles(limit = 4): Article[] {
  const ids = snapshot()?.homepage.trendingIds?.filter(Boolean);
  return pickArticles(ids?.length ? ids : TREND_IDS).slice(0, limit);
}

export function getExpertTalks(limit = 3): Article[] {
  const ids = snapshot()?.homepage.expertTalkIds?.filter(Boolean);
  if (ids?.length) {
    const picked = pickArticles(ids);
    if (picked.length) return picked.slice(0, limit);
  }
  return getArticlesByFormat("Expert Talk").slice(0, limit);
}

export function getHomeSectionOrder(): string[] {
  const home = snapshot()?.homepage;
  const hidden = new Set(home?.hiddenSections || []);
  const configured = home?.sectionOrder?.map((id) => id.trim()).filter(Boolean);
  const source = configured?.length ? configured : DEFAULT_SECTION_ORDER;
  const seen = new Set<string>();
  const order: string[] = [];
  for (const id of source) {
    if (hidden.has(id) || seen.has(id)) continue;
    seen.add(id);
    order.push(id);
  }
  return order;
}

export function isHomeSectionHidden(id: string): boolean {
  return Boolean(snapshot()?.homepage.hiddenSections?.includes(id));
}

export function getRelatedArticles(article: Article, limit = 4): Article[] {
  return getAllArticles()
    .filter(
      (item) => item.id !== article.id && (item.tp === article.tp || item.au === article.au),
    )
    .slice(0, limit);
}

export function getTopicList() {
  return TOPIC_ORDER.map((slug) => TOPICS[slug]);
}

export function getTopic(slug: string) {
  return TOPICS[slug];
}

export function getSubtopics(topicSlug: string) {
  const counts = new Map<string, number>();
  for (const article of articlesNow()) {
    if (article.tp !== topicSlug) continue;
    counts.set(article.sub, (counts.get(article.sub) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({
      name,
      count,
      description: SUBTOPIC_DESCRIPTIONS[`${topicSlug}|${name}`] || `Pieces on ${name}.`,
      slug: slugify(name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function slugifyByName(text: string): string {
  return slugify(text);
}

export function unslugifySubtopic(topicSlug: string, subSlug: string): string | undefined {
  return getSubtopics(topicSlug).find((subtopic) => subtopic.slug === subSlug)?.name;
}

export function topicName(slug: string): string {
  return TOPICS[slug]?.name || slug;
}

export function audienceLabel(code: AudienceCode): string {
  return AUDIENCE_LABELS[code];
}

export function audienceHref(code: AudienceCode): string {
  return `/${AUDIENCE_SLUGS[code]}`;
}

export function formatHref(format?: string): string | undefined {
  if (!format) return undefined;
  const slug = FORMAT_SLUGS[format];
  return slug ? `/${slug}` : undefined;
}

export function articleHref(id: string): string {
  return `/articles/${id}`;
}

export function topicHref(slug: string): string {
  return `/topics/${slug}`;
}

export function subtopicHref(topicSlug: string, subName: string): string {
  return `/topics/${topicSlug}/${slugify(subName)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getAllForumPosts(): ForumPost[] {
  return forumNow();
}

export function getForumHomePosts(): ForumPost[] {
  const posts = forumNow();
  const ids = snapshot()?.homepage.forumPostIds?.filter(Boolean);
  const source = ids?.length ? ids : [...FORUM_HOME_IDS];
  return source
    .map((id) => posts.find((post) => post.id === id))
    .filter((post): post is ForumPost => Boolean(post));
}

export function getCurrentNewsletter() {
  const issues = getNewsletterIssues();
  return issues.find((issue) => issue.current) || issues[0];
}

export function getNewsletterIssues() {
  return newslettersNow();
}

export function getNewsletterIssue(slug: string) {
  return getNewsletterIssues().find((issue) => issue.slug === slug);
}

function searchFlag(name: "SEARCH_FUZZY_ENABLED" | "SEARCH_HINDI_ENABLED"): boolean {
  const value = process.env[name] || process.env[`NEXT_PUBLIC_${name}`];
  return value === "1" || value === "true" || value === "yes";
}

function articleBodyText(article: Article): string {
  if (article.body?.trim()) return article.body;
  if (!article.bodyHtml) return "";
  return article.bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

function foldSearchText(text: string, hindi: boolean): string {
  let value = text.toLowerCase();
  try {
    value = value.normalize(hindi ? "NFKC" : "NFKD");
  } catch {
    /* older runtimes */
  }
  value = value.replace(/[\u0300-\u036f]/g, "");
  if (hindi) value = value.replace(/\u093c/g, "").replace(/[\u200c\u200d]/g, "");
  return value
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesQuery(haystack: string, query: string, fuzzy: boolean): boolean {
  if (haystack.includes(query)) return true;
  if (!fuzzy) return false;
  const tokens = query.split(" ").filter((token) => token.length > 1);
  if (tokens.length > 1 && tokens.every((token) => haystack.includes(token))) return true;
  if (query.length >= 5) {
    for (let index = 0; index < query.length; index += 1) {
      const variant = query.slice(0, index) + query.slice(index + 1);
      if (variant.length >= 4 && haystack.includes(variant)) return true;
    }
  }
  return false;
}

export function searchArticles(query: string): Article[] {
  const rawQuery = query.trim().toLowerCase();
  if (rawQuery.length < 2) return [];
  const fuzzy = searchFlag("SEARCH_FUZZY_ENABLED");
  const hindi = searchFlag("SEARCH_HINDI_ENABLED");
  const foldedQuery = fuzzy || hindi ? foldSearchText(query, hindi) : rawQuery;
  return getAllArticles().filter((article) => {
    const haystack = [
      article.t,
      article.d,
      article.by,
      article.sub,
      topicName(article.tp),
      article.f || "",
      audienceLabel(article.au),
      articleBodyText(article),
    ].join(" ");
    if (fuzzy || hindi) return matchesQuery(foldSearchText(haystack, hindi), foldedQuery, fuzzy);
    return haystack.toLowerCase().includes(rawQuery);
  });
}

export function topicPieceCount(slug: string): number {
  return articlesNow().filter((article) => article.tp === slug).length;
}
