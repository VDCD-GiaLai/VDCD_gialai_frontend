import { articlePath } from "@/lib/utils";
import type { MetadataRoute } from "next";
import { API_BASE_URL } from "@/config/env";
import { SITE_URL } from "@/lib/seo-metadata";

// Tạo mới mỗi lần gọi: bản ISR đã kẹt ở lần build đầu, thiếu các bài SEO
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/about-us",
  "/solution",
  "/contact",
  "/programs",
  "/projects",
  "/news",
  "/blog",
  "/careers",
];

/** [đường dẫn API, đường dẫn trang chi tiết] */
const DETAIL_SECTIONS = [
  ["/solutions", "/solution"],
  ["/projects", "/projects"],
  ["/programs", "/programs"],
] as const;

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
  const [news, blog, seo, ...details] = await Promise.all([
    getJson("/articles?limit=100"),
    getJson("/articles?category=Blog&limit=100"),
    getJson("/articles/seo-links"),
    ...DETAIL_SECTIONS.map(([path]) => getJson(`${path}?limit=100`)),
  ]);
  const articles: SitemapArticle[] = [
    ...(news?.items ?? []),
    ...(blog?.items ?? []),
    ...(Array.isArray(seo) ? seo : []),
  ];

  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path || "/"}` })),
    ...DETAIL_SECTIONS.flatMap(([, web], i) => {
      const items: SitemapArticle[] =
        details[i]?.items ?? details[i]?.data ?? [];
      return items.map((item) => ({
        url: `${SITE_URL}${web}/${item.slug.replace(/^\/+|\/+$/g, "")}`,
        lastModified: item.updatedAt,
      }));
    }),
    ...articles.map((a) => ({
      url: `${SITE_URL}${articlePath(a)}`,
      lastModified: a.updatedAt,
    })),
  ];
}
