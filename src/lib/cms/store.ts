import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import articlesData from "@/data/articles.json";
import forumData from "@/data/forum.json";
import {
  FORUM_HOME_IDS,
  HERO_IDS,
  NEWSLETTER_ISSUES,
  TREND_IDS,
} from "@/data/topics";
import {
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_LEGAL,
  DEFAULT_NAV,
} from "@/lib/cms/defaults";
import {
  ARTICLE_STATUSES,
  HOME_SECTION_IDS,
  emptyWhat,
  type AdminSettings,
  type ArticleSnapshot,
  type ArticleStatus,
  type Author,
  type CmsArticle,
  type CmsData,
  type CmsReadingItem,
  type ContactMessage,
  type ForumSubmission,
  type HomepageConfig,
  type MediaAsset,
  type NewsletterIssue,
  type PushCampaign,
  type ReaderToken,
  type SiteChrome,
  type Subscriber,
} from "@/lib/cms/types";
import { registerDiskReader } from "@/lib/public-snapshot-state";
import type { PublicSnapshot } from "@/lib/public-snapshot-state";
import type { Article, ArticleFormat, AudienceCode, ForumPost } from "@/lib/types";

const LOCK_MS = 15 * 60 * 1000;
const cmsDir = () => path.join(process.cwd(), "data", "cms");
const filePath = (name: string) => path.join(cmsDir(), name);

const SOURCE_ARTICLES = articlesData as Article[];
const SOURCE_FORUM = forumData as ForumPost[];

type LockEntry = { email: string; at: number };

const lockMap = new Map<string, LockEntry>();
let locksHydrated = false;
let memo: { stamp: string; snap: PublicSnapshot } | null = null;

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function clearMemo() {
  memo = null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function previewTokenFor(id: string): string {
  return createHash("sha256").update(`unstructured-preview:${id}`).digest("base64url").slice(0, 18);
}

export function formatAgo(fromIso: string, now = Date.now()): string {
  const diff = Math.max(0, now - Date.parse(fromIso));
  const min = Math.round(diff / 60000);
  if (Number.isNaN(Date.parse(fromIso)) || min < 1) return "just now";
  if (min < 60) return min === 1 ? "1 minute ago" : `${min} minutes ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return hr === 1 ? "1 hour ago" : `${hr} hours ago`;
  const day = Math.round(hr / 24);
  if (day < 14) return day === 1 ? "1 day ago" : `${day} days ago`;
  const week = Math.round(day / 7);
  if (week < 8) return week === 1 ? "1 week ago" : `${week} weeks ago`;
  return new Date(fromIso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function readJsonSync<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(filePath(name), "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJsonSync(name: string, data: unknown) {
  mkdirSync(cmsDir(), { recursive: true });
  const target = filePath(name);
  writeFileSync(`${target}.tmp`, JSON.stringify(data, null, 2));
  renameSync(`${target}.tmp`, target);
  clearMemo();
}

async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(filePath(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(name: string, data: unknown) {
  await mkdir(cmsDir(), { recursive: true });
  const target = filePath(name);
  const tmp = `${target}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2));
  await rename(tmp, target);
  clearMemo();
}

function defaultSettings(): AdminSettings {
  return { forumDigest: "instant", trendingDays: 7 };
}

export function defaultHomepage(articles: { id: string; f?: string }[]): HomepageConfig {
  return {
    leadIds: [...HERO_IDS],
    expertTalkIds: articles.filter((article) => article.f === "Expert Talk").slice(0, 3).map((article) => article.id),
    forumPostIds: [...FORUM_HOME_IDS],
    sectionOrder: [...HOME_SECTION_IDS],
    hiddenSections: [],
    trendingDays: 7,
    pinnedTrendingIds: [...TREND_IDS],
  };
}

function defaultChrome(): SiteChrome {
  return {
    navItems: DEFAULT_NAV.map((item) => ({ ...item })),
    footerColumns: DEFAULT_FOOTER_COLUMNS.map((column) => ({
      title: column.title,
      links: column.links.map((link) => ({ ...link })),
    })),
    legalLinks: DEFAULT_LEGAL.map((link) => ({ ...link })),
  };
}

function authorsFromArticles(articles: Article[]): Author[] {
  const seen = new Map<string, Author>();
  for (const article of articles) {
    const name = article.by?.trim();
    if (!name) continue;
    const slug = slugify(name) || "contributor";
    if (seen.has(slug)) continue;
    const team = /editors|desk/i.test(name);
    seen.set(slug, {
      id: slug,
      name,
      slug,
      role: team ? "Editorial team" : "Contributor",
      bio: "",
      photo: "",
      links: [],
    });
  }
  return [...seen.values()];
}

