import type { Metadata } from "next";
import { NewsGrid } from "@/components/news/news-grid";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/news/news.css";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Blog đổi mới sáng tạo và chuyển đổi số | VDCD Gia Lai",
    description:
      "Góc nhìn và phân tích về đổi mới sáng tạo, chuyển đổi số từ VDCD Gia Lai.",
    path: "/blog",
    type: "website",
    pageBannerKey: "news",
  });
}

export default function BlogPage() {
  return (
    <div className="w-full min-h-screen bg-white dark:bg-zinc-950 pt-24 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#011A42] dark:text-zinc-100">
          Blog
        </h1>
        <p className="mt-2 text-sm text-secondary dark:text-zinc-400">
          Góc nhìn và phân tích về đổi mới sáng tạo, chuyển đổi số.
        </p>
      </div>
      <NewsGrid category="Blog" />
    </div>
  );
}
