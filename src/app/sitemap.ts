import { articlePath } from "@/lib/utils";
import type { MetadataRoute } from "next";
import { API_BASE_URL } from "@/config/env";
import { SITE_URL } from "@/lib/seo-metadata";

// Tạo mới mỗi lần gọi: bản ISR đã kẹt ở lần build đầu, thiếu các bài SEO
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/about-us",
  "/contact",
  "/programs",
  "/projects",
  "/news",
  "/blog",
  "/careers",
];

interface SitemapArticle {
  category?: string | null;
  slug: string;
  updatedAt?: string;
}

async function getJson(path: string) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    // API lỗi thì sitemap vẫn còn các trang tĩnh
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, blog, seo] = await Promise.all([
    getJson("/articles?limit=100"),
    getJson("/articles?category=Blog&limit=100"),
    getJson("/articles/seo-links"),
  ]);
  const articles: SitemapArticle[] = [
    ...(news?.items ?? []),
    ...(blog?.items ?? []),
    ...(Array.isArray(seo) ? seo : []),
  ];

  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path || "/"}` })),
    ...articles.map((a) => ({
      url: `${SITE_URL}${articlePath(a)}`,
      lastModified: a.updatedAt,
    })),
  ];
}