function seedArticle(raw: Article): CmsArticle {
  const authorId = slugify(raw.by || "") || "unstructured-editors";
  return {
    id: raw.id,
    t: raw.t,
    d: raw.d,
    tp: raw.tp,
    sub: raw.sub,
    au: raw.au,
    by: raw.by,
    dt: raw.dt,
    m: raw.m,
    img: raw.img,
    f: raw.f,
    status: "Published",
    scheduledAt: null,
    seoTitle: raw.t,
    seoDescription: raw.d,
    inBrief: [],
    whatThisMeans: emptyWhat(),
    sources: [],
    bodyHtml: raw.body || "",
    authorId,
    revisions: [],
    updatedAt: `${raw.dt}T09:00:00.000Z`,
    createdAt: `${raw.dt}T09:00:00.000Z`,
    views: 0,
    readingListItems: (raw.readingItems || []).map((item) => ({
      id: item.id,
      title: item.headline,
      note: item.description,
      href: item.url,
    })),
    previewToken: previewTokenFor(raw.id),
  };
}

function seedForum(post: ForumPost): ForumSubmission {
  return {
    id: post.id,
    type: post.type,
    topic: post.tp,
    role: post.role,
    firstName: post.who,
    city: post.city,
    email: "",
    text: post.q,
    status: "published",
    answer: post.a || "",
    relatedArticleId: post.link || "",
    createdAt: "2026-12-01T09:00:00.000Z",
    flagged: false,
    displayAgo: post.ago,
  };
}

function seedNewsletter(): NewsletterIssue[] {
  return NEWSLETTER_ISSUES.map((issue) => ({
    slug: issue.slug,
    month: issue.month,
    title: [...issue.title],
    coverImg: issue.img,
    note: issue.note || "",
    articleIds: [...issue.ids],
    current: issue.current,
    status: "published" as const,
    bg: issue.bg,
  }));
}

export function seedStoreIfEmpty() {
  mkdirSync(cmsDir(), { recursive: true });
  if (!existsSync(filePath("articles.json"))) {
    const articles = SOURCE_ARTICLES.map(seedArticle);
    writeJsonSync("articles.json", articles);
    writeJsonSync("authors.json", authorsFromArticles(SOURCE_ARTICLES));
    writeJsonSync("forum.json", SOURCE_FORUM.map(seedForum));
    writeJsonSync("newsletter.json", seedNewsletter());
    writeJsonSync("homepage.json", defaultHomepage(SOURCE_ARTICLES));
    writeJsonSync("chrome.json", defaultChrome());
    writeJsonSync("media.json", [] satisfies MediaAsset[]);
    writeJsonSync("settings.json", defaultSettings());
    writeJsonSync("pushes.json", [] satisfies PushCampaign[]);
    writeJsonSync("subscribers.json", [] satisfies Subscriber[]);
    writeJsonSync("contacts.json", [] satisfies ContactMessage[]);
    writeJsonSync("locks.json", {});
    writeJsonSync("reader-tokens.json", [] satisfies ReaderToken[]);
    return;
  }
  const articles = readJsonSync<CmsArticle[]>("articles.json", []);
  if (!existsSync(filePath("authors.json"))) {
    writeJsonSync(
      "authors.json",
      authorsFromArticles(articles.map((article) => ({ ...article }))),
    );
  }
  if (!existsSync(filePath("forum.json"))) writeJsonSync("forum.json", SOURCE_FORUM.map(seedForum));
  if (!existsSync(filePath("newsletter.json"))) writeJsonSync("newsletter.json", seedNewsletter());
  if (!existsSync(filePath("homepage.json"))) writeJsonSync("homepage.json", defaultHomepage(articles));
  if (!existsSync(filePath("chrome.json"))) writeJsonSync("chrome.json", defaultChrome());
  if (!existsSync(filePath("media.json"))) writeJsonSync("media.json", []);
  if (!existsSync(filePath("settings.json"))) writeJsonSync("settings.json", defaultSettings());
  if (!existsSync(filePath("pushes.json"))) writeJsonSync("pushes.json", []);
  if (!existsSync(filePath("subscribers.json"))) writeJsonSync("subscribers.json", []);
  if (!existsSync(filePath("contacts.json"))) writeJsonSync("contacts.json", []);
  if (!existsSync(filePath("locks.json"))) writeJsonSync("locks.json", {});
  if (!existsSync(filePath("reader-tokens.json"))) writeJsonSync("reader-tokens.json", []);
}

function stampFiles(): string {
  const names = ["articles.json", "authors.json", "forum.json", "newsletter.json", "homepage.json", "chrome.json", "settings.json"];
  return names
    .map((name) => {
      try {
        return String(statSync(filePath(name)).mtimeMs);
      } catch {
        return "0";
      }
    })
    .join(":");
}

function isPublicStatus(status: ArticleStatus) {
  return status === "Published" || status === "Updated";
}

