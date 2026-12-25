import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchSolutionBySlugFromApi,
  fetchRelatedSolutionsFromApi,
} from "@/services/solution.service";
import { ALL_MOCK_SOLUTIONS } from "@/data/solutions.data";
import { SolutionDetailContent } from "@/components/solution/detail/solution-detail-content";
import {
  buildPageMetadata,
  findFirstImageInBlocks,
  pageTitle,
} from "@/lib/seo-metadata";

/* ────────────────────────────────────────────────────────
   Dynamic Metadata
   ──────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = await fetchSolutionBySlugFromApi(slug);

  if (!solution || solution.isPublished === false) {
    return buildPageMetadata({
      title: "Giải pháp không tồn tại | VDCD Gia Lai",
      description: "Không tìm thấy nội dung giải pháp công nghệ số.",
      path: `/solution/${slug}`,
      pageBannerKey: "solutions",
    });
  }

  const title = solution.metaTitle || pageTitle(solution.title);
  const description =
    solution.metaDescription ||
    solution.shortDescription ||
    "Giải pháp công nghệ số và chuyển đổi số chuyên sâu tại VDCD Gia Lai";

  const contentBlocks =
    typeof solution.content === "object" ? solution.content?.blocks : undefined;
  const ogImage = solution.thumbnail || findFirstImageInBlocks(contentBlocks);

  return buildPageMetadata({
    title,
    description,
    path: `/solution/${slug}`,
    type: "article",
    imageUrl: ogImage,
    pageBannerKey: "solutions",
    updatedAt: (solution as { updatedAt?: string }).updatedAt,
    imageAlt: solution.title,
  });
}

export const revalidate = 60;

/* ────────────────────────────────────────────────────────
   Static Params
   ──────────────────────────────────────────────────────── */

export function generateStaticParams() {
  return ALL_MOCK_SOLUTIONS.filter((s) => s.isPublished !== false).map((s) => ({
    slug: s.slug,
  }));
}

/* ────────────────────────────────────────────────────────
   Page Component
   ──────────────────────────────────────────────────────── */

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = await fetchSolutionBySlugFromApi(slug);

  if (!solution || solution.isPublished === false) {
    notFound();
  }

  const relatedSolutions = await fetchRelatedSolutionsFromApi(
    slug,
    solution.field?.id,
    4,
  );

  return (
    <SolutionDetailContent
      solution={solution}
      relatedSolutions={relatedSolutions}
    />
  );
}
