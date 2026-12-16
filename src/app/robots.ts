import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getSiteUrl } from "@/lib/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  "use cache";
  cacheLife("max");

  const site = getSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account/", "/api/"],
    },
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