export function toPublicArticle(article: CmsArticle, authors: Author[]): Article {
  const author = authors.find((item) => item.id === article.authorId);
  const readingListItems = article.readingListItems || [];
  return {
    id: article.id,
    t: article.t,
    d: article.d,
    tp: article.tp,
    sub: article.sub,
    au: article.au,
    by: article.by || author?.name || "",
    dt: article.dt,
    m: article.m,
    img: article.img,
    f: article.f,
    body: article.bodyHtml ? stripHtml(article.bodyHtml) : undefined,
    bodyHtml: article.bodyHtml || undefined,
    readingListItems,
    readingItems: readingListItems.map((item) => ({
      id: item.id,
      headline: item.title,
      url: item.href || "",
      source: "",
      description: item.note || "",
    })),
    seoTitle: article.seoTitle || undefined,
    seoDescription: article.seoDescription || undefined,
    inBrief: article.inBrief?.filter(Boolean) || [],
    whatThisMeans: article.whatThisMeans,
    sources: article.sources || [],
    authorBio: author?.bio || undefined,
    authorRole: author?.role || undefined,
    views: article.views,
    updatedAt: article.updatedAt,
  };
}

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function toPublicForum(post: ForumSubmission): ForumPost {
  return {
    id: post.id,
    type: post.type,
    tp: post.topic,
    who: post.firstName || "A reader",
    role: post.role,
    city: post.city,
    ago: post.displayAgo || "recently",
    q: post.text,
    a: post.answer || "",
    link: post.relatedArticleId || "",
  };
}

function trendingIds(articles: Article[], homepage: HomepageConfig): string[] {
  const lead = new Set(homepage.leadIds.filter(Boolean));
  const latest = new Set(
    [...articles]
      .filter((article) => !lead.has(article.id))
      .sort((a, b) => (a.dt < b.dt ? 1 : -1))
      .slice(0, 7)
      .map((article) => article.id),
  );
  const pinned = (homepage.pinnedTrendingIds || []).filter(
    (id) => articles.some((article) => article.id === id) && !lead.has(id) && !latest.has(id),
  );
  if (pinned.length) return pinned.slice(0, 10);
  const pool = articles.filter((article) => !lead.has(article.id) && !latest.has(article.id));
  return [...pool]
    .sort((a, b) => (b.views || 0) - (a.views || 0) || (a.dt < b.dt ? 1 : -1))
    .slice(0, 10)
    .map((article) => article.id);
}

function buildPublicSnapshot(): PublicSnapshot {
  const articlesRaw = readJsonSync<CmsArticle[]>("articles.json", []);
  const authors = readJsonSync<Author[]>("authors.json", []);
  const forum = readJsonSync<ForumSubmission[]>("forum.json", []);
  const newsletter = readJsonSync<NewsletterIssue[]>("newsletter.json", []);
  const homepage = {
    ...defaultHomepage([]),
    ...readJsonSync<HomepageConfig>("homepage.json", defaultHomepage([])),
  };
  const chrome = {
    ...defaultChrome(),
    ...readJsonSync<SiteChrome>("chrome.json", defaultChrome()),
  };
  const settings = {
    ...defaultSettings(),
    ...readJsonSync<AdminSettings>("settings.json", defaultSettings()),
  };
  const articles = articlesRaw.filter((article) => isPublicStatus(article.status)).map((article) => toPublicArticle(article, authors));
  homepage.trendingDays = settings.trendingDays || homepage.trendingDays || 7;
  return {
    fromCms: true,
    articles,
    forum: forum.filter((post) => post.status === "published").map(toPublicForum),
    newsletters: newsletter
      .filter((issue) => issue.status === "published")
      .map((issue) => ({
        slug: issue.slug,
        month: issue.month,
        title: issue.title?.length ? issue.title : ["Newsletter"],
        bg: issue.bg || "#191919",
        img: issue.coverImg || "marksbig",
        note: issue.note || "",
        ids: issue.articleIds || [],
        current: Boolean(issue.current),
      })),
    homepage: {
      leadIds: homepage.leadIds || [],
      expertTalkIds: homepage.expertTalkIds || [],
      forumPostIds: homepage.forumPostIds || [],
      sectionOrder: homepage.sectionOrder?.length ? homepage.sectionOrder : [...HOME_SECTION_IDS],
      hiddenSections: homepage.hiddenSections || [],
      trendingDays: homepage.trendingDays,
      trendingIds: trendingIds(articles, homepage),
    },
    chrome: {
      navItems: chrome.navItems?.length ? chrome.navItems : DEFAULT_NAV,
      footerColumns: chrome.footerColumns?.length ? chrome.footerColumns : DEFAULT_FOOTER_COLUMNS,
      legalLinks: chrome.legalLinks?.length ? chrome.legalLinks : DEFAULT_LEGAL,
    },
  };
}

export function readPublicSnapshotSync(): PublicSnapshot | null {
  try {
    seedStoreIfEmpty();
    const stamp = stampFiles();
    if (memo && memo.stamp === stamp) return memo.snap;
    const snap = buildPublicSnapshot();
    memo = { stamp, snap };
    return snap;
  } catch {
    return null;
  }
}

registerDiskReader(() => readPublicSnapshotSync());

