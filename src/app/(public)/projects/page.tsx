import type { Metadata } from "next";
import { ProjectsPageContent } from "@/components/projects/projects-page-content";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title:
      "Dự án tiêu biểu | VDCD Gia Lai – Giám sát & Chuyển đổi số công trình",
    description:
      "Khám phá những dự án trọng điểm VDCD đã triển khai trên toàn quốc — từ sân bay quốc tế, khu kinh tế chiến lược đến bảo tồn di sản văn hóa.",
    path: "/projects",
    type: "website",
    pageBannerKey: "projects",
    keywords: [
      "Dự án VDCD",
      "AutoTimelapse",
      "Giám sát công trình",
      "Chuyển đổi số",
      "BIM",
      "GIS",
      "Drone khảo sát",
    ],
  });
}

export default function ProjectsPage() {
  return <ProjectsPageContent />;
}
