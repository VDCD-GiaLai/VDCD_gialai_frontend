import type { Metadata } from "next";
import { LeadershipContent } from "@/components/leadership/leadership-content";
import { buildPageMetadata } from "@/lib/seo-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Đội ngũ lãnh đạo | Trung tâm Đổi mới Sáng tạo Gia Lai",
    description:
      "Đội ngũ lãnh đạo Trung tâm Đổi mới Sáng tạo Gia Lai — những người dẫn dắt chiến lược đổi mới sáng tạo và chuyển đổi số cho tỉnh Gia Lai và khu vực Tây Nguyên.",
    path: "/leadership",
    type: "website",
  });
}

export default function LeadershipPage() {
  return <LeadershipContent />;
}
