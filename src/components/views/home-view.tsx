import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Cpu, Globe2, ShieldCheck, Zap } from "lucide-react";
import { Cta12 } from "@/components/blocks/cta-12";
import { Cta14 } from "@/components/blocks/cta-14";
import { Faq1 } from "@/components/blocks/faq-1";
import { Features5 } from "@/components/blocks/features-5";
import { Hero18 } from "@/components/blocks/hero-18";
import { HomeBannerCarousel, type BannerSlide } from "@/components/home-banner-carousel";
import { Showcase8, type TrendItem } from "@/components/blocks/showcase-8";
import { EnterpriseAdvisoryCard, MethodologySummary } from "@/components/editorial-methodology-band";
import { SponsorCard } from "@/components/sponsor-card";
import { ToolCard } from "@/components/tool-card";
import { WorkflowTracks } from "@/components/workflow-tracks";
import { siteConfig } from "@/config/site";
import { getActiveAffiliate } from "@/lib/affiliates";
import { facets, getHub, getTool, hostOf, hubs, score, summaryFor, thumbUrl, toCompact, tools, toolsInHub, clampWords } from "@/lib/catalog";
import { vl } from "@/lib/labels";
import { homePageFaq } from "@/lib/page-faq";
import { activeCarouselSponsors, firstScreen, type Entry } from "@/lib/sponsors";
import { faqSchema, JsonLd, itemListSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

const shortKeys = ["control", "autonomy", "free"] as const;

/**
 * Curated priority pool of 28–30 verified high-craft tools with confirmed thumbnails
 * and active affiliates. First 5 render deterministically on SSR; all remaining slots
 * shuffle cleanly via Fisher-Yates on client mount while pinned paid sponsors stay locked.
 */
const ORGANIC_POOL_SLUGS = [
  "kling-o1",
  "klap",
  "vizard",
  "submagic",
  "remotion",
  "opus-clip",
  "eddie",
  "runway-aleph",
  "davinci-resolve-mcp",
  "shotstack",
  "descript",
  "heygen",
  "premiere-mcp",
  "capcut-mcp",
  "timebolt",
  "akool",
  "imgly",
  "json2video",
  "diffusion-studio",
  "auto-editor",
  "simonsays",
  "reap",
  "kinocut",
  "orkas",
  "recut",
  "autocut",
  "firecut",
  "gling",
  "captions",
  "adobe-premiere",
] as const;

const BANNER_TAGLINES: Record<string, { en: string; zh: string }> = {
  "kling-o1": { en: "Official MCP & plugins — Global & China", zh: "官方 MCP 与多端插件 · 全球与国内双区" },
  klap: { en: "Long-to-short clipping via API & MCP", zh: "长视频自动切片 · 官方 API 与 MCP" },
  vizard: { en: "Podcast & meeting clips with developer API", zh: "播客会议自动拆条与开发者 API" },
  submagic: { en: "Dynamic captions, auto B-roll & API", zh: "爆款动态字幕、自动 B-Roll 与 API" },
  remotion: { en: "Programmatic React video + official Agent Skills", zh: "React 程序化视频框架 + 官方 Agent Skills" },
};

function faviconFor(host: string, size = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
}

function toOrganicSlide(tool: Tool, locale: Locale): BannerSlide {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const hub = getHub(tool.categories[0]);
  const domain = hostOf(tool.url);
  const affiliate = getActiveAffiliate(tool.slug);
  const customTagline = BANNER_TAGLINES[tool.slug]?.[locale];
  return {
    id: tool.slug,
    badge: hub ? (zh ? hub.titleZh : hub.title) : zh ? "已核验工具" : "Verified tool",
    name: tool.name,
    tagline: customTagline ?? clampWords(summaryFor(tool, locale), 76),
    href: `${p}/tools/${tool.slug}`,
    ctaLabel: zh ? `查看 ${tool.name}` : `Inspect ${tool.name}`,
    domain,
    logoUrl: faviconFor(domain),
    tags: tool.controlSurface.slice(0, 3).map((v) => vl(v, locale)),
    evidenceCount: score(tool),
    promoCode: affiliate?.promoCode || undefined,
    thumb: thumbUrl(tool),
  };
}

function buildCarouselPools(locale: Locale): { pinnedSlides: BannerSlide[]; organicPool: BannerSlide[] } {
  const zh = locale === "zh";
  const pinnedSlides: BannerSlide[] = activeCarouselSponsors().map((sponsor, idx) => {
    const domain = hostOf(sponsor.url);
    return {
      id: `sponsor-${idx}-${sponsor.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      badge: zh ? "赞助精选" : "Sponsored",
      name: sponsor.name,
      tagline: clampWords(zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline, 72),
      href: sponsor.url,
      external: true,
      sponsored: true,
      ctaLabel: zh ? sponsor.ctaLabelZh || `访问 ${sponsor.name}` : sponsor.ctaLabel || `Visit ${sponsor.name}`,
      domain,
      logoUrl: sponsor.logoUrl || faviconFor(domain),
      tags: [zh ? "赞助精选" : "Featured Sponsor"],
      promoCode: sponsor.promoCode || undefined,
      thumb: null,
    };
  });

  const organicPool: BannerSlide[] = [];
  const seen = new Set<string>();

  for (const slug of ORGANIC_POOL_SLUGS) {
    const tool = getTool(slug);
    if (!tool || !thumbUrl(tool) || seen.has(tool.slug)) continue;
    seen.add(tool.slug);
    organicPool.push(toOrganicSlide(tool, locale));
  }

  // Top up to 28 verified high-craft tools with thumbnails if any curated slug was retired.
  if (organicPool.length < 28) {
    for (const tool of tools) {
      if (organicPool.length >= 28) break;
      if (seen.has(tool.slug) || !thumbUrl(tool) || score(tool) < 4) continue;
      seen.add(tool.slug);
      organicPool.push(toOrganicSlide(tool, locale));
    }
  }

  return { pinnedSlides, organicPool };
}

const questions: Record<(typeof shortKeys)[number], { en: string; zh: string }> = {
  control: { en: "How should the agent drive it?", zh: "Agent 怎么驱动它？" },
  autonomy: { en: "How much should it decide?", zh: "它自己决定多少？" },
  free: { en: "Need a free tier the vendor states?", zh: "需要官网写明的免费档？" },
};

function trendItems(locale: Locale): TrendItem[] {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const { trending } = firstScreen();
  const seen = new Set<string>();
  const toItem = (tool: Tool, tag: string): TrendItem => {
    seen.add(tool.slug);
    const hub = getHub(tool.categories[0]);
    return {
      key: tool.slug,
      href: `${p}/tools/${tool.slug}`,
      name: tool.name,
      meta: hub ? (zh ? hub.titleZh : hub.title) : hostOf(tool.url),
      summary: clampWords(summaryFor(tool, locale), 120),
      thumb: thumbUrl(tool),
      tag,
    };
  };
  const items: TrendItem[] = trending.map((entry: Entry, i) =>
    entry.kind === "sponsored"
      ? {
          key: `sponsor-${i}`,
          href: entry.sponsor.url,
          sponsored: true,
          name: entry.sponsor.name,
          meta: hostOf(entry.sponsor.url),
          summary: zh ? entry.sponsor.taglineZh || entry.sponsor.tagline : entry.sponsor.tagline,
          thumb: null,
          tag: "",
        }
      : toItem(entry.tool, `${zh ? "热门" : "Trending"} #${i + 1}`),
  );
  // "New": tools whose agent features shipped most recently (vendor-dated), not already shown.
  const fresh = tools
    .filter((t) => t.agent_features_since && !seen.has(t.slug))
    .sort((a, b) => (b.agent_features_since ?? "").localeCompare(a.agent_features_since ?? ""))
    .slice(0, 5);
  for (const t of fresh) items.push(toItem(t, `${zh ? "新增 Agent 功能" : "New agent features"} · ${t.agent_features_since}`));
  return items;
}

function ProofBar({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const mcpApiCount = tools.filter((t) => t.controlSurface.includes("mcp") || t.controlSurface.includes("api")).length;
  const items = [
    {
      icon: ShieldCheck,
      value: `${tools.length}+`,
      label: zh ? "官网逐项核验工具" : "Verified video tools",
      tone: "text-info-verified",
    },
    {
      icon: Cpu,
      value: `${mcpApiCount}+`,
      label: zh ? "MCP 服务器与剪辑 API" : "MCP servers & APIs",
      tone: "text-info-control",
    },
    {
      icon: Globe2,
      value: zh ? "12 语种 · AI 搜索引用" : "12 locales · AI GEO",
      label: zh ? "llms.txt + framestack-mcp" : "llms.txt + framestack-mcp",
      tone: "text-info-autonomy",
    },
    {
      icon: Zap,
      value: zh ? "<5 分钟自助交付" : "<5 min delivery",
      label: zh ? "极速收录与永久 Dofollow" : "Automated Launch & Dofollow",
      tone: "text-primary",
    },
  ];

  return (
    <div
      aria-label={zh ? "目录核验与分发实力" : "Directory proof metrics"}
      className="grid grid-cols-2 gap-2.5 rounded-2xl border border-white/10 bg-surface-1/85 p-3 text-left backdrop-blur sm:grid-cols-4 sm:gap-3 sm:p-4"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="flex items-start gap-2.5 rounded-xl bg-background/45 px-3 py-2.5">
            <Icon className={`mt-0.5 size-4 shrink-0 ${item.tone}`} aria-hidden />
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-semibold text-foreground sm:text-base">{item.value}</p>
              <p className="truncate font-mono text-[11px] text-muted-foreground">{item.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FeaturedRow({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const { carousel } = firstScreen();
  return (
    <section aria-labelledby="featured-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 id="featured-title" className="h2">{zh ? "精选" : "Featured"}</h2>
          <p className="text-sm text-muted-foreground">
            {zh ? "赞助位明确标注，不影响自然排序或官网核验。" : "Sponsored slots are labeled and never change ranking."}
          </p>
        </div>
        <Link
          href={`${p}/sponsor#featured`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/55 bg-primary/10 px-4 py-1.5 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {zh ? "预订精选赞助位 ($199/30天 · 限 2 席)" : "Book Featured Slot ($199/30d · max 2)"}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {carousel.map((entry, i) =>
          entry.kind === "sponsored" ? (
            <li key={`s-${i}`} className="min-w-0">
              <SponsorCard variant="grid" sponsor={entry.sponsor} locale={locale} slotLabel="home-featured" />
            </li>
          ) : (
            <li key={entry.tool.slug} className="min-w-0">
              <ToolCard tool={toCompact(entry.tool, locale)} locale={locale} eagerThumb={i < 2} />
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

/** H5: Elevated Free vs Launch comparison strip placed above Category Hubs. */
function LaunchComparisonBand({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const tiers = [
    {
      name: zh ? "免费收录队列" : "Free Queue",
      price: "$0",
      sub: zh ? "按月批量审核" : "Monthly batch review",
      bullets: zh
        ? ["基础英文目录卡片", "rel=\"nofollow ugc\" 外链", "标准广告支持页面"]
        : ["Basic English listing card", "rel=\"nofollow ugc\" outbound link", "Standard ad-supported profile"],
      href: `${p}/submit`,
      cta: zh ? "免费提交" : "Submit free",
      primary: false,
    },
    {
      name: zh ? "Launch & GEO 增长包" : "Launch & GEO Pack",
      price: "$49",
      anchor: "$79",
      sub: zh ? "一次性 · 5 分钟极速上线" : "One-time · <5 min publish",
      bullets: zh
        ? ["永久 dofollow 外链 + 永久零广告主页", "中英双语富媒体详情页 + MCP 配置块", "优先写入 llms.txt 与 framestack-mcp"]
        : ["Permanent dofollow + Ad-Free profile forever", "Bilingual EN+ZH card + MCP/CLI setup block", "Priority llms.txt & framestack-mcp GEO sync"],
      href: `${p}/sponsor#launch-packs`,
      cta: zh ? "5 分钟极速上架 ($49)" : "Launch in <5 min ($49)",
      primary: true,
    },
    {
      name: zh ? "Launch Surge 爆发全案" : "Launch Surge Bundle",
      price: "$299",
      anchor: "$436",
      sub: zh ? "省 $137 · 30 天全站霸屏" : "Save $137 · 30d full takeover",
      bullets: zh
        ? ["含完整 Launch & GEO 增长包 ($49)", "30 天全站精选轮播 + 分类独占赞助", "加赠 7 天全站顶部公告栏霸屏 ($99 价值)"]
        : ["Full Launch & GEO Pack ($49 value)", "30d Featured Carousel + Category Sponsor", "Bonus 7d Global Top Ribbon ($99 value)"],
      href: `${p}/sponsor#bundles`,
      cta: zh ? "预订新品全案 ($299)" : "Book Launch Surge ($299)",
      primary: false,
    },
  ];

  return (
    <section
      aria-labelledby="launch-compare-title"
      className="rounded-3xl border border-border/70 bg-surface-1/90 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {zh ? "推广你的 AI 视频工具或 MCP" : "Ship a video tool, API, or MCP?"}
          </p>
          <h2 id="launch-compare-title" className="h2">
            {zh ? "免费排队，或 5 分钟极速上线并锁定全站曝光" : "Compare Free listing vs. <5 min Launch & Sponsorships"}
          </h2>
        </div>
        <Link href={`${p}/sponsor`} className="font-mono text-xs text-primary underline underline-offset-4">
          {zh ? "查看全部 8 档透明方案 →" : "See all 8 transparent plans →"}
        </Link>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={
              tier.primary
                ? "flex flex-col justify-between gap-4 rounded-2xl border border-primary bg-card p-5 shadow-[0_16px_42px_-26px_hsl(40_79%_35%)]"
                : "flex flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-background/50 p-5"
            }
          >
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">{tier.name}</h3>
                <span className="font-mono text-[11px] text-muted-foreground">{tier.sub}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-3xl font-semibold text-foreground">{tier.price}</span>
                {tier.anchor ? (
                  <span className="font-mono text-xs text-muted-foreground line-through">{tier.anchor}</span>
                ) : null}
              </div>
              <ul className="space-y-1.5 text-sm text-foreground/85">
                {tier.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={tier.href}
              className={tier.primary ? "btn-primary w-full rounded-full text-sm" : "btn-secondary w-full rounded-full text-sm"}
            >
              {tier.cta}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeView({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const toolsHref = `${p}/tools`;
  const hubCards = hubs.map((h) => ({ slug: h.slug, href: `${p}/category/${h.slug}`, title: zh ? h.titleZh : h.title, keyword: zh ? h.keywordZh : h.keyword, count: toolsInHub(h.slug).length }));
  const chips = hubCards.toSorted((a, b) => b.count - a.count).slice(0, 6).map((h) => ({ href: h.href, label: h.title, count: h.count }));
  const results = tools.slice(0, 4).map((t) => {
    const hub = getHub(t.categories[0]);
    return { href: `${p}/tools/${t.slug}`, name: t.name, meta: hub ? (zh ? hub.keywordZh : hub.keyword) : hostOf(t.url) };
  });
  const tags = [...new Set(hubs.map((h) => (zh ? h.keywordZh : h.keyword)).concat(facets.find((f) => f.key === "ops")?.values.slice(0, 8).map((v) => vl(v, locale)) ?? []))];
  const faq = homePageFaq(locale);
  const { pinnedSlides, organicPool } = buildCarouselPools(locale);

  return (
    <div className="flex min-w-0 flex-col">
      <JsonLd
        data={[
          itemListSchema(
            zh ? "AI Agent 视频剪辑工具" : "AI agent video editing tools",
            zh ? "/zh" : "/",
            tools.map((tool) => ({ name: tool.name, path: `${p}/tools/${tool.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />

      <Hero18
        locale={locale}
        badge={zh ? `核验日期 ${siteConfig.verifiedOn} · 收录 ${tools.length} 个工具` : `Verified ${siteConfig.verifiedOn} · ${tools.length} tools`}
        title={
          zh ? (
            <>
              <span className="inline-block">AI Agent 视频剪辑工具目录，</span>
              <br className="hidden sm:inline" />
              <span className="text-primary">每项都有官网证据。</span>
            </>
          ) : (
            <>A directory of AI agent video editing tools, <span className="text-primary">with receipts.</span></>
          )
        }
        subtitle={
          zh
            ? "对话式剪辑、Premiere/达芬奇/剪映 MCP、剪辑 API、自动粗剪、字幕与切片。没确认的字段就留空。"
            : "Chat editors, MCP servers for Premiere, Resolve and CapCut, editing APIs, auto rough cut, captions and clipping. If the vendor's page doesn't say it, we leave it blank."
        }
        spotlight={<HomeBannerCarousel pinnedSlides={pinnedSlides} organicPool={organicPool} slotCount={5} locale={locale} />}
        proofBar={<ProofBar locale={locale} />}
        chips={chips}
        results={results}
        allHref={toolsHref}
        allLabel={zh ? `浏览全部 ${tools.length} 个工具` : `Browse all ${tools.length} tools`}
        submitHref={`${p}/submit`}
        submitLabel={zh ? "发布你的工具" : "Launch Your Tool"}
      />

      <div className="mx-auto flex w-full min-w-0 max-w-content flex-col gap-20 px-4 pb-6 [&>*]:min-w-0">
        <WorkflowTracks locale={locale} />

        <FeaturedRow locale={locale} />

        <Showcase8
          title={zh ? "热门与新动态" : "Trending now, and what's new"}
          description={
            zh
              ? "热门按官网证据数量排序；“新增 Agent 功能”按厂商公布的上线月份。赞助位单独标注。"
              : "Trending ranks by evidence-backed attributes; “new agent features” uses the month the vendor shipped them. Sponsored slots are labeled."
          }
          items={trendItems(locale)}
          labels={{
            prev: zh ? "上一个" : "Previous",
            next: zh ? "下一个" : "Next",
            pause: zh ? "暂停自动轮播" : "Pause auto-rotation",
            play: zh ? "继续自动轮播" : "Resume auto-rotation",
            region: zh ? "热门工具轮播" : "Trending tools carousel",
            sponsored: zh ? "赞助" : "Sponsored",
            external: zh ? "在新标签页打开" : "opens in a new tab",
            of: zh ? "第 {n} / {total} 个" : "{n} of {total}",
          }}
        />

        {/* H5: Free vs Launch comparison elevated above Category Hubs */}
        <LaunchComparisonBand locale={locale} />

        <div className="mwg-defer-section">
          <Features5
            id="hubs"
            title={zh ? "选一个分类" : "Pick a hub"}
            description={zh ? "每个分类有简答、对比表和常见问题。" : "Each hub opens with a short answer, a comparison table and an FAQ."}
            cards={hubCards}
            all={{ href: toolsHref, title: zh ? "全部工具" : "Every tool", description: zh ? "筛选、表格对比、A–Z 索引" : "Filters, table compare, A–Z index" }}
            countLabel={zh ? "个工具" : "tools"}
          />
        </div>

        <section id="questions" aria-labelledby="questions-title" className="mwg-defer-section grid scroll-mt-24 items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="flex flex-col gap-5">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 id="questions-title" className="h2">{zh ? "或者回答三个问题" : "Or answer three questions"}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {zh ? "控制方式、自主程度、免费档。点选后在完整目录里查看匹配结果。" : "Control surface, autonomy, and free tier. Each answer opens the full directory with that filter applied."}
              </p>
            </div>
            {shortKeys.map((key) => {
              const facet = facets.find((item) => item.key === key);
              if (!facet) return null;
              return (
                <fieldset key={key} className="flex min-w-0 flex-col gap-2">
                  <legend className="mb-2 text-lg font-semibold">{questions[key][locale]}</legend>
                  <div className="flex flex-wrap gap-2">
                    {facet.values.map((value) => {
                      const n = tools.filter((t) => (key === "free" ? t.freeTier === true : key === "control" ? t.controlSurface.includes(value) : t.autonomy === value)).length;
                      return (
                        <a
                          key={value}
                          href={`${toolsHref}?${key}=${encodeURIComponent(value)}#directory`}
                          rel="nofollow"
                          className="facet-chip rounded-full border-border/70 bg-card text-muted-foreground hover:border-primary/70 hover:text-foreground"
                        >
                          {key === "free" ? (zh ? "有免费档" : "Has free tier") : vl(value, locale)}
                          <span className="font-mono tabular-nums text-muted-foreground/80">{n}</span>
                        </a>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
          <figure className="flex flex-col gap-3 overflow-hidden rounded-3xl border border-border/70 bg-surface-1 p-3">
            <Image
              src={zh ? "/how-to-zh.webp" : "/how-to.webp"}
              width={640}
              height={400}
              sizes="(min-width: 1024px) 560px, 92vw"
              loading="lazy"
              alt={zh ? "FrameStack 使用演示：选择分类、勾选 MCP 筛选、打开工具页查看证据" : "FrameStack walkthrough: open a hub, tick the MCP filter, open a tool page with evidence"}
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
            <figcaption className="px-2 pb-1 text-base leading-snug text-muted-foreground">
              {zh ? "选分类，或回答三个问题，然后打开工具页看官网证据。" : "Pick a hub or answer three questions, then open a tool page to read the vendor evidence."}
            </figcaption>
          </figure>
        </section>

        <div className="mwg-defer-section">
          <MethodologySummary locale={locale} />
        </div>

        <div className="mwg-defer-section">
          <Cta14
            eyebrow={zh ? "收录你的工具" : "List your tool"}
            title={zh ? "免费提交，或 5 分钟极速上线。" : "Submit free, or launch live in <5 min."}
            description={
              zh
                ? "填写官网与价格页链接。每个属性都要在官网找到原文才会标为已核验；需要永久 dofollow、双语富媒体页与 AI 搜索引用可直接选择 Launch & GEO 包。"
                : "Send the official site and pricing page. Attributes show as verified only when backed by your own page; need <5 min publish, permanent dofollow, and MCP/GEO citation? Choose Launch & GEO Pack."
            }
            primary={{ href: `${p}/submit`, label: zh ? "提交收录" : "Submit a listing" }}
            secondary={{ href: `${p}/badge`, label: zh ? "获取收录徽章" : "Get the listing badge" }}
            points={[
              { title: zh ? "免费或 5 分钟极速" : "Free or <5 min Launch", body: zh ? "免费队列按月核验，Launch 包 5 分钟自助上线。" : "Free queue reviewed monthly, or <5 min automated Launch Pack." },
              { title: zh ? "证据优先" : "Evidence first", body: zh ? "控制方式、导出格式、免费档逐项对照官网。" : "Control surface, exports and free tier are checked value by value." },
              { title: zh ? "赞助与收录分开" : "Sponsorship is separate", body: zh ? "赞助位单独标注，不改变自然排序或数据。" : "Sponsored slots are labeled and never change organic order or data." },
            ]}
            tags={tags}
          />
        </div>

        <div className="mwg-defer-section">
          <Cta12
            eyebrow={zh ? "赞助与推广" : "Promote"}
            title={zh ? "把你的工具放在正在挑选的人面前。" : "Put your tool in front of people choosing one."}
            description={
              zh
                ? "全站精选轮播与分类独占位均明确标注 Sponsored，首屏付费占比严格不超过 30%，一次性买断不自动续费。"
                : "Pinned Hero Carousel, Featured cards, and exclusive Category Hubs are clearly labeled Sponsored, capped at ≤30% of the first screen, with zero auto-renew."
            }
            primary={{ href: `${p}/sponsor`, label: zh ? "查看推广方案" : "See sponsor slots" }}
            secondary={{ href: `${p}/data`, label: zh ? "开发者数据集" : "Developer datasets" }}
            terminal={zh ? "#1 永不出售 · rel=sponsored · 不影响排名" : "#1 is never for sale · rel=sponsored · no ranking change"}
          />
        </div>

        <div className="mwg-defer-section">
          <EnterpriseAdvisoryCard locale={locale} />
        </div>

        <div className="mwg-defer-section">
          <Faq1 id="faq" title={zh ? "常见问题" : "FAQ"} items={faq} />
        </div>
      </div>
    </div>
  );
}
