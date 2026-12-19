import type { Metadata } from "next";
import { cache } from "react";
import { API_BASE_URL, USE_MOCK_DATA } from "@/config/env";
import { MOCK_HERO_SLIDES } from "@/data/hero.data";

export const SITE_URL = "https://www.doimoisangtaogialai.vn";
export const SITE_NAME = "Trung Tâm Đổi Mới Sáng Tạo Gia Lai";
export const DEFAULT_SITE_TITLE =
  "Trung Tâm Đổi Mới Sáng Tạo Gia Lai – Tiên Phong Công Nghệ Số";
export const DEFAULT_SITE_DESCRIPTION =
  "Trung tâm Đổi mới Sáng tạo Gia Lai kết nối công nghệ, chuyên gia và nguồn lực, đồng hành cùng doanh nghiệp, startup và cơ quan quản lý trong đổi mới sáng tạo và chuyển đổi số.";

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

export interface HomeShareBanner {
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

  // Extract ?updatedAt=... from ImageKit URL if present
  const updatedAtMatch = rawUrl.match(/[?&]updatedAt=(\d+)/i);
  if (updatedAtMatch) {
    const num = Number(updatedAtMatch[1]);
    return String(num > 1e12 ? Math.floor(num / 1000) : num);
  }

  // Extract upload epoch prefix e.g. /1789226335507-140545262e0e.jpg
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
  const cleaned = rawUrl.trim().replace(/\\+$/, "");
  if (!cleaned || isSvgUrl(cleaned)) return null;

  const version = toVersionParam(cleaned, versionInput);

  // Guard against legacy seed ImageKit URLs that 404 upstream but have local mirrors
  if (
    cleaned.includes("1788429211721-48490265ae67") ||
    cleaned.includes("quynhon_herobanner")
  ) {
    return `${SITE_URL}${LOCAL_DEFAULT_BANNER_PATH}?v=${version}`;
  }
  if (
    cleaned.includes("1788429330513-c7068cbd16ee") ||
    cleaned.includes("data_center")
  ) {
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
 * Step 1: Fetch "Banner số 1" (first active homepage slide sorted by order ASC, id ASC).
 * Cached at the Next.js Data Cache layer + per-request React cache().
 */
export const getHomeShareBanner = cache(
  async function getHomeShareBanner(): Promise<HomeShareBanner> {
    const fallbackBanner: HomeShareBanner = {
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
            Boolean((s.imageUrl || s.image || "").trim()) &&
            !isSvgUrl(s.imageUrl || s.image || ""),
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

/**
 * Step 2: Resolve final OG share image URL for any page.
 * - Homepage or missing/SVG thumbnail -> falls back to Banner số 1.
 * - Valid entity thumbnail -> uses entity thumbnail formatted as absolute 1200x630 URL + ?v=...
 */
export async function resolveShareImage(
  thumbnailUrl?: string | null,
  versionInput?: string | number | Date | null,
): Promise<{ url: string; alt?: string }> {
  const formattedThumb = formatShareImageUrl(thumbnailUrl, versionInput);
  if (formattedThumb) {
    return { url: formattedThumb };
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
  updatedAt?: string | number | Date | null;
  publishedTime?: string | null;
  imageAlt?: string;
  keywords?: string[];
  robots?: Metadata["robots"];
}

/**
 * Step 3: Build complete SSR Metadata (<head> OpenGraph + Twitter Card + Canonical)
 * compatible with Zalo, Facebook, and Telegram crawlers.
 */
export async function buildPageMetadata({
  title,
  description,
  path = "/",
  type = "website",
  imageUrl,
  updatedAt,
  publishedTime,
  imageAlt,
  keywords,
  robots,
}: BuildPageMetadataOptions): Promise<Metadata> {
  const canonicalUrl = toAbsoluteSiteUrl(path);
  const resolvedImage = await resolveShareImage(imageUrl, updatedAt);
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
