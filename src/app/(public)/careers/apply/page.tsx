import type { Metadata } from "next";
import { RecruitmentApplyPageContent } from "@/components/careers/recruitment-apply-page-content";
import { OPEN_POSITIONS } from "@/data/careers.data";
import { fetchJobBySlugFromApi } from "@/services/job.service";
import { buildPageMetadata } from "@/lib/seo-metadata";

interface ApplyPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  searchParams,
}: ApplyPageProps): Promise<Metadata> {
  const resolvedParams = await searchParams;
  const positionId =
    typeof resolvedParams.position === "string"
      ? resolvedParams.position
      : undefined;

  const targetJob = positionId
    ? (await fetchJobBySlugFromApi(positionId).catch(() => null)) ||
      OPEN_POSITIONS.find((j) => j.id === positionId || j.slug === positionId)
    : null;

  if (targetJob) {
    return buildPageMetadata({
      title: `[Ứng tuyển] ${targetJob.title} — VDCD Gia Lai`,
      description: `Nộp hồ sơ ứng tuyển trực tuyến vị trí ${targetJob.title} (${targetJob.department} - ${targetJob.location}) tại VDCD Gia Lai.`,
      path: `/careers/apply?position=${encodeURIComponent(targetJob.slug || targetJob.id)}`,
      type: "website",
      pageBannerKey: "careers",
      imageAlt: targetJob.title,
    });
  }

  return buildPageMetadata({
    title: "Ứng tuyển | VDCD Gia Lai — Nộp hồ sơ trực tuyến",
    description:
      "Nộp hồ sơ ứng tuyển trực tuyến tại VDCD Gia Lai. Điền thông tin cá nhân, đính kèm CV và gửi hồ sơ nhanh chóng.",
    path: "/careers/apply",
    type: "website",
    pageBannerKey: "careers",
    keywords: [
      "Ứng tuyển VDCD",
      "Nộp hồ sơ tuyển dụng",
      "VDCD Gia Lai careers",
      "Việc làm Gia Lai",
    ],
  });
}

export default function RecruitmentApplyPage() {
  return <RecruitmentApplyPageContent />;
}
