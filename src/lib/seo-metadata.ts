import type { Metadata } from "next";
import { cache } from "react";
import { API_BASE_URL, USE_MOCK_DATA } from "@/config/env";
import { MOCK_HERO_SLIDES } from "@/data/hero.data";
import { MOCK_PAGE_BANNERS } from "@/data/banners.data";
import type { PageKey } from "@/types/banner";
import { isVideoUrl, videoPoster } from "@/lib/image-utils";

export const SITE_URL = "https://www.doimoisangtaogialai.vn";
export const SITE_NAME = "Trung Tâm Đổi Mới Sáng Tạo Gia Lai";
export const DEFAULT_SITE_TITLE =
  "Trung Tâm Đổi Mới Sáng Tạo Gia Lai – Tiên Phong Công Nghệ Số";
export const DEFAULT_SITE_DESCRIPTION =
  "Trung tâm Đổi mới Sáng tạo Gia Lai kết nối công nghệ, chuyên gia và nguồn lực, đồng hành cùng doanh nghiệp, startup và cơ quan quản lý trong đổi mới sáng tạo và chuyển đổi số.";

/** Google cắt tiêu đề quá khoảng 60 ký tự nên bài dài thì bỏ tên thương hiệu */
export function pageTitle(title: string): string {
  const full = `${title} | VDCD Gia Lai`;
  return full.length > 60 ? title : full;
}

const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;
const LOCAL_DEFAULT_BANNER_PATH = "/images/slides/quynhon-1280.webp";

interface RawActiveSlide {
  id?: string;
  title?: string;
  imageUrl?: string;
  image?: string;
  imageFileId?: string | null;
  order?: number;
  isActive?: boolean;
  updatedAt?: string;
  createdAt?: string;
}

interface RawPageBannerSlideItem {
  _type?: string;
  id?: string;
  title?: string;
  label?: string;
  imageUrl?: string;
  image?: string;
  href?: string;
  imageFileId?: string;
}

interface RawPageBannerResponse {
  id?: string;
  pageKey?: string;
  title?: string;
  tag?: string;
  imageUrl?: string;
  imageFileId?: string | null;
  isActive?: boolean;
  updatedAt?: string;
  createdAt?: string;
  slides?: RawPageBannerSlideItem[];
  ctaButtons?: RawPageBannerSlideItem[];
}

export interface ShareBannerAsset {
  imageUrl: string;
  version?: string | number;
  alt: string;
}

interface ImageBlockLike {
  type?: string;
  url?: string | null;
  children?: unknown[];
}

/**
 * Extract the first valid non-SVG image URL inside JSONB content blocks.
 */
export function findFirstImageInBlocks(blocks?: unknown[]): string | undefined {
  if (!Array.isArray(blocks)) return undefined;
  for (const raw of blocks) {
    if (!raw || typeof raw !== "object") continue;
    const block = raw as ImageBlockLike;
    if (
      block.type === "image" &&
      typeof block.url === "string" &&
      block.url.trim() &&
      !isSvgUrl(block.url)
    ) {
      return block.url.trim();
    }
    if (block.type === "section" && Array.isArray(block.children)) {
      const nested = findFirstImageInBlocks(block.children);
      if (nested) return nested;
    }
  }
  return undefined;
}

