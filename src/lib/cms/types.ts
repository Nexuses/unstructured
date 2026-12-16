import type { ArticleFormat, AudienceCode } from "@/lib/types";

export const ARTICLE_STATUSES = [
  "Draft",
  "In review",
  "Scheduled",
  "Published",
  "Updated",
  "Unpublished",
] as const;

export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export type WhatThisMeans = {
  parents: string[];
  teachers: string[];
  leaders: string[];
};

export type SourceLink = { title: string; url: string };

export type CmsReadingItem = {
  id: string;
  title: string;
  note?: string;
  href?: string;
};

export type ArticleSnapshot = {
  id: string;
  t: string;
  d: string;
  tp: string;
  sub: string;
  au: AudienceCode;
  by: string;
  dt: string;
  m: number;
  img: string;
  f?: ArticleFormat;
  status: ArticleStatus;
  scheduledAt: string | null;
  seoTitle: string;
  seoDescription: string;
  inBrief: string[];
  whatThisMeans: WhatThisMeans;
  sources: SourceLink[];
  bodyHtml: string;
  authorId: string;
  updatedAt: string;
  createdAt: string;
  views?: number;
  readingListItems?: CmsReadingItem[];
  previewToken: string;
};

export type ArticleRevision = {
  id: string;
  at: string;
  editor: string;
  snapshot: ArticleSnapshot;
};

export type CmsArticle = ArticleSnapshot & {
  revisions: ArticleRevision[];
};

export type AuthorLink = { label: string; url: string };

export type Author = {
  id: string;
  name: string;
  slug: string;
  role: string;
  bio: string;
  photo: string;
  links: AuthorLink[];
};

export type ForumSubmission = {
  id: string;
  type: "Question" | "Feedback" | "Suggestion";
  topic: string;
  role: string;
  firstName: string;
  city: string;
  email: string;
  text: string;
  status: "pending" | "published" | "rejected";
  answer?: string;
  relatedArticleId?: string;
  createdAt: string;
  flagged?: boolean;
  flagReasons?: string[];
  displayAgo?: string;
};

export type NewsletterIssue = {
  slug: string;
  month: string;
  title: string[];
  coverImg: string;
  note: string;
  articleIds: string[];
  current: boolean;
  status: "draft" | "published";
  bg?: string;
};

export const HOME_SECTION_IDS = [
  "lead",
  "latest",
  "trending",
  "forum",
  "expert",
  "newsletter",
  "topics",
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export type HomepageConfig = {
  leadIds: string[];
  expertTalkIds: string[];
  forumPostIds: string[];
  sectionOrder: string[];
  hiddenSections: string[];
  trendingDays: number;
  pinnedTrendingIds: string[];
};

export type ChromeLink = { label: string; href: string };
export type ChromeColumn = { title: string; links: ChromeLink[] };
export type NavItemConfig = {
  href: string;
  label: string;
  key: string;
  accent?: boolean;
};

export type SiteChrome = {
  navItems: NavItemConfig[];
  footerColumns: ChromeColumn[];
  legalLinks: ChromeLink[];
};

export type MediaAsset = {
  id: string;
  url: string;
  alt: string;
  caption: string;
  credit: string;
  focusX: number;
  focusY: number;
  createdAt: string;
};

export type PushCampaign = {
  id: string;
  title: string;
  body: string;
  url: string;
  status: "draft" | "sent" | "failed";
  createdAt: string;
  sentAt?: string;
  error?: string;
};

export type AdminSettings = {
  forumDigest: "instant" | "daily";
  trendingDays: number;
};

export type Subscriber = {
  id: string;
  email: string;
  status: "pending" | "subscribed";
  source: string;
  role?: string;
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export type ReaderToken = {
  email: string;
  token: string;
  purpose: "verify" | "reset";
  createdAt: string;
};

export type CmsData = {
  articles: CmsArticle[];
  authors: Author[];
  forum: ForumSubmission[];
  newsletter: NewsletterIssue[];
  homepage: HomepageConfig;
  chrome: SiteChrome;
  media: MediaAsset[];
  settings: AdminSettings;
  pushes: PushCampaign[];
  subscribers: Subscriber[];
  contacts: ContactMessage[];
  locks: Record<string, { email: string; at: string }>;
};

export function emptyWhat(): WhatThisMeans {
  return { parents: [], teachers: [], leaders: [] };
}
