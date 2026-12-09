import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  /** Equivalent en and zh paths, for hreflang. Omit when the page has no equivalent. */
  alt?: { en: string; zh: string };
  locale?: "en" | "zh";
  /** Overrides the Open Graph locale without adding hreflang. */
  openGraphLocale?: string;
  /** Set true ONLY on routes that define a sibling opengraph-image.tsx so Next.js injects the generated OG card. */
  useRouteOgImage?: boolean;
}

export function generateBaseMetadata(): Metadata {
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name} — ${siteConfig.tagline}`,
      template: `%s · ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.operator.legalName, url: siteConfig.operator.url }],
    creator: siteConfig.operator.legalName,
    publisher: siteConfig.operator.legalName,
    keywords: [
      "AI video editing",
      "agent video editing",
      "video editing MCP",
      "Premiere MCP",
      "DaVinci Resolve MCP",
      "video editing API",
      "auto rough cut",
      "Remotion",
    ],
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: `${siteConfig.name} — ${siteConfig.tagline}`,
      description: siteConfig.description,
      images: [
        {
          url: "/og-default.png",
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — ${siteConfig.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} — ${siteConfig.tagline}`,
      description: siteConfig.description,
      images: ["/og-default.png"],
    },
  };
}

function canonicalFor(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
  alt,
  locale = "en",
  openGraphLocale,
  useRouteOgImage = false,
}: PageMetadataOptions): Metadata {
  const url = canonicalFor(path);
  const languages = alt
    ? {
        en: canonicalFor(alt.en),
        "zh-CN": canonicalFor(alt.zh),
        "x-default": canonicalFor(alt.en),
      }
    : undefined;
  const fallbackOgImages = useRouteOgImage
    ? undefined
    : [
        {
          url: "/og-default.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ];
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      locale: openGraphLocale ?? (locale === "zh" ? "zh_CN" : "en_US"),
      title,
      description,
      ...(fallbackOgImages ? { images: fallbackOgImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(useRouteOgImage ? {} : { images: ["/og-default.png"] }),
    },
  };
}
