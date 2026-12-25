import type { Metadata } from "next";
import { GsapHero } from "@/components/landing/gsap-hero/gsap-hero";
import { ClientDeferredWrapper } from "@/components/landing/client-deferred-wrapper";
import {
  fetchHeroSlidesFromApi,
  fetchOrganizationInfoFromApi,
  MOCK_HERO_SLIDES,
} from "@/services/hero.service";
import {
  buildPageMetadata,
  DEFAULT_SITE_TITLE,
  DEFAULT_SITE_DESCRIPTION,
} from "@/lib/seo-metadata";

export const revalidate = 5;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: DEFAULT_SITE_TITLE,
    description: DEFAULT_SITE_DESCRIPTION,
    path: "/",
    type: "website",
    imageUrl: null,
  });
}

export default async function LandingPage() {
  const [heroSlides, orgInfo] = await Promise.all([
    fetchHeroSlidesFromApi().catch(() => null),
    fetchOrganizationInfoFromApi().catch(() => undefined),
  ]);
  const activeSlides = heroSlides?.length ? heroSlides : MOCK_HERO_SLIDES;

  return (
    <div className="w-full bg-canvas-white dark:bg-zinc-950 transition-colors duration-300">
      {/* H1 cố định; chữ trên slide đổi liên tục nên không làm tiêu đề trang */}
      <h1 className="sr-only">
        Trung tâm Đổi mới Sáng tạo Gia Lai: giải pháp công nghệ và chuyển đổi số
      </h1>
      <GsapHero initialSlides={activeSlides} />

      {/* Below-the-fold content deferred to prioritize LCP on mobile & desktop */}
      <ClientDeferredWrapper orgInfo={orgInfo} />
    </div>
  );
}
