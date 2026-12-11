import Image from "next/image";
import Link from "next/link";
import { Cta12 } from "@/components/blocks/cta-12";
import { Cta14 } from "@/components/blocks/cta-14";
import { Faq1 } from "@/components/blocks/faq-1";
import { Features5 } from "@/components/blocks/features-5";
import { Hero18 } from "@/components/blocks/hero-18";
import { HomeBannerCarousel, type BannerSlide } from "@/components/home-banner-carousel";
import { Showcase8, type TrendItem } from "@/components/blocks/showcase-8";
import { EnterpriseAdvisoryCard, MethodologySummary } from "@/components/editorial-methodology-band";
import { ToolCard } from "@/components/tool-card";
import { WorkflowTracks } from "@/components/workflow-tracks";
import { siteConfig } from "@/config/site";
import { facets, getHub, getTool, hostOf, hubs, score, summaryFor, thumbUrl, toCompact, tools, toolsInHub, clampWords } from "@/lib/catalog";
import { vl } from "@/lib/labels";
import { homePageFaq } from "@/lib/page-faq";
import { activeSponsors, firstScreen, type Entry } from "@/lib/sponsors";
import { faqSchema, JsonLd, itemListSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

const shortKeys = ["control", "autonomy", "free"] as const;

const CURATED_BANNER_SLUGS = ["kling-o1", "klap", "vizard", "submagic", "remotion"] as const;

const BANNER_TAGLINES: Record<(typeof CURATED_BANNER_SLUGS)[number], { en: string; zh: string }> = {
  "kling-o1": { en: "Official MCP & plugins — Global & China", zh: "官方 MCP 与多端插件 · 全球与国内双区" },
  klap: { en: "Long-to-short clipping via API & MCP", zh: "长视频自动切片 · 官方 API 与 MCP" },
  vizard: { en: "Podcast & meeting clips with developer API", zh: "播客会议自动拆条与开发者 API" },
  submagic: { en: "Dynamic captions, auto B-roll & API", zh: "爆款动态字幕、自动 B-Roll 与 API" },
  remotion: { en: "Programmatic React video + official Agent Skills", zh: "React 程序化视频框架 + 官方 Agent Skills" },
};

function faviconFor(host: string, size = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
}

function bannerSlides(locale: Locale): BannerSlide[] {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const slides: BannerSlide[] = [];

  for (const sponsor of activeSponsors().filter((s) => s.slot === "carousel").slice(0, 2)) {
    const domain = hostOf(sponsor.url);
    slides.push({
      id: `sponsor-${sponsor.name}`,
      badge: zh ? "赞助" : "Sponsored",
      name: sponsor.name,
      tagline: clampWords(zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline, 64),
      href: sponsor.url,
      external: true,
      sponsored: true,
      ctaLabel: zh ? `访问 ${sponsor.name}` : `Visit ${sponsor.name}`,
      domain,
      logoUrl: faviconFor(domain),
      tags: [zh ? "赞助精选" : "Featured Sponsor"],
      thumb: null,
    });
  }

  for (const slug of CURATED_BANNER_SLUGS) {
    if (slides.length >= 5) break;
    const tool = getTool(slug);
    if (!tool) continue;
    const hub = getHub(tool.categories[0]);
    const domain = hostOf(tool.url);
    slides.push({
      id: tool.slug,
      badge: hub ? (zh ? hub.titleZh : hub.title) : zh ? "已核验工具" : "Verified tool",
      name: tool.name,
      tagline: BANNER_TAGLINES[slug][locale],
      href: `${p}/tools/${tool.slug}`,
      ctaLabel: zh ? `查看 ${tool.name}` : `Inspect ${tool.name}`,
      domain,
      logoUrl: faviconFor(domain),
      tags: tool.controlSurface.slice(0, 3).map((v) => vl(v, locale)),
      evidenceCount: score(tool),
      promoCode: slug === "klap" ? "GROWTHFRAMESTACK" : undefined,
      thumb: thumbUrl(tool),
    });
  }

  return slides.slice(0, 5);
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

function FeaturedRow({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const { carousel } = firstScreen();
  return (
    <section aria-labelledby="featured-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="featured-title" className="h2">{zh ? "精选" : "Featured"}</h2>
        <Link href={zh ? "/zh/sponsor" : "/sponsor"} className="text-base text-muted-foreground underline-offset-2 hover:text-primary hover:underline">
          {zh ? "赞助位明确标注，不影响排序" : "Sponsored slots are labeled and never change ranking"}
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {carousel.map((entry, i) =>
          entry.kind === "sponsored" ? (
            <li key={`s-${i}`} className="min-w-0">
              <a
                href={entry.sponsor.url}
                target="_blank"
                rel="sponsored noopener"
                data-sponsored="true"
                className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-primary/50 bg-card p-5 shadow-[0_12px_32px_-20px_hsl(40_79%_35%)] transition-colors hover:border-primary"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-fit rounded-full border border-primary/60 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                      {zh ? "赞助" : "Sponsored"}
                    </span>
                    <span className="truncate font-mono text-xs text-muted-foreground">{hostOf(entry.sponsor.url)}</span>
                  </div>
                  <span className="font-heading text-lg font-semibold text-foreground">{entry.sponsor.name}</span>
                  <span className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {zh ? entry.sponsor.taglineZh || entry.sponsor.tagline : entry.sponsor.tagline}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 border-t border-border/60 pt-3 font-mono text-xs font-semibold text-primary">
                  {zh ? `访问 ${entry.sponsor.name} ↗` : `Visit ${entry.sponsor.name} ↗`}
                </span>
              </a>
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
        spotlight={<HomeBannerCarousel slides={bannerSlides(locale)} locale={locale} />}
        chips={chips}
        results={results}
        allHref={toolsHref}
        allLabel={zh ? `浏览全部 ${tools.length} 个工具` : `Browse all ${tools.length} tools`}
        submitHref={`${p}/submit`}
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
            title={zh ? "免费提交，按官网证据审核。" : "Submit for free. We check it against your own pages."}
            description={
              zh
                ? "填写官网与价格页链接。每个属性都要在官网找到原文才会标为已核验；找不到就显示“未核验”。"
                : "Send the official site and pricing page. An attribute shows as verified only when your own page says it; otherwise it reads Not verified."
            }
            primary={{ href: `${p}/submit`, label: zh ? "提交收录" : "Submit a listing" }}
            secondary={{ href: `${p}/badge`, label: zh ? "获取收录徽章" : "Get the listing badge" }}
            points={[
              { title: zh ? "免费收录" : "Free listing", body: zh ? "提交不收费，按队列人工审核。" : "No fee to be listed; submissions are reviewed in order." },
              { title: zh ? "证据优先" : "Evidence first", body: zh ? "控制方式、导出格式、免费档逐项对照官网。" : "Control surface, exports and free tier are checked value by value." },
              { title: zh ? "赞助与收录分开" : "Sponsorship is separate", body: zh ? "赞助位单独标注，不改变自然排序或数据。" : "Sponsored slots are labeled and never change organic order or data." },
            ]}
            tags={tags}
          />
        </div>

        <div className="mwg-defer-section">
          <Cta12
            eyebrow={zh ? "赞助" : "Sponsor"}
            title={zh ? "把你的工具放在正在挑选的人面前。" : "Put your tool in front of people choosing one."}
            description={
              zh
                ? "首页精选卡片与热门第 2、3 位可赞助，明确标注 Sponsored，首屏付费占比不超过 30%。"
                : "A Featured card and Trending #2/#3 are available. Each is labeled Sponsored, and paid entries never exceed 30% of the first screen."
            }
            primary={{ href: `${p}/sponsor`, label: zh ? "查看赞助位" : "See sponsor slots" }}
            secondary={{ href: `${p}/contact`, label: zh ? "联系我们" : "Contact" }}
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