async function readAllAsync(): Promise<CmsData> {
  seedStoreIfEmpty();
  const [articles, authors, forum, newsletter, homepage, chrome, media, settings, pushes, subscribers, contacts, locks] =
    await Promise.all([
      readJson<CmsArticle[]>("articles.json", []),
      readJson<Author[]>("authors.json", []),
      readJson<ForumSubmission[]>("forum.json", []),
      readJson<NewsletterIssue[]>("newsletter.json", []),
      readJson<HomepageConfig>("homepage.json", defaultHomepage([])),
      readJson<SiteChrome>("chrome.json", defaultChrome()),
      readJson<MediaAsset[]>("media.json", []),
      readJson<AdminSettings>("settings.json", defaultSettings()),
      readJson<PushCampaign[]>("pushes.json", []),
      readJson<Subscriber[]>("subscribers.json", []),
      readJson<ContactMessage[]>("contacts.json", []),
      readJson<Record<string, { email: string; at: string }>>("locks.json", {}),
    ]);
  return { articles, authors, forum, newsletter, homepage, chrome, media, settings, pushes, subscribers, contacts, locks };
}

export function getStore(): Promise<CmsData> {
  return enqueue(async () => readAllAsync());
}

export async function promoteDueArticles(): Promise<number> {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const articles = await readJson<CmsArticle[]>("articles.json", []);
    const now = Date.now();
    let changed = 0;
    for (const article of articles) {
      if (article.status !== "Scheduled" || !article.scheduledAt) continue;
      const at = Date.parse(article.scheduledAt);
      if (!Number.isNaN(at) && at <= now) {
        article.status = "Published";
        article.updatedAt = new Date(now).toISOString();
        changed += 1;
      }
    }
    if (changed) await writeJson("articles.json", articles);
    return changed;
  });
}

function hydrateLocks() {
  if (locksHydrated) return;
  locksHydrated = true;
  const saved = readJsonSync<Record<string, { email: string; at: string }>>("locks.json", {});
  for (const [id, lock] of Object.entries(saved)) {
    const at = Date.parse(lock.at);
    if (!Number.isNaN(at)) lockMap.set(id, { email: lock.email, at });
  }
}

async function persistLocks() {
  const payload: Record<string, { email: string; at: string }> = {};
  for (const [id, lock] of lockMap) {
    payload[id] = { email: lock.email, at: new Date(lock.at).toISOString() };
  }
  await writeJson("locks.json", payload);
}

function otherLock(id: string, email: string): LockEntry | null {
  hydrateLocks();
  const lock = lockMap.get(id);
  if (!lock) return null;
  if (Date.now() - lock.at >= LOCK_MS) {
    lockMap.delete(id);
    return null;
  }
  if (lock.email === email) return null;
  return lock;
}

export function getLock(id: string) {
  return enqueue(async () => {
    hydrateLocks();
    const lock = lockMap.get(id);
    if (!lock || Date.now() - lock.at >= LOCK_MS) return null;
    return { email: lock.email, at: new Date(lock.at).toISOString() };
  });
}

export function acquireLock(id: string, email: string) {
  return enqueue(async () => {
    const other = otherLock(id, email);
    if (!other) {
      lockMap.set(id, { email, at: Date.now() });
      await persistLocks();
    }
    return {
      ok: true as const,
      warning: other
        ? `${other.email} has this story open (lock is under 15 minutes).`
        : undefined,
      lock: other ? { email: other.email, at: new Date(other.at).toISOString() } : null,
    };
  });
}

export function releaseLock(id: string, email: string) {
  return enqueue(async () => {
    hydrateLocks();
    const lock = lockMap.get(id);
    if (lock && lock.email === email) {
      lockMap.delete(id);
      await persistLocks();
    }
    return { ok: true as const };
  });
}

function snapshotOf(article: CmsArticle): ArticleSnapshot {
  const { revisions: _revisions, ...rest } = article;
  return structuredClone(rest);
}

function asStatus(value: unknown): ArticleStatus {
  if (typeof value === "string" && (ARTICLE_STATUSES as readonly string[]).includes(value)) {
    return value as ArticleStatus;
  }
  return "Draft";
}

function asAudience(value: unknown): AudienceCode {
  if (value === "P" || value === "T" || value === "L" || value === "E") return value;
  return "E";
}

function asFormat(value: unknown): ArticleFormat | undefined {
  if (
    value === "Expert Talk" ||
    value === "Classroom Case" ||
    value === "Explainer" ||
    value === "The Big Idea" ||
    value === "Reading List"
  ) {
    return value;
  }
  return undefined;
}

function lines(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || "").trim()).filter(Boolean);
}

function normalizeWhat(value: unknown) {
  const raw = (value || {}) as Partial<CmsArticle["whatThisMeans"]>;
  return {
    parents: lines(raw.parents),
    teachers: lines(raw.teachers),
    leaders: lines(raw.leaders),
  };
}

function normalizeSources(value: unknown): CmsArticle["sources"] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const source = item as { title?: string; url?: string };
      return { title: String(source.title || "").trim(), url: String(source.url || "").trim() };
    })
    .filter((item) => item.title || item.url);
}

function normalizeReading(value: unknown): CmsReadingItem[] {
  if (!Array.isArray(value)) return [];
  const items: CmsReadingItem[] = [];
  for (const item of value) {
    const row = item as Partial<CmsReadingItem>;
    const title = String(row.title || "").trim();
    if (!title) continue;
    items.push({
      id: row.id || slugify(title) || randomUUID(),
      title,
      note: row.note ? String(row.note) : "",
      href: row.href ? String(row.href) : "",
    });
  }
  return items;
}

