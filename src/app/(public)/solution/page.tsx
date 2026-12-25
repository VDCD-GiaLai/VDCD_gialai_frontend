import type { Metadata } from "next";
import Link from "next/link";
import { MediaImg } from "@/components/ui/media-image";
import { fetchSolutionsFromApi } from "@/services/solution.service";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const revalidate = 60;

const DESCRIPTION =
  "Giải pháp chuyển đổi số tại Gia Lai: khảo sát UAV, bản đồ số GIS, trí tuệ nhân tạo, dữ liệu và giám sát thông minh cho chính quyền và doanh nghiệp.";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Giải pháp công nghệ số | VDCD Gia Lai",
    description: DESCRIPTION,
    path: "/solution",
    pageBannerKey: "solutions",
  });
}

export default async function SolutionsPage() {
  const solutions = (await fetchSolutionsFromApi(100)).filter(
    (s) => s.isPublished !== false,
  );

  return (
    <div className="w-full min-h-screen bg-white dark:bg-zinc-950 pt-24 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#011A42] dark:text-zinc-100">
          Giải pháp công nghệ số
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-secondary dark:text-zinc-400">
          {DESCRIPTION}
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/solution/${s.slug.replace(/^\/+|\/+$/g, "")}`}
                className="group block h-full overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
              >
                {s.thumbnail && (
                  <MediaImg
                    src={s.thumbnail}
                    alt={s.title}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                )}
                <div className="p-4">
                  <h2 className="font-bold text-[#011A42] group-hover:text-[#ca2a30] dark:text-zinc-100">
                    {s.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-secondary dark:text-zinc-400">
                    {s.shortDescription || s.description}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
