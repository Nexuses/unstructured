import type { Article, ForumPost } from "@/lib/types";
import type { NavItemConfig, ChromeColumn, ChromeLink } from "@/lib/cms/types";

export type PublicNewsletter = {
  slug: string;
  month: string;
  title: string[];
  bg: string;
  img: string;
  note: string;
  ids: string[];
  current: boolean;
};

export type PublicHomepage = {
  leadIds: string[];
  expertTalkIds: string[];
  forumPostIds: string[];
  sectionOrder: string[];
  hiddenSections: string[];
  trendingDays: number;
  trendingIds: string[];
};

export type PublicSnapshot = {
  fromCms: boolean;
  articles: Article[];
  forum: ForumPost[];
  newsletters: PublicNewsletter[];
  homepage: PublicHomepage;
  chrome: {
    navItems: NavItemConfig[];
    footerColumns: ChromeColumn[];
    legalLinks: ChromeLink[];
  };
};

type Reader = () => PublicSnapshot | null;

let reader: Reader | null = null;
let installed: PublicSnapshot | null = null;

export function registerDiskReader(fn: Reader) {
  reader = fn;
}

export function installPublicSnapshot(snapshot: PublicSnapshot | null) {
  installed = snapshot;
}

/** Server reads the CMS files. The browser uses the snapshot passed into the shell. */
export function getInstalledSnapshot(): PublicSnapshot | null {
  if (typeof window === "undefined" && reader) {
    const disk = reader();
    if (disk) return disk;
  }
  return installed;
}