export type ArticleWrite = {
  id?: string;
  t?: string;
  d?: string;
  tp?: string;
  sub?: string;
  au?: AudienceCode;
  by?: string;
  dt?: string;
  m?: number;
  img?: string;
  f?: ArticleFormat | "" | null;
  status?: ArticleStatus;
  scheduledAt?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  inBrief?: string[];
  whatThisMeans?: CmsArticle["whatThisMeans"];
  sources?: CmsArticle["sources"];
  bodyHtml?: string;
  authorId?: string;
  readingListItems?: CmsReadingItem[];
  views?: number;
  takeover?: boolean;
};

export type ArticleSaveResult =
  | { ok: true; article: CmsArticle; warning?: string }
  | { ok: false; error: string; status: number; lock?: { email: string; at: string } };

function uniqueId(base: string, articles: CmsArticle[], currentId?: string) {
  const root = slugify(base) || "story";
  let id = root;
  let n = 2;
  while (articles.some((article) => article.id === id && article.id !== currentId)) {
    id = `${root}-${n}`;
    n += 1;
  }
  return id;
}

export function saveArticle(editor: string, input: ArticleWrite): Promise<ArticleSaveResult> {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const articles = await readJson<CmsArticle[]>("articles.json", []);
    const authors = await readJson<Author[]>("authors.json", []);
    const now = new Date().toISOString();
    const existing = input.id ? articles.find((article) => article.id === input.id) : undefined;
    if (input.id && !existing && articles.some((article) => article.id === input.id)) {
      return { ok: false, error: "Not found", status: 404 };
    }
    const targetId = existing?.id;
    const other = targetId ? otherLock(targetId, editor) : null;
    if (other && !input.takeover) {
      return {
        ok: false,
        error: `${other.email} has this story open.`,
        status: 409,
        lock: { email: other.email, at: new Date(other.at).toISOString() },
      };
    }
    const status = asStatus(input.status || existing?.status || "Draft");
    const scheduledAt = input.scheduledAt === undefined ? existing?.scheduledAt || null : input.scheduledAt || null;
    if (status === "Scheduled" && !scheduledAt) {
      return { ok: false, error: "Add an IST date and time before scheduling.", status: 400 };
    }
    const author = authors.find((item) => item.id === (input.authorId || existing?.authorId));
    const title = String(input.t ?? existing?.t ?? "").trim();
    if (!title) return { ok: false, error: "Headline is required.", status: 400 };
    const nextId = existing ? existing.id : uniqueId(String(input.id || title), articles);
    const draft: CmsArticle = {
      id: nextId,
      t: title,
      d: String(input.d ?? existing?.d ?? "").trim(),
      tp: String(input.tp ?? existing?.tp ?? "teaching-learning"),
      sub: String(input.sub ?? existing?.sub ?? "").trim(),
      au: asAudience(input.au || existing?.au),
      by: String(input.by || author?.name || existing?.by || "").trim(),
      dt: String(input.dt || existing?.dt || now.slice(0, 10)),
      m: Number(input.m ?? existing?.m ?? 5) || 5,
      img: String(input.img ?? existing?.img ?? "screens"),
      f: input.f === "" || input.f === null ? undefined : asFormat(input.f ?? existing?.f),
      status,
      scheduledAt,
      seoTitle: String(input.seoTitle ?? existing?.seoTitle ?? title),
      seoDescription: String(input.seoDescription ?? existing?.seoDescription ?? input.d ?? existing?.d ?? ""),
      inBrief: input.inBrief ? input.inBrief.map((item) => String(item || "")) : existing?.inBrief || ["", "", ""],
      whatThisMeans: input.whatThisMeans ? normalizeWhat(input.whatThisMeans) : existing?.whatThisMeans || emptyWhat(),
      sources: input.sources ? normalizeSources(input.sources) : existing?.sources || [],
      bodyHtml: String(input.bodyHtml ?? existing?.bodyHtml ?? ""),
      authorId: String(input.authorId || existing?.authorId || (author ? author.id : slugify(String(input.by || existing?.by || "")) || "")),
      revisions: existing?.revisions ? [...existing.revisions] : [],
      updatedAt: now,
      createdAt: existing?.createdAt || now,
      views: input.views ?? existing?.views ?? 0,
      readingListItems: input.readingListItems ? normalizeReading(input.readingListItems) : existing?.readingListItems || [],
      previewToken: existing?.previewToken || previewTokenFor(nextId),
    };
    if (existing) {
      draft.revisions.push({
        id: randomUUID(),
        at: now,
        editor,
        snapshot: snapshotOf(existing),
      });
      if (draft.revisions.length > 30) draft.revisions.splice(0, draft.revisions.length - 30);
      const index = articles.findIndex((article) => article.id === existing.id);
      articles[index] = draft;
    } else {
      articles.unshift(draft);
    }
    await writeJson("articles.json", articles);
    lockMap.set(draft.id, { email: editor, at: Date.now() });
    await persistLocks();
    return {
      ok: true as const,
      article: draft,
      warning: other ? `Saved over a lock held by ${other.email}.` : undefined,
    };
  });
}