function isSvgUrl(url: string): boolean {
  const cleanPath = url.trim().split(/[?#]/)[0];
  return /\.svg$/i.test(cleanPath);
}

function isUsableBannerImage(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || isSvgUrl(trimmed)) return false;
  if (trimmed.includes("picsum.photos")) return false;
  return true;
}

function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function toVersionParam(
  rawUrl: string,
  versionInput?: string | number | Date | null,
): string {
  if (versionInput instanceof Date && !Number.isNaN(versionInput.getTime())) {
    return String(Math.floor(versionInput.getTime() / 1000));
  }
  if (typeof versionInput === "number" && Number.isFinite(versionInput)) {
    return String(
      versionInput > 1e12 ? Math.floor(versionInput / 1000) : versionInput,
    );
  }
  if (typeof versionInput === "string" && versionInput.trim()) {
    const trimmed = versionInput.trim();
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      return String(num > 1e12 ? Math.floor(num / 1000) : num);
    }
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
      return String(Math.floor(parsed / 1000));
    }
    return shortHash(trimmed);
  }

  const updatedAtMatch = rawUrl.match(/[?&]updatedAt=(\d+)/i);
  if (updatedAtMatch) {
    const num = Number(updatedAtMatch[1]);
    return String(num > 1e12 ? Math.floor(num / 1000) : num);
  }

  const fileTsMatch = rawUrl.match(/\/(\d{10,13})-[a-f0-9]+\.[a-z0-9]+/i);
  if (fileTsMatch) {
    const num = Number(fileTsMatch[1]);
    return String(num > 1e12 ? Math.floor(num / 1000) : num);
  }

  return shortHash(rawUrl);
}

export function toAbsoluteSiteUrl(pathOrUrl = "/"): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed || trimmed === "/") return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(
      /^https?:\/\/doimoisangtaogialai\.vn(?=\/|$)/i,
      SITE_URL,
    );
  }
  return `${SITE_URL}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

/**
 * Normalize a raw image URL into a Zalo/Facebook/Telegram-safe absolute HTTPS URL:
 * - Rejects .svg files (ignored by Zalo & Facebook crawlers)
 * - Maps legacy deleted seed ImageKit IDs to guaranteed live local WebP assets
 * - Resizes ImageKit images to 1200x630 JPG (< 5MB, smart crop fo-auto)
 * - Appends `?v={timestamp}` to bust Zalo/Facebook image cache on update
 */
export function formatShareImageUrl(
  rawUrl?: string | null,
  versionInput?: string | number | Date | null,
): string | null {
  if (!rawUrl) return null;
  // Clip: mạng xã hội cần ảnh tĩnh nên dùng ảnh đại diện của clip
  const cleaned = videoPoster(rawUrl.trim().replace(/\\+$/, ""));
  if (!cleaned || isSvgUrl(cleaned) || isVideoUrl(cleaned)) return null;

  const version = toVersionParam(cleaned, versionInput);

  // Guard against the 2 legacy seed ImageKit IDs that 404 upstream
  if (cleaned.includes("1788429211721-48490265ae67")) {
    return `${SITE_URL}${LOCAL_DEFAULT_BANNER_PATH}?v=${version}`;
  }
  if (cleaned.includes("1788429330513-c7068cbd16ee")) {
    return `${SITE_URL}/images/slides/data-center-1200.webp?v=${version}`;
  }

  const absolute = toAbsoluteSiteUrl(cleaned);

  if (absolute.includes("ik.imagekit.io")) {
    const withoutQuery = absolute.split("?")[0];

    if (
      withoutQuery.includes("huy01040104") ||
      withoutQuery.includes("po0s6zxoj")
    ) {
      return `${withoutQuery}?tr=w-${OG_IMAGE_WIDTH},h-${OG_IMAGE_HEIGHT},fo-auto,f-jpg&v=${version}`;
    }

    const strippedTransform = withoutQuery.replace(/\/tr:[^/]+\//, "/");
    const match = strippedTransform.match(
      /^(https?:\/\/ik\.imagekit\.io\/[^/]+\/)(.+)$/,
    );
    if (match) {
      return `${match[1]}tr:w-${OG_IMAGE_WIDTH},h-${OG_IMAGE_HEIGHT},fo-auto,f-jpg/${match[2]}?v=${version}`;
    }
  }

  const separator = absolute.includes("?") ? "&" : "?";
  return `${absolute}${separator}v=${version}`;
}

/**
 * Fetch "Banner số 1" of Homepage (`/slides`: active = true, order ASC, id ASC).
 */
export const getHomeShareBanner = cache(
  async function getHomeShareBanner(): Promise<ShareBannerAsset> {
    const fallbackBanner: ShareBannerAsset = {
      imageUrl: `${SITE_URL}${LOCAL_DEFAULT_BANNER_PATH}`,
      version: "1",
      alt: SITE_NAME,
    };

    if (USE_MOCK_DATA) {
      const firstMock = MOCK_HERO_SLIDES[0];
      return {
        imageUrl: firstMock?.image || fallbackBanner.imageUrl,
        version: firstMock?.id || "1",
        alt: firstMock?.title?.replace(/\n+/g, " ").trim() || SITE_NAME,
      };
    }

    try {
      const res = await fetch(`${API_BASE_URL}/slides`, {
        next: { revalidate: 15, tags: ["home-share-banner"] },
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) return fallbackBanner;

      const body = await res.json();
      const rawItems: RawActiveSlide[] = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body)
          ? body
          : [];

      const activeSlides = rawItems
        .filter(
          (s) =>
            s &&
            s.isActive !== false &&
            isUsableBannerImage(s.imageUrl || s.image),
        )
        .sort((a, b) => {
          const orderDiff = Number(a.order ?? 0) - Number(b.order ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return String(a.id ?? "").localeCompare(String(b.id ?? ""));
        });

      const firstBanner = activeSlides[0];
      if (!firstBanner) return fallbackBanner;

      const rawImg = (firstBanner.imageUrl || firstBanner.image || "").trim();
      return {
        imageUrl: rawImg,
        version:
          firstBanner.updatedAt ||
          firstBanner.imageFileId ||
          toVersionParam(rawImg, firstBanner.createdAt),
        alt: firstBanner.title?.replace(/\n+/g, " ").trim() || SITE_NAME,
      };
    } catch {
      return fallbackBanner;
    }
  },
);

async function fetchRawPageBannerByKey(
  key: string,
): Promise<RawPageBannerResponse | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/page-banners/${key}`, {
      next: {
        revalidate: 15,
        tags: ["page-share-banner", `page-banner-${key}`],
      },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    const data = (body?.data ?? body) as RawPageBannerResponse | null;
    if (!data || data.isActive === false) return null;
    return data;
  } catch {
    return null;
  }
}

