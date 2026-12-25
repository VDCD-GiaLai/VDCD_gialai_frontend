import { SITE_NAME, SITE_URL, toAbsoluteSiteUrl } from "@/lib/seo-metadata";
import { articlePath } from "@/lib/utils";
import type { ArticleDetail } from "@/types";

/** Dữ liệu cấu trúc Article và Breadcrumb cho bài tin tức, blog */
export function ArticleJsonLd({ article }: { article: ArticleDetail }) {
  const url = `${SITE_URL}${articlePath(article)}`;
  const isBlog = article.category === "Blog";
  const publisher = { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
  const data = [
    {
      "@context": "https://schema.org",
      "@type": isBlog ? "BlogPosting" : "NewsArticle",
      headline: article.title,
      description: article.excerpt || undefined,
      image: article.thumbnail
        ? [toAbsoluteSiteUrl(article.thumbnail)]
        : undefined,
      datePublished: article.publishedAt || undefined,
      dateModified: article.updatedAt || article.publishedAt || undefined,
      author: publisher,
      publisher,
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Trang chủ", SITE_URL],
        isBlog ? ["Blog", `${SITE_URL}/blog`] : ["Tin tức", `${SITE_URL}/news`],
        [article.title, url],
      ].map(([name, item], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item,
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // Chặn "</script>" trong tiêu đề thoát khỏi thẻ
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