export function deleteArticle(id: string) {
  return enqueue(async () => {
    const articles = await readJson<CmsArticle[]>("articles.json", []);
    const next = articles.filter((article) => article.id !== id);
    if (next.length === articles.length) return { ok: false as const, error: "Not found", status: 404 };
    await writeJson("articles.json", next);
    lockMap.delete(id);
    await persistLocks();
    return { ok: true as const };
  });
}

export function restoreRevision(editor: string, id: string, revisionId: string) {
  return enqueue(async () => {
    const articles = await readJson<CmsArticle[]>("articles.json", []);
    const article = articles.find((item) => item.id === id);
    if (!article) return { ok: false as const, error: "Not found", status: 404 };
    const revision = article.revisions.find((item) => item.id === revisionId);
    if (!revision) return { ok: false as const, error: "Revision not found", status: 404 };
    const now = new Date().toISOString();
    const restored: CmsArticle = {
      ...structuredClone(revision.snapshot),
      id: article.id,
      previewToken: article.previewToken,
      revisions: [
        ...article.revisions,
        { id: randomUUID(), at: now, editor, snapshot: snapshotOf(article) },
      ].slice(-30),
      updatedAt: now,
    };
    const index = articles.findIndex((item) => item.id === id);
    articles[index] = restored;
    await writeJson("articles.json", articles);
    return { ok: true as const, article: restored };
  });
}

export function saveAuthor(input: Partial<Author> & { name?: string }) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const authors = await readJson<Author[]>("authors.json", []);
    const name = String(input.name || "").trim();
    if (!name) return { ok: false as const, error: "Name is required.", status: 400 };
    const slug = slugify(String(input.slug || name)) || slugify(name);
    const id = String(input.id || slug);
    const next: Author = {
      id,
      name,
      slug,
      role: String(input.role || "Contributor"),
      bio: String(input.bio || ""),
      photo: String(input.photo || ""),
      links: Array.isArray(input.links)
        ? input.links
            .map((link) => ({ label: String(link.label || "").trim(), url: String(link.url || "").trim() }))
            .filter((link) => link.label || link.url)
        : [],
    };
    const index = authors.findIndex((author) => author.id === id);
    if (index >= 0) authors[index] = next;
    else authors.push(next);
    await writeJson("authors.json", authors);
    return { ok: true as const, author: next };
  });
}

export function deleteAuthor(id: string) {
  return enqueue(async () => {
    const authors = await readJson<Author[]>("authors.json", []);
    await writeJson(
      "authors.json",
      authors.filter((author) => author.id !== id),
    );
    return { ok: true as const };
  });
}

export function saveForumItem(input: Partial<ForumSubmission> & { id: string }) {
  return enqueue(async () => {
    const forum = await readJson<ForumSubmission[]>("forum.json", []);
    const index = forum.findIndex((post) => post.id === input.id);
    if (index < 0) return { ok: false as const, error: "Not found", status: 404 };
    const current = forum[index];
    const status = input.status || current.status;
    if (status !== "pending" && status !== "published" && status !== "rejected") {
      return { ok: false as const, error: "Invalid status", status: 400 };
    }
    const next: ForumSubmission = {
      ...current,
      status,
      answer: input.answer !== undefined ? String(input.answer) : current.answer,
      relatedArticleId:
        input.relatedArticleId !== undefined ? String(input.relatedArticleId) : current.relatedArticleId,
      flagged: input.flagged !== undefined ? Boolean(input.flagged) : current.flagged,
      displayAgo: formatAgo(current.createdAt),
    };
    forum[index] = next;
    await writeJson("forum.json", forum);
    return { ok: true as const, item: next };
  });
}

export function addForumSubmission(input: {
  type: ForumSubmission["type"];
  topic: string;
  role: string;
  firstName: string;
  city: string;
  email: string;
  text: string;
  flagged?: boolean;
  flagReasons?: string[];
}) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const forum = await readJson<ForumSubmission[]>("forum.json", []);
    const createdAt = new Date().toISOString();
    const item: ForumSubmission = {
      id: `f-${randomUUID().slice(0, 8)}`,
      type: input.type,
      topic: input.topic,
      role: input.role,
      firstName: input.firstName,
      city: input.city,
      email: input.email,
      text: input.text,
      status: "pending",
      answer: "",
      relatedArticleId: "",
      createdAt,
      flagged: Boolean(input.flagged),
      flagReasons: input.flagReasons || [],
      displayAgo: "just now",
    };
    forum.unshift(item);
    await writeJson("forum.json", forum);
    return item;
  });
}

