import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchSlideDetailBlogBySlugFromApi,
  fetchSlideDetailBlogsFromApi,
} from "@/services/slide-detail-blog.service";
import { MOCK_SLIDE_DETAIL_BLOGS } from "@/data/slide-detail-blog.data";
import { SlideDetailContent } from "@/components/slides/detail/slide-detail-content";
import { buildPageMetadata, findFirstImageInBlocks } from "@/lib/seo-metadata";

/* ────────────────────────────────────────────────────────
   Dynamic Metadata
   ──────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await fetchSlideDetailBlogBySlugFromApi(slug);

  if (!blog || !blog.isPublished) {
    return buildPageMetadata({
      title: "Bài viết không tồn tại | VDCD Gia Lai",
      description: "Không tìm thấy nội dung bài viết chi tiết slide.",
      path: `/slides/${slug}`,
    });
  }

  const title = blog.seoTitle || `${blog.title} | VDCD Gia Lai`;
  const description =
    blog.metaDescription ||
    blog.excerpt ||
    "Thông tin chi tiết dự án và công nghệ chuyển đổi số tại VDCD Group";

  const ogImage =
    blog.heroImageUrl || findFirstImageInBlocks(blog.content?.blocks);

  return buildPageMetadata({
    title,
    description,
    path: `/slides/${slug}`,
    type: "article",
    imageUrl: ogImage,
    updatedAt: blog.updatedAt || blog.publishedAt,
    publishedTime: blog.publishedAt,
    imageAlt: blog.title,
  });
}

export const revalidate = 5;

/* ────────────────────────────────────────────────────────
   Static Params
   ──────────────────────────────────────────────────────── */

export function generateStaticParams() {
  return MOCK_SLIDE_DETAIL_BLOGS.filter((blog) => blog.isPublished).map(
    (blog) => ({
      slug: blog.slug,
    }),
  );
}

/* ────────────────────────────────────────────────────────
   Page Component
   ──────────────────────────────────────────────────────── */

export default async function SlideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await fetchSlideDetailBlogBySlugFromApi(slug);

  // Không cho phép truy cập bài viết ở bản nháp (draft / unpublished)
  if (!blog || !blog.isPublished) {
    notFound();
  }

  const allBlogs = await fetchSlideDetailBlogsFromApi({ isPublished: true });
  const relatedBlogs = allBlogs
    .filter(
      (b) => Boolean(b.isPublished) && b.id !== blog.id && b.slug !== blog.slug,
    )
    .slice(0, 2);

  return (
    <SlideDetailContent
      blog={blog}
      relatedBlogs={relatedBlogs}
      allBlogs={allBlogs}
    />
  );
}
