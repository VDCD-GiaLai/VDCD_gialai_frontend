import type { Metadata } from "next";
import { CareersPageContent } from "@/components/careers/careers-page-content";
import { OPEN_POSITIONS } from "@/data/careers.data";
import { fetchJobBySlugFromApi } from "@/services/job.service";
import { buildPageMetadata } from "@/lib/seo-metadata";

interface CareersPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  searchParams,
}: CareersPageProps): Promise<Metadata> {
  const resolvedParams = await searchParams;
  const jobId =
    typeof resolvedParams.job === "string" ? resolvedParams.job : undefined;

  const targetJob = jobId
    ? (await fetchJobBySlugFromApi(jobId).catch(() => null)) ||
      OPEN_POSITIONS.find((j) => j.id === jobId || j.slug === jobId)
    : null;

  if (targetJob) {
    const title = `[Tuyển dụng] ${targetJob.title} — VDCD Gia Lai`;
    const description = `Vị trí: ${targetJob.title} | Phòng ban: ${targetJob.department} | Địa điểm: ${targetJob.location} | Mức lương: ${targetJob.salary || "Thỏa thuận"}. Xem chi tiết mô tả công việc & nộp CV trực tuyến ngay!`;

    return buildPageMetadata({
      title,
      description,
      path: `/careers?job=${encodeURIComponent(targetJob.slug || targetJob.id)}`,
      type: "article",
      pageBannerKey: "careers",
      imageAlt: targetJob.title,
    });
  }

  return buildPageMetadata({
    title: "Tuyển dụng | VDCD Gia Lai — Cơ hội nghề nghiệp & Chuyển đổi số",
    description:
      "Khám phá các cơ hội nghề nghiệp tại VDCD Gia Lai. Gia nhập đội ngũ tiên phong chuyển đổi số, xây dựng hệ sinh thái công nghệ tại Tây Nguyên.",
    path: "/careers",
    type: "website",
    pageBannerKey: "careers",
    imageAlt: "Tuyển dụng VDCD Gia Lai",
    keywords: [
      "Tuyển dụng VDCD",
      "Việc làm Gia Lai",
      "Tuyển dụng công nghệ",
      "VDCD Group careers",
      "Việc làm Tây Nguyên",
      "Chuyển đổi số",
    ],
  });
}

export default function CareersPage() {
  return <CareersPageContent />;
}
