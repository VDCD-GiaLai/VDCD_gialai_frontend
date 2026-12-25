import type { Metadata, Viewport } from "next";
import { Montserrat, Be_Vietnam_Pro } from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import {
  GoogleTrackingScripts,
  GoogleTagManagerNoscript,
} from "@/components/analytics/google-tracking";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_SITE_TITLE,
  DEFAULT_SITE_DESCRIPTION,
  resolveShareImage,
} from "@/lib/seo-metadata";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const homeShare = await resolveShareImage(null);

  return {
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: `${SITE_URL}/`,
    },
    title: {
      default: DEFAULT_SITE_TITLE,
      template: "%s",
    },
    description: DEFAULT_SITE_DESCRIPTION,
    keywords: [
      "Trung Tâm Đổi Mới Sáng Tạo Gia Lai",
      "Đổi mới sáng tạo Gia Lai",
      "Chuyển đổi số Gia Lai",
      "VDCD Gia Lai",
      "Khởi nghiệp Gia Lai",
      "Công nghệ số Tây Nguyên",
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicons/favicon.ico" },
      ],
      apple: [
        {
          url: "/favicons/apple-icon-180x180.png",
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${SITE_URL}/`,
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: DEFAULT_SITE_DESCRIPTION,
      images: [
        {
          url: homeShare.url,
          width: 1200,
          height: 630,
          alt: homeShare.alt || SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: DEFAULT_SITE_DESCRIPTION,
      images: [homeShare.url],
    },
    verification: {
      google: [
        "ExpqV1anfeq31VR4P_Sy7ZOaIP3qFTGSkzQvHWSc-OA",
        "OHDk64-l82grYN7qxgpHNqvavI8LupO3hDA6gd-zeeA",
        "9Ta1fPOHsRgSkqq2xZd4Keyzpk6YW-xS-8am5YE8wAw",
      ],
    },
    other: {
      "webmcp:search": "https://doimoisangtaogialai.vn/news?search={query}",
      "mcp-server": "https://doimoisangtaogialai.vn/api/mcp",
      "msapplication-TileColor": "#C8102E",
    },
  };
}

/* ─────────────────────────────────────────────────────────────
   Organization & WebSite JSON-LD Schema for Google Search
   ───────────────────────────────────────────────────────────── */
const jsonLdSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Trung Tâm Đổi Mới Sáng Tạo Gia Lai",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/logo.svg`,
      image: `${SITE_URL}/logo.svg`,
      description:
        "Trung tâm Đổi mới Sáng tạo Gia Lai kết nối công nghệ, chuyên gia và nguồn lực, đồng hành cùng doanh nghiệp, startup và cơ quan quản lý trong đổi mới sáng tạo và chuyển đổi số.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Số 62A Diên Hồng",
        addressLocality: "Phường Quy Nhơn",
        addressRegion: "Gia Lai",
        addressCountry: "VN",
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: "dmstgialai@vdcd.vn",
        availableLanguage: ["Vietnamese", "English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Trung Tâm Đổi Mới Sáng Tạo Gia Lai",
      description:
        "Trung tâm Đổi mới Sáng tạo Gia Lai kết nối công nghệ, chuyên gia và nguồn lực, đồng hành cùng doanh nghiệp, startup và cơ quan quản lý trong đổi mới sáng tạo và chuyển đổi số.",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      inLanguage: "vi-VN",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/news?search={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script id="organization-schema" type="application/ld+json">
          {JSON.stringify(jsonLdSchema)}
        </script>
      </head>
      <body
        className={`${beVietnamPro.variable} ${montserrat.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <AppProviders>{children}</AppProviders>
        <GoogleTagManagerNoscript />
        <GoogleTrackingScripts />
      </body>
    </html>
  );
}
