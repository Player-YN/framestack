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
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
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
      title: siteConfig.name,
      description: siteConfig.description,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
    },
  };
}

export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
  alt,
  locale = "en",
  openGraphLocale,
}: PageMetadataOptions): Metadata {
  const url = `${siteConfig.url}${path}`;
  const languages = alt
    ? {
        en: `${siteConfig.url}${alt.en}`,
        "zh-CN": `${siteConfig.url}${alt.zh}`,
        "x-default": `${siteConfig.url}${alt.en}`,
      }
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      locale: openGraphLocale ?? (locale === "zh" ? "zh_CN" : "en_US"),
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
