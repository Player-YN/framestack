import Link from "next/link";
import { ArrowRight, Compass, Layers, Sparkles } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { MethodologySummary } from "@/components/editorial-methodology-band";
import { HomeBannerCarousel, type BannerSlide } from "@/components/home-banner-carousel";
import { KineticHero, type HeroFanTool } from "@/components/kinetic-hero";
import type { WaterfallToolItem } from "@/components/tool-lightbox-modal";
import { WaterfallFeed } from "@/components/waterfall-feed";
import { localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { getActiveAffiliate } from "@/lib/affiliates";
import { BEST_COLLECTION_SLUGS } from "@/lib/best-collections";
import {
  clampWords,
  cleanEvidenceSnippet,
  getHub,
  getTool,
  hostOf,
  score,
  summaryFor,
  thumbUrl,
  toCompact,
  tools,
} from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { homePageFaq } from "@/lib/page-faq";
import { activeCarouselSponsors, activeFeaturedSponsors } from "@/lib/sponsors";
import { faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

const HERO_FAN_SLUGS = ["opus-clip", "captions", "descript"] as const;

const TV_BANNER_SLUGS = [
  "cardboard",
  "runway-aleph",
  "opus-clip",
  "captions",
  "descript",
  "kling-o1",
  "klap",
  "vizard",
  "submagic",
  "remotion",
  "eddie",
  "davinci-resolve-mcp",
  "shotstack",
  "heygen",
  "timebolt",
  "akool",
  "imgly",
  "json2video",
  "auto-editor",
  "simonsays",
] as const;

const TV_TINTS = ["#FAF5EC", "#F1F4FC", "#F2F7F4", "#FCF4EE", "#F4F2FA"] as const;

const BANNER_TAGLINES: Record<string, { en: string; zh: string }> = {
  cardboard: {
    en: "Prompt-driven AI video studio built for rapid edits & creative velocity.",
    zh: "面向高速剪辑与创意迭代的提示词驱动 AI 视频工作台。",
  },
  "runway-aleph": {
    en: "Next-gen in-context video editing & generation for filmmakers and agents.",
    zh: "面向影视创作者与 Agent 的新一代上下文视频生成与编辑引擎。",
  },
  "opus-clip": {
    en: "Long-to-short viral clipping with official API, captions & multi-channel export.",
    zh: "长视频智能切片爆款引擎，支持官方 API、动态字幕与多端导出。",
  },
  captions: {
    en: "AI studio captions, avatars & automated editing for modern video teams.",
    zh: "面向现代视频团队的 AI 字幕、数字人与自动化剪辑工作室。",
  },
  descript: {
    en: "Edit video like a doc with transcript timelines, studio sound & Underlord AI.",
    zh: "像改文档一样剪视频：字幕时间线、演播室音效与 Underlord AI。",
  },
  "kling-o1": {
    en: "Official MCP & plugins — Global & China endpoints verified.",
    zh: "官方 MCP 与多端插件 · 全球与国内双区独立端点。",
  },
  klap: {
    en: "Long-to-short clipping via REST API & MCP server.",
    zh: "长视频自动切片 · 官方 API 与 MCP 服务。",
  },
  vizard: {
    en: "Podcast & meeting clips with developer API.",
    zh: "播客会议自动拆条与开发者 API。",
  },
  submagic: {
    en: "Dynamic captions, auto B-roll & programmatic API.",
    zh: "爆款动态字幕、自动 B-Roll 与 API。",
  },
  remotion: {
    en: "Programmatic React video framework + official Agent Skills.",
    zh: "React 程序化视频框架 + 官方 Agent Skills。",
  },
};

function faviconFor(host: string, size = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
}

function cleanMedia(url?: string | null): string | null {
  return url ? url.replaceAll("&amp;", "&") : null;
}

function extractYoutubeId(tool: Tool): string | null {
  if (tool.demo?.type !== "youtube") return null;
  const match = tool.demo.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function buildMcpSnippet(tool: Tool): string | null {
  const endpoint = tool.officialResources?.globalEndpoint;
  if (endpoint) {
    return JSON.stringify(
      {
        mcpServers: {
          [tool.slug]: {
            url: endpoint,
          },
        },
      },
      null,
      2,
    );
  }
  const firstCmd = tool.officialResources?.links?.find((l) => l.command)?.command;
  if (firstCmd) return firstCmd;
  if (tool.controlSurface.includes("mcp")) {
    return `# Verified MCP integration — check official docs\n# Tool: ${tool.name} (${hostOf(tool.url)})\n# Docs: ${tool.url}`;
  }
  return null;
}

function buildWaterfallItems(locale: Locale): WaterfallToolItem[] {
  const zh = locale === "zh" || locale === "zh-Hant";
  const ordered = tools.toSorted((a, b) => {
    const ta = thumbUrl(a) ? 1 : 0;
    const tb = thumbUrl(b) ? 1 : 0;
    if (ta !== tb) return tb - ta;
    return score(b) - score(a) || a.name.localeCompare(b.name);
  });

  return ordered.map((tool) => {
    const compact = toCompact(tool, locale);
    const affiliate = getActiveAffiliate(tool.slug);
    const receipts: Array<{ label: string; quote?: string; url?: string }> = [];

    for (const [key, raw] of Object.entries(tool.evidence ?? {})) {
      if (receipts.length >= 3) break;
      const [field, value] = key.split(":");
      const label = value ? `${fl(field, locale)} · ${vl(value, locale)}` : fl(field, locale);
      const quote = cleanEvidenceSnippet(raw);
      receipts.push({
        label,
        quote: quote ? clampWords(quote, 130) : undefined,
        url: tool.url,
      });
    }

    const firstReceiptParts: string[] = [];
    if (tool.controlSurface.length) {
      firstReceiptParts.push(
        `${zh ? "控制" : "Control"}: ${tool.controlSurface.slice(0, 2).map((v) => vl(v, locale)).join(", ")}`,
      );
    }
    if (tool.exports.length) {
      firstReceiptParts.push(
        `${zh ? "导出" : "Export"}: ${tool.exports.slice(0, 2).map((v) => vl(v, locale)).join(", ")}`,
      );
    }

    return {
      ...compact,
      thumb: cleanMedia(compact.thumb),
      youtubeId: extractYoutubeId(tool),
      promoCode: affiliate?.promoCode ?? null,
      adFree: Boolean(tool.adFree || tool.paidTier),
      paidTier: tool.paidTier,
      receipts,
      receiptQuote: firstReceiptParts.length ? firstReceiptParts.join(" · ") : null,
      mcpSnippet: buildMcpSnippet(tool),
    };
  });
}

function buildHeroFanTools(locale: Locale): HeroFanTool[] {
  const picked: HeroFanTool[] = [];
  for (const slug of HERO_FAN_SLUGS) {
    const t = getTool(slug);
    if (!t) continue;
    picked.push({
      slug: t.slug,
      name: t.name,
      host: hostOf(t.url),
      thumb: cleanMedia(thumbUrl(t)),
      receiptCount: score(t),
      categories: t.categories,
      controlSurface: t.controlSurface,
    });
  }
  if (picked.length < 3) {
    for (const t of tools) {
      if (picked.length >= 3) break;
      if (picked.some((p) => p.slug === t.slug) || !thumbUrl(t)) continue;
      picked.push({
        slug: t.slug,
        name: t.name,
        host: hostOf(t.url),
        thumb: cleanMedia(thumbUrl(t)),
        receiptCount: score(t),
        categories: t.categories,
        controlSurface: t.controlSurface,
      });
    }
  }
  // Respect locale parameter cleanly for future overrides
  void locale;
  return picked;
}

function toOrganicSlide(tool: Tool, locale: Locale, idx: number): BannerSlide {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const zh = locale === "zh" || locale === "zh-Hant";
  const hub = getHub(tool.categories[0]);
  const domain = hostOf(tool.url);
  const affiliate = getActiveAffiliate(tool.slug);
  const customTagline =
    locale === "en" || locale === "zh" ? BANNER_TAGLINES[tool.slug]?.[locale] : undefined;

  return {
    id: tool.slug,
    slug: tool.slug,
    badge: hub ? getLocalizedHub(hub, locale).title : dict.ui.verified,
    name: tool.name,
    tagline: customTagline ?? clampWords(summaryFor(tool, locale), 108),
    href: `${p}/tools/${tool.slug}`,
    ctaLabel: zh ? `查看详情` : `Inspect Tool`,
    domain,
    logoUrl: faviconFor(domain),
    tags: tool.controlSurface.slice(0, 3).map((v) => vl(v, locale)),
    evidenceCount: score(tool),
    promoCode: affiliate?.promoCode || undefined,
    thumb: cleanMedia(thumbUrl(tool)),
    tint: TV_TINTS[idx % TV_TINTS.length],
    isMcp: tool.controlSurface.includes("mcp"),
    isDemo: tool.demo?.type === "youtube",
    categories: tool.categories,
    controlSurface: tool.controlSurface,
  };
}

function buildCarouselPools(locale: Locale): {
  pinnedSlides: BannerSlide[];
  organicPool: BannerSlide[];
} {
  const dict = getDictionary(locale);
  const zh = locale === "zh" || locale === "zh-Hant";

  const pinnedSlides: BannerSlide[] = activeCarouselSponsors().map((sponsor, idx) => {
    const domain = hostOf(sponsor.url);
    const linkedTool = sponsor.toolSlug ? getTool(sponsor.toolSlug) : undefined;
    return {
      id: `sponsor-${idx}-${sponsor.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      slug: sponsor.toolSlug,
      badge: dict.nav.sponsored,
      name: sponsor.name,
      tagline: clampWords(zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline, 108),
      href: sponsor.url,
      external: true,
      sponsored: true,
      ctaLabel: zh
        ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
        : sponsor.ctaLabel || `Visit ${sponsor.name}`,
      domain,
      logoUrl: sponsor.logoUrl || faviconFor(domain),
      tags: [dict.nav.sponsored],
      evidenceCount: linkedTool ? score(linkedTool) : undefined,
      promoCode: sponsor.promoCode || undefined,
      thumb: linkedTool ? cleanMedia(thumbUrl(linkedTool)) : null,
      tint: "#FDF8EC",
      categories: linkedTool?.categories,
      controlSurface: linkedTool?.controlSurface,
    };
  });

  const organicPool: BannerSlide[] = [];
  const seen = new Set<string>();

  TV_BANNER_SLUGS.forEach((slug, i) => {
    const tool = getTool(slug);
    if (!tool || !thumbUrl(tool) || seen.has(tool.slug)) return;
    seen.add(tool.slug);
    organicPool.push(toOrganicSlide(tool, locale, i));
  });

  if (organicPool.length < 20) {
    for (const tool of tools) {
      if (organicPool.length >= 20) break;
      if (seen.has(tool.slug) || !thumbUrl(tool) || score(tool) < 4) continue;
      seen.add(tool.slug);
      organicPool.push(toOrganicSlide(tool, locale, organicPool.length));
    }
  }

  return { pinnedSlides, organicPool };
}

export function HomeView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh" || locale === "zh-Hant";
  const p = localePrefix(locale);
  const faq = homePageFaq(locale);

  const receiptCount = tools.reduce((sum, t) => sum + score(t), 0);
  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const fanTools = buildHeroFanTools(locale);
  const { pinnedSlides, organicPool } = buildCarouselPools(locale);
  const waterfallItems = buildWaterfallItems(locale);

  const featuredSponsors = activeFeaturedSponsors();
  const topSponsor = featuredSponsors[0] ?? null;
  const sponsorTool = topSponsor?.toolSlug ? getTool(topSponsor.toolSlug) : undefined;
  const sponsorCoverUrl = sponsorTool ? cleanMedia(thumbUrl(sponsorTool)) : null;

  return (
    <div className="flex min-w-0 flex-col">
      <JsonLd
        data={[
          itemListSchema(
            dict.home.metaTitle,
            localizePath("/", locale),
            tools.map((tool) => ({ name: tool.name, path: `${p}/tools/${tool.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />

      {/* 1. Balanced 56/44 Kinetic Variable-Font Hero + 3-Card Real-Product Cover Fan */}
      <KineticHero
        locale={locale}
        toolCount={tools.length}
        receiptCount={receiptCount}
        mcpCount={mcpCount}
        fanTools={fanTools}
      />

      {/* 2. Bright Split-Stage Big-Logo TV-Commercial Carousel */}
      <HomeBannerCarousel
        pinnedSlides={pinnedSlides}
        organicPool={organicPool}
        slotCount={5}
        locale={locale}
      />

      {/* 3. Seamless Zero-Button Infinite Waterfall (all 225 tools + Split-Screen Lightbox) */}
      <WaterfallFeed
        tools={waterfallItems}
        locale={locale}
        activeSponsor={topSponsor}
        sponsorCoverUrl={sponsorCoverUrl}
        bookedSlots={featuredSponsors.length}
      />

      {/* 4. Compact Daylight Discovery Band: Buyer Guides (/best) & Stack Builder (/recommend) */}
      <div className="mx-auto flex w-full min-w-0 max-w-[1440px] flex-col gap-12 px-3.5 pb-12 sm:px-6 lg:px-8">
        <section
          aria-label={zh ? "精选选购指南与工具栈生成器" : "Buyer guides and stack builder"}
          className="grid gap-4 md:grid-cols-2"
        >
          <Link
            href={`${p}/best`}
            className="group flex flex-col justify-between gap-4 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)] transition-[transform,border-color,box-shadow] duration-250 hover:-translate-y-1 hover:border-[rgba(15,17,21,0.18)] hover:shadow-[0_22px_44px_-22px_rgba(15,17,21,0.2)] sm:p-7"
          >
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/22 bg-[#E9F6F0] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F8B5F]">
                <Layers className="size-3.5" aria-hidden />
                <span>
                  {zh
                    ? `${BEST_COLLECTION_SLUGS.length} 份实证选购指南`
                    : `${BEST_COLLECTION_SLUGS.length} Verified Buyer Guides`}
                </span>
              </span>
              <h2 className="font-display text-[22px] font-bold leading-snug tracking-[-0.025em] text-[#0F1115] group-hover:text-[#FF3D1F]">
                {zh
                  ? "按场景直达最优解：MCP、静音粗剪、开源剪辑与 NLE 插件"
                  : "Curated shortlists by workflow: MCP, silence cuts, OSS & NLE plugins"}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-[#4A4F5A]">
                {zh
                  ? "每份榜单均由已核验属性与原文证据实时计算，零付费买榜。"
                  : "Every shortlist is computed directly from verified attributes and public receipts—zero pay-to-rank."}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-bold text-[#0F1115] group-hover:text-[#FF3D1F]">
              <span>{zh ? "浏览全部指南" : "Browse all buyer guides"}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden />
            </span>
          </Link>

          <Link
            href={`${p}/recommend`}
            className="group flex flex-col justify-between gap-4 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-[linear-gradient(145deg,#FFFFFF_0%,#FDF8EC_100%)] p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)] transition-[transform,border-color,box-shadow] duration-250 hover:-translate-y-1 hover:border-[rgba(255,61,31,0.3)] hover:shadow-[0_22px_44px_-22px_rgba(255,61,31,0.16)] sm:p-7"
          >
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3D1F]/22 bg-[#FFF1EE] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#C82C13]">
                <Compass className="size-3.5" aria-hidden />
                <span>{zh ? "AI 工具栈生成器" : "Interactive Stack Builder"}</span>
              </span>
              <h2 className="font-display text-[22px] font-bold leading-snug tracking-[-0.025em] text-[#0F1115] group-hover:text-[#FF3D1F]">
                {zh
                  ? "30 秒定制你的视频自动化管线与 Agent 工作流"
                  : "Build your verified AI video stack in 30 seconds"}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-[#4A4F5A]">
                {zh
                  ? "按 NLE 导出、预算与协议偏好，一键组合可直接落地的工具链。"
                  : "Filter by NLE export, budget, and MCP/API protocol to assemble a compatible production stack."}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-bold text-[#FF3D1F]">
              <Sparkles className="size-3.5" aria-hidden />
              <span>{zh ? "开始组合工具栈" : "Launch Stack Builder"}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden />
            </span>
          </Link>
        </section>

        {/* 5. Daylight Editorial Methodology Band */}
        <MethodologySummary locale={locale} />

        {/* 6. Two-Column Archival FAQ */}
        <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
      </div>
    </div>
  );
}
