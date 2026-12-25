import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchArticleBySlugFromApi,
  fetchArticlesFromApi,
} from "@/services/article.service";
import { MOCK_ARTICLES } from "@/data/news.data";
import { ArticleDetailContent } from "@/components/news/detail/article-detail-content";
import { ArticleJsonLd } from "@/components/news/detail/article-json-ld";
import {
  buildPageMetadata,
  findFirstImageInBlocks,
  pageTitle,
} from "@/lib/seo-metadata";
import { articlePath } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/* ────────────────────────────────────────────────────────
   Dynamic Metadata
   ──────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticleBySlugFromApi(slug);

  if (!article || !article.isPublished) {
    return buildPageMetadata({
      title: "Bài viết không tồn tại | VDCD Gia Lai",
      description: "Không tìm thấy nội dung bài viết.",
      path: `/news/${slug}`,
      pageBannerKey: "news",
    });
  }

  const title = article.metaTitle || pageTitle(article.title);
  const description =
    article.metaDescription ||
    article.excerpt ||
    "Thông tin chi tiết, tin tức và giải pháp chuyển đổi số tại VDCD Group";

  const contentBlocks =
    typeof article.content === "object" &&
    article.content &&
    "blocks" in article.content
      ? article.content.blocks
      : undefined;

  const ogImage = article.thumbnail || findFirstImageInBlocks(contentBlocks);

  const keywords = article.tags
    ? article.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return buildPageMetadata({
    title,
    description,
    path: articlePath({ slug, category: article.category }),
    type: "article",
    imageUrl: ogImage,
    pageBannerKey: "news",
    updatedAt: article.updatedAt || article.publishedAt,
    publishedTime: article.publishedAt || undefined,
    imageAlt: article.title,
    keywords,
  });
}

export const revalidate = 60;

/* ────────────────────────────────────────────────────────
   Static Params
   ──────────────────────────────────────────────────────── */

export function generateStaticParams() {
  return MOCK_ARTICLES.filter((article) => article.isPublished).map(
    (article) => ({
      slug: article.slug,
    }),
  );
}

/* ────────────────────────────────────────────────────────
   Page Component (Server Component)
   ──────────────────────────────────────────────────────── */

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await fetchArticleBySlugFromApi(slug);

  // Không cho phép truy cập bài viết ở bản nháp (draft / unpublished)
  if (!article || !article.isPublished) {
    notFound();
  }

  // Related articles fallback
  let relatedArticles = article.relatedArticles ?? [];
  if (relatedArticles.length === 0) {
    const allArticlesRes = await fetchArticlesFromApi({
      limit: 6,
      category: article.category || undefined,
    });
    relatedArticles = allArticlesRes.items
      .filter((a) => a.id !== article.id && a.slug !== article.slug)
      .slice(0, 4);
  }

  return (
    <>
      <ArticleJsonLd article={article} />
      <ArticleDetailContent
        article={article}
        relatedArticles={relatedArticles}
      />
    </>
  );
}
