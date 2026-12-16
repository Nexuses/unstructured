export type AudienceCode = "P" | "T" | "L" | "E";

export type ArticleFormat =
  | "Expert Talk"
  | "Classroom Case"
  | "Explainer"
  | "The Big Idea"
  | "Reading List";

export type WhatThisMeans = {
  parents: string[];
  teachers: string[];
  leaders: string[];
};

export type SourceLink = {
  title: string;
  url: string;
};

export type ReadingListItem = {
  id: string;
  headline: string;
  url: string;
  source: string;
  description: string;
};

export type ArticleReadingItem = {
  id: string;
  title: string;
  note?: string;
  href?: string;
};

export type Article = {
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
  body?: string;
  bodyHtml?: string;
  readingListItems?: ArticleReadingItem[];
  readingItems?: ReadingListItem[];
  seoTitle?: string;
  seoDescription?: string;
  inBrief?: string[];
  whatThisMeans?: WhatThisMeans;
  sources?: SourceLink[];
  authorBio?: string;
  authorRole?: string;
  views?: number;
  updatedAt?: string;
};

export type ForumPost = {
  id: string;
  type: "Question" | "Feedback" | "Suggestion";
  tp: string;
  who: string;
  role: string;
  city: string;
  ago: string;
  q: string;
  a: string;
  link: string;
};

export type Topic = {
  slug: string;
  name: string;
  description: string;
  tipBlock?: number;
};
