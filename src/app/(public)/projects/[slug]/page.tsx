import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS_DATA, getProjectById } from "@/data/projects.data";
import { fetchProjectBySlugFromApi } from "@/services/project.service";
import { ProjectDetailContent } from "@/components/projects/detail/project-detail-content";
import { buildPageMetadata, findFirstImageInBlocks } from "@/lib/seo-metadata";

/* ────────────────────────────────────────────────────────
   Dynamic metadata
   ──────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project =
    (await fetchProjectBySlugFromApi(slug)) || getProjectById(slug);

  if (!project) {
    return buildPageMetadata({
      title: "Dự án không tồn tại | VDCD Gia Lai",
      description: "Không tìm thấy thông tin dự án.",
      path: `/projects/${slug}`,
      pageBannerKey: "projects",
    });
  }

  const title = project.metaTitle || `${project.title} | Dự án VDCD Group`;
  const description =
    project.metaDescription ||
    project.description ||
    project.overview ||
    "Chi tiết dự án chuyển đổi số công trình tại VDCD Group";

  const contentBlocks =
    typeof project.content === "object" ? project.content?.blocks : undefined;
  const ogImage =
    project.coverImage ||
    project.thumbnail ||
    findFirstImageInBlocks(contentBlocks);

  const updatedAt = (project as { updatedAt?: string }).updatedAt;

  return buildPageMetadata({
    title,
    description,
    path: `/projects/${slug}`,
    type: "article",
    imageUrl: ogImage,
    pageBannerKey: "projects",
    updatedAt,
    imageAlt: project.title,
    keywords: [
      project.title,
      project.category,
      project.location,
      "VDCD",
      "Giám sát công trình",
      "Chuyển đổi số",
    ].filter((k): k is string => Boolean(k)),
  });
}

export const revalidate = 60;

/* ────────────────────────────────────────────────────────
   Static params for all known projects
   ──────────────────────────────────────────────────────── */

export function generateStaticParams() {
  return PROJECTS_DATA.map((p) => ({ slug: p.id }));
}

/* ────────────────────────────────────────────────────────
   Page component
   ──────────────────────────────────────────────────────── */

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project =
    (await fetchProjectBySlugFromApi(slug)) || getProjectById(slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetailContent slug={slug} initialProject={project} />;
}