export function saveNewsletter(input: Partial<NewsletterIssue> & { slug?: string }) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const issues = await readJson<NewsletterIssue[]>("newsletter.json", []);
    const slug = slugify(String(input.slug || input.month || "issue")) || `issue-${issues.length + 1}`;
    const existing = issues.find((issue) => issue.slug === input.slug || issue.slug === slug);
    const next: NewsletterIssue = {
      slug: existing?.slug || slug,
      month: String(input.month || existing?.month || "").trim(),
      title: Array.isArray(input.title) && input.title.length ? input.title.map((part) => String(part)) : existing?.title || ["Untitled"],
      coverImg: String(input.coverImg || existing?.coverImg || "marksbig"),
      note: String(input.note ?? existing?.note ?? ""),
      articleIds: Array.isArray(input.articleIds)
        ? input.articleIds.map((id) => String(id).trim()).filter(Boolean)
        : existing?.articleIds || [],
      current: Boolean(input.current ?? existing?.current ?? false),
      status: input.status === "draft" || input.status === "published" ? input.status : existing?.status || "draft",
      bg: String(input.bg || existing?.bg || "#191919"),
    };
    if (!next.month) return { ok: false as const, error: "Month is required.", status: 400 };
    if (next.current) {
      for (const issue of issues) issue.current = false;
    }
    const index = issues.findIndex((issue) => issue.slug === next.slug);
    if (index >= 0) issues[index] = next;
    else issues.unshift(next);
    await writeJson("newsletter.json", issues);
    return { ok: true as const, issue: next };
  });
}

export function deleteNewsletter(slug: string) {
  return enqueue(async () => {
    const issues = await readJson<NewsletterIssue[]>("newsletter.json", []);
    await writeJson(
      "newsletter.json",
      issues.filter((issue) => issue.slug !== slug),
    );
    return { ok: true as const };
  });
}

export function setCurrentNewsletter(slug: string) {
  return enqueue(async () => {
    const issues = await readJson<NewsletterIssue[]>("newsletter.json", []);
    if (!issues.some((issue) => issue.slug === slug)) {
      return { ok: false as const, error: "Not found", status: 404 };
    }
    for (const issue of issues) {
      issue.current = issue.slug === slug;
      if (issue.slug === slug) issue.status = "published";
    }
    await writeJson("newsletter.json", issues);
    return { ok: true as const };
  });
}

export function saveHomepage(input: Partial<HomepageConfig>) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const current = await readJson<HomepageConfig>("homepage.json", defaultHomepage([]));
    const next: HomepageConfig = {
      ...current,
      ...input,
      leadIds: (input.leadIds || current.leadIds || []).slice(0, 3),
      expertTalkIds: (input.expertTalkIds || current.expertTalkIds || []).slice(0, 3),
      forumPostIds: (input.forumPostIds || current.forumPostIds || []).slice(0, 3),
      sectionOrder: input.sectionOrder?.length ? input.sectionOrder : current.sectionOrder,
      hiddenSections: input.hiddenSections || current.hiddenSections || [],
      trendingDays: Number(input.trendingDays ?? current.trendingDays ?? 7) || 7,
      pinnedTrendingIds: input.pinnedTrendingIds || current.pinnedTrendingIds || [],
    };
    await writeJson("homepage.json", next);
    const settings = await readJson<AdminSettings>("settings.json", defaultSettings());
    settings.trendingDays = next.trendingDays;
    await writeJson("settings.json", settings);
    return { ok: true as const, homepage: next };
  });
}

export function saveMedia(input: Partial<MediaAsset>) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const media = await readJson<MediaAsset[]>("media.json", []);
    const id = String(input.id || randomUUID());
    const next: MediaAsset = {
      id,
      url: String(input.url || "").trim(),
      alt: String(input.alt || "").trim(),
      caption: String(input.caption || ""),
      credit: String(input.credit || ""),
      focusX: clampFocus(input.focusX),
      focusY: clampFocus(input.focusY),
      createdAt: media.find((item) => item.id === id)?.createdAt || new Date().toISOString(),
    };
    if (!next.url) return { ok: false as const, error: "Image URL is required.", status: 400 };
    if (!next.alt) return { ok: false as const, error: "Alt text is required.", status: 400 };
    const index = media.findIndex((item) => item.id === id);
    if (index >= 0) media[index] = next;
    else media.unshift(next);
    await writeJson("media.json", media);
    return { ok: true as const, asset: next };
  });
}

function clampFocus(value: unknown) {
  const n = Number(value);
  if (Number.isNaN(n)) return 50;
  return Math.min(100, Math.max(0, n));
}

export function deleteMedia(id: string) {
  return enqueue(async () => {
    const media = await readJson<MediaAsset[]>("media.json", []);
    await writeJson(
      "media.json",
      media.filter((item) => item.id !== id),
    );
    return { ok: true as const };
  });
}

