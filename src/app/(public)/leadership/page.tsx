import type { Metadata } from "next";
import { LeadershipContent } from "@/components/leadership/leadership-content";
import { fetchOrganizationInfoFromApi } from "@/services/hero.service";
import { buildPageMetadata } from "@/lib/seo-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const orgInfo = await fetchOrganizationInfoFromApi().catch(() => null);
  const leaderImage =
    orgInfo?.leader?.avatarUrl?.trim() || "/about-us/sep-cao-quan-vu.webp";

  return buildPageMetadata({
    title: "Đội ngũ lãnh đạo | Trung tâm Đổi mới Sáng tạo Gia Lai",
    description:
      "Đội ngũ lãnh đạo Trung tâm Đổi mới Sáng tạo Gia Lai — những người dẫn dắt chiến lược đổi mới sáng tạo và chuyển đổi số cho tỉnh Gia Lai và khu vực Tây Nguyên.",
    path: "/leadership",
    type: "website",
    imageUrl: leaderImage,
    pageBannerKey: "about",
    imageAlt: orgInfo?.leader?.name || "Đội ngũ lãnh đạo VDCD Gia Lai",
  });
}

export default async function LeadershipPage() {
  const orgInfo = await fetchOrganizationInfoFromApi().catch(() => null);
  return <LeadershipContent leader={orgInfo?.leader} />;
}