async function fetchFirstProjectHeroBanner(): Promise<ShareBannerAsset | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/projects?limit=1`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    const payload = body?.data ?? body;
    const items = Array.isArray(payload)
      ? payload
      : (payload?.items ?? payload?.data ?? []);
    const first = items?.[0] as
      | {
          title?: string;
          thumbnail?: string;
          updatedAt?: string;
          createdAt?: string;
        }
      | undefined;
    if (first && isUsableBannerImage(first.thumbnail)) {
      return {
        imageUrl: first.thumbnail.trim(),
        version: first.updatedAt || first.createdAt,
        alt: first.title?.trim() || "Dự án tiêu biểu VDCD Gia Lai",
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fetch the specific Hero Banner of a sub-page (`careers`, `about`, `contact`, `news`, `projects`, `programs`, `solutions`)
 * so sharing any sub-page uses that exact page's own banner image.
 */
export const getPageShareBanner = cache(async function getPageShareBanner(
  pageKey: PageKey,
): Promise<ShareBannerAsset | null> {
  if (!USE_MOCK_DATA) {
    let apiBanner = await fetchRawPageBannerByKey(pageKey);
    if (!apiBanner && pageKey === "news") {
      apiBanner = await fetchRawPageBannerByKey("articles");
    }

    if (apiBanner) {
      const slideFromSlides = Array.isArray(apiBanner.slides)
        ? apiBanner.slides.find((s) =>
            isUsableBannerImage(s?.imageUrl || s?.image),
          )
        : undefined;

      const slideFromCtas = Array.isArray(apiBanner.ctaButtons)
        ? apiBanner.ctaButtons.find(
            (item) =>
              item?._type === "slide" &&
              isUsableBannerImage(item.imageUrl || item.href),
          )
        : undefined;

      const chosenSlide = slideFromSlides || slideFromCtas;
      const chosenUrl =
        (chosenSlide &&
          (chosenSlide.imageUrl || chosenSlide.image || chosenSlide.href)) ||
        apiBanner.imageUrl;

      if (isUsableBannerImage(chosenUrl)) {
        const rawTitle =
          chosenSlide?.title ||
          chosenSlide?.label ||
          apiBanner.title ||
          apiBanner.tag ||
          SITE_NAME;
        const cleanAlt =
          rawTitle.replace(/\n+/g, " ").trim() === "."
            ? apiBanner.tag || SITE_NAME
            : rawTitle.replace(/\n+/g, " ").trim();

        return {
          imageUrl: chosenUrl.trim(),
          version:
            apiBanner.updatedAt ||
            chosenSlide?.imageFileId ||
            apiBanner.imageFileId ||
            apiBanner.id,
          alt: cleanAlt || SITE_NAME,
        };
      }
    }

    // On /projects, ProjectsHeroBanner displays Project #1 when no page-banners/projects record is active
    if (pageKey === "projects") {
      const firstProjectHero = await fetchFirstProjectHeroBanner();
      if (firstProjectHero) return firstProjectHero;
    }
  }

  const mockBanner = MOCK_PAGE_BANNERS[pageKey];
  if (mockBanner && isUsableBannerImage(mockBanner.image)) {
    return {
      imageUrl: mockBanner.image.trim(),
      version: pageKey,
      alt:
        mockBanner.title?.replace(/\n+/g, " ").trim() ||
        mockBanner.tag ||
        SITE_NAME,
    };
  }

  return null;
});

/**
 * Resolve final OG share image URL in strict 3-tier priority:
 * 1. Explicit thumbnail/hero image of the current article/item (if present & non-SVG)
 * 2. The sub-page's own Hero Banner (`pageBannerKey`, e.g. `careers`, `about`, `contact`, `news`, `projects`, `programs`, `solutions`)
 * 3. Homepage Banner #1 (`getHomeShareBanner()`) as universal safe fallback
 */
export async function resolveShareImage(
  thumbnailUrl?: string | null,
  versionInput?: string | number | Date | null,
  pageBannerKey?: PageKey | null,
): Promise<{ url: string; alt?: string }> {
  const formattedThumb = formatShareImageUrl(thumbnailUrl, versionInput);
  if (formattedThumb) {
    return { url: formattedThumb };
  }

  if (pageBannerKey) {
    const pageBanner = await getPageShareBanner(pageBannerKey);
    if (pageBanner) {
      const formattedPageBanner = formatShareImageUrl(
        pageBanner.imageUrl,
        pageBanner.version,
      );
      if (formattedPageBanner) {
        return {
          url: formattedPageBanner,
          alt: pageBanner.alt,
        };
      }
    }
  }

  const homeBanner = await getHomeShareBanner();
  const formattedHome =
    formatShareImageUrl(homeBanner.imageUrl, homeBanner.version) ||
    `${SITE_URL}${LOCAL_DEFAULT_BANNER_PATH}?v=1`;

  return {
    url: formattedHome,
    alt: homeBanner.alt,
  };
}

export interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  imageUrl?: string | null;
  pageBannerKey?: PageKey | null;
  updatedAt?: string | number | Date | null;
  publishedTime?: string | null;
  imageAlt?: string;
  keywords?: string[];
  robots?: Metadata["robots"];
}

/**
 * Build complete SSR Metadata (<head> OpenGraph + Twitter Card + Canonical)
 * compatible with Zalo, Facebook, and Telegram crawlers.
 */
export async function buildPageMetadata({
  title,
  description,
  path = "/",
  type = "website",
  imageUrl,
  pageBannerKey,
  updatedAt,
  publishedTime,
  imageAlt,
  keywords,
  robots,
}: BuildPageMetadataOptions): Promise<Metadata> {
  const canonicalUrl = toAbsoluteSiteUrl(path);
  const resolvedImage = await resolveShareImage(
    imageUrl,
    updatedAt,
    pageBannerKey,
  );
  const finalAlt = imageAlt || resolvedImage.alt || title;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(robots ? { robots } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "vi_VN",
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: resolvedImage.url,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: finalAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [resolvedImage.url],
    },
  };
}
