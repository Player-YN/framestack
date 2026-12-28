import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getLocaleMeta, type SupportedLocale } from "@/i18n/config";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  /** Legacy 2-locale shorthand (still supported when languages is omitted). */
  alt?: { en: string; zh: string };
  /** Reciprocal hreflang map (e.g. from buildHreflangMap). Omit on noIndex or regional-only pages. */
  languages?: Record<string, string>;
  locale?: SupportedLocale;
  /** Overrides the Open Graph locale without adding hreflang. */
  openGraphLocale?: string;
  /** Set true ONLY on routes that define a sibling opengraph-image.tsx so Next.js injects the generated OG card. */
  useRouteOgImage?: boolean;
  /** Optional custom OG image path (e.g. reusing EN /tools/[slug]/opengraph-image on localized tool pages). */
  ogImageUrl?: string;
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
    other: {
      "google-adsense-account": "ca-pub-1268086029305913",
    },
  };
}

export function canonicalFor(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
  alt,
  languages,
  locale = "en",
  openGraphLocale,
  useRouteOgImage = false,
  ogImageUrl,
}: PageMetadataOptions): Metadata {
  const url = canonicalFor(path);
  // Strict SEO invariant: a noIndex page NEVER emits hreflang alternates.
  const resolvedLanguages = noIndex
    ? undefined
    : languages ??
      (alt
        ? {
            en: canonicalFor(alt.en),
            "zh-CN": canonicalFor(alt.zh),
            "x-default": canonicalFor(alt.en),
          }
        : undefined);
  const imageSrc = ogImageUrl ?? "/og-default.png";
  const fallbackOgImages = useRouteOgImage
    ? undefined
    : [
        {
          url: imageSrc,
          width: 1200,
          height: 630,
          alt: title,
        },
      ];
  const resolvedOgLocale = openGraphLocale ?? getLocaleMeta(locale).ogLocale;
  return {
    title,
    description,
    alternates: { canonical: url, ...(resolvedLanguages ? { languages: resolvedLanguages } : {}) },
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
      locale: resolvedOgLocale,
      title,
      description,
      ...(fallbackOgImages ? { images: fallbackOgImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(useRouteOgImage ? {} : { images: [imageSrc] }),
    },
  };
}