export function saveChrome(input: SiteChrome) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const next: SiteChrome = {
      navItems: (input.navItems || [])
        .map((item) => ({
          href: String(item.href || "").trim(),
          label: String(item.label || "").trim(),
          key: slugify(String(item.key || item.label || item.href)) || "link",
          accent: Boolean(item.accent),
        }))
        .filter((item) => item.href && item.label),
      footerColumns: (input.footerColumns || [])
        .map((column) => ({
          title: String(column.title || "").trim(),
          links: (column.links || [])
            .map((link) => ({ label: String(link.label || "").trim(), href: String(link.href || "").trim() }))
            .filter((link) => link.label && link.href),
        }))
        .filter((column) => column.title),
      legalLinks: (input.legalLinks || [])
        .map((link) => ({ label: String(link.label || "").trim(), href: String(link.href || "").trim() }))
        .filter((link) => link.label && link.href),
    };
    await writeJson("chrome.json", next);
    return { ok: true as const, chrome: next };
  });
}

export function saveSettings(input: Partial<AdminSettings>) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const current = await readJson<AdminSettings>("settings.json", defaultSettings());
    const next: AdminSettings = {
      forumDigest: input.forumDigest === "daily" ? "daily" : input.forumDigest === "instant" ? "instant" : current.forumDigest,
      trendingDays: Math.max(1, Number(input.trendingDays ?? current.trendingDays) || 7),
    };
    await writeJson("settings.json", next);
    const homepage = await readJson<HomepageConfig>("homepage.json", defaultHomepage([]));
    homepage.trendingDays = next.trendingDays;
    await writeJson("homepage.json", homepage);
    return { ok: true as const, settings: next };
  });
}

export function addSubscriber(input: { email: string; source?: string; role?: string; status?: Subscriber["status"] }) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const subscribers = await readJson<Subscriber[]>("subscribers.json", []);
    const email = input.email.trim().toLowerCase();
    const existing = subscribers.find((item) => item.email === email);
    if (existing) {
      existing.source = input.source || existing.source;
      existing.role = input.role || existing.role;
      if (input.status) existing.status = input.status;
      await writeJson("subscribers.json", subscribers);
      return existing;
    }
    const item: Subscriber = {
      id: randomUUID(),
      email,
      status: input.status || "pending",
      source: input.source || "website",
      role: input.role,
      createdAt: new Date().toISOString(),
    };
    subscribers.unshift(item);
    await writeJson("subscribers.json", subscribers);
    return item;
  });
}

export function addContact(input: { name: string; email: string; message: string }) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const contacts = await readJson<ContactMessage[]>("contacts.json", []);
    const item: ContactMessage = {
      id: randomUUID(),
      name: input.name.trim(),
      email: input.email.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
    };
    contacts.unshift(item);
    await writeJson("contacts.json", contacts);
    return item;
  });
}

export function savePush(input: Omit<PushCampaign, "id" | "createdAt"> & { id?: string }) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const pushes = await readJson<PushCampaign[]>("pushes.json", []);
    const item: PushCampaign = {
      id: input.id || randomUUID(),
      title: input.title,
      body: input.body,
      url: input.url || "",
      status: input.status,
      createdAt: new Date().toISOString(),
      sentAt: input.sentAt,
      error: input.error,
    };
    pushes.unshift(item);
    await writeJson("pushes.json", pushes);
    return item;
  });
}

export function applyTrending(views: { id: string; views: number }[], pinnedIds: string[]) {
  return enqueue(async () => {
    const articles = await readJson<CmsArticle[]>("articles.json", []);
    for (const row of views) {
      const article = articles.find((item) => item.id === row.id);
      if (article) article.views = row.views;
    }
    await writeJson("articles.json", articles);
    const homepage = await readJson<HomepageConfig>("homepage.json", defaultHomepage([]));
    homepage.pinnedTrendingIds = pinnedIds;
    await writeJson("homepage.json", homepage);
    return { ok: true as const };
  });
}

export function addReaderToken(email: string, purpose: ReaderToken["purpose"]) {
  return enqueue(async () => {
    seedStoreIfEmpty();
    const tokens = await readJson<ReaderToken[]>("reader-tokens.json", []);
    const item: ReaderToken = {
      email: email.trim().toLowerCase(),
      token: randomUUID(),
      purpose,
      createdAt: new Date().toISOString(),
    };
    tokens.unshift(item);
    await writeJson("reader-tokens.json", tokens.slice(0, 200));
    return item;
  });
}

export function consumeReaderToken(token: string, purpose: ReaderToken["purpose"]) {
  return enqueue(async () => {
    const tokens = await readJson<ReaderToken[]>("reader-tokens.json", []);
    const found = tokens.find((item) => item.token === token && item.purpose === purpose);
    if (!found) return null;
    await writeJson(
      "reader-tokens.json",
      tokens.filter((item) => item.token !== token),
    );
    return found;
  });
}

export async function getArticleByPreviewToken(token: string) {
  const store = await getStore();
  return store.articles.find((article) => article.previewToken === token) || null;
}

export function listRoutableArticleIds(): string[] {
  const snap = readPublicSnapshotSync();
  if (snap?.fromCms) return snap.articles.map((article) => article.id);
  return SOURCE_ARTICLES.map((article) => article.id);
}

export function listNewsletterSlugs(): string[] {
  const snap = readPublicSnapshotSync();
  if (snap?.fromCms && snap.newsletters.length) return snap.newsletters.map((issue) => issue.slug);
  return NEWSLETTER_ISSUES.map((issue) => issue.slug);
}
