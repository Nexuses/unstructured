import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getAuthors } from "@/lib/authors";
import {
  getAllArticles,
  getNewsletterIssues,
  getSubtopics,
  getTopicList,
} from "@/lib/content";
import { getSiteUrl } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/latest",
  "/trending",
  "/topics",
  "/expert-talks",
  "/classroom-cases",
  "/explainers",
  "/reading-lists",
  "/newsletter",
  "/the-forum",
  "/for-parents",
  "/for-teachers",
  "/for-leaders",
  "/about",
  "/write-for-us",
  "/contact",
  "/accessibility",
  "/help",
  "/privacy",
  "/cookies",
  "/terms",
  "/copyright",
  "/search",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");

  const site = getSiteUrl();
  const urls: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${site}${path || "/"}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.6,
  }));

  for (const topic of getTopicList()) {
    urls.push({
      url: `${site}/topics/${topic.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    });
    for (const sub of getSubtopics(topic.slug)) {
      urls.push({
        url: `${site}/topics/${topic.slug}/${sub.slug}`,
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
  }

  for (const issue of getNewsletterIssues()) {
    urls.push({
      url: `${site}/newsletter/${issue.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const article of getAllArticles()) {
    urls.push({
      url: `${site}/articles/${article.id}`,
      lastModified: new Date(`${article.dt}T00:00:00.000Z`),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const author of getAuthors()) {
    urls.push({
      url: `${site}/authors/${author.slug}`,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  return urls;
}
