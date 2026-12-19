import type { Metadata } from "next";
import { ProgramsPageContent } from "@/components/programs/programs-page-content";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Chương trình Đổi mới Sáng tạo | VDCD Gia Lai",
    description:
      "Khám phá các chương trình chiến lược của VDCD Group — chuyển đổi số nông nghiệp, đô thị thông minh, đào tạo kỹ năng số và năng lượng tái tạo cho Tây Nguyên.",
    path: "/programs",
    type: "website",
    pageBannerKey: "programs",
    keywords: [
      "Chương trình VDCD",
      "Đổi mới sáng tạo",
      "Chuyển đổi số",
      "Gia Lai",
      "Tây Nguyên",
      "Nông nghiệp thông minh",
      "Đô thị thông minh",
    ],
  });
}

export default function ProgramsPage() {
  return <ProgramsPageContent />;
}
