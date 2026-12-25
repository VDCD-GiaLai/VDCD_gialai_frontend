import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchProgramBySlugFromApi,
  fetchRelatedProgramsFromApi,
} from "@/services/program.service";
import { MOCK_PROGRAMS } from "@/data/programs.data";
import { ProgramDetailContent } from "@/components/programs/detail/program-detail-content";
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
  const program = await fetchProgramBySlugFromApi(slug);

  if (!program || program.isPublished === false) {
    return buildPageMetadata({
      title: "Chương trình không tồn tại | VDCD Gia Lai",
      description: "Không tìm thấy nội dung chương trình đổi mới sáng tạo.",
      path: `/programs/${slug}`,
      pageBannerKey: "programs",
    });
  }

  const title = program.metaTitle || `${program.title} | VDCD Gia Lai`;
  const description =
    program.metaDescription ||
    program.shortDescription ||
    "Chương trình chiến lược chuyển đổi số và đổi mới sáng tạo tại VDCD Group";

  const contentBlocks =
    typeof program.content === "object" ? program.content?.blocks : undefined;
  const ogImage = program.thumbnail || findFirstImageInBlocks(contentBlocks);

  return buildPageMetadata({
    title,
    description,
    path: `/programs/${slug}`,
    type: "article",
    imageUrl: ogImage,
    pageBannerKey: "programs",
    updatedAt: (program as { updatedAt?: string }).updatedAt,
    imageAlt: program.title,
  });
}

export const revalidate = 60;

/* ────────────────────────────────────────────────────────
   Static Params
   ──────────────────────────────────────────────────────── */

export function generateStaticParams() {
  return MOCK_PROGRAMS.filter((p) => p.isPublished !== false).map((p) => ({
    slug: p.slug,
  }));
}

/* ────────────────────────────────────────────────────────
   Page Component
   ──────────────────────────────────────────────────────── */

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await fetchProgramBySlugFromApi(slug);

  if (!program || program.isPublished === false) {
    notFound();
  }

  const relatedPrograms = await fetchRelatedProgramsFromApi(
    slug,
    program.field?.id,
    4,
  );

  return (
    <ProgramDetailContent program={program} relatedPrograms={relatedPrograms} />
  );
}
