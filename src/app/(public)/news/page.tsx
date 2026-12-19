import type { Metadata } from "next";
import { NewsPageContent } from "@/components/news/news-page-content";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Tin tức & Bài viết | VDCD Gia Lai — Đổi mới sáng tạo",
    description:
      "Cập nhật tin tức, sự kiện và câu chuyện đổi mới sáng tạo từ VDCD Group — nơi công nghệ gặp gỡ phát triển bền vững.",
    path: "/news",
    type: "website",
    pageBannerKey: "news",
    keywords: [
      "Tin tức VDCD",
      "VDCD Gia Lai",
      "Đổi mới sáng tạo",
      "Chuyển đổi số",
      "Tây Nguyên",
      "Công nghệ",
      "Sự kiện",
    ],
  });
}

export default function NewsPage() {
  return <NewsPageContent />;
}
