import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FileSearch,
  GitCompare,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { ToolCard } from "@/components/tool-card";
import { localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import {
  getAllBestCollections,
  getBestCollection,
  type BestCollection,
} from "@/lib/best-collections";
import {
  compareSlug,
  curatedComparePairs,
  getHub,
  hasEvidence,
  hostOf,
  score,
  summaryFor,
  toCompact,
  tools,
} from "@/lib/catalog";
import { vl } from "@/lib/labels";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

/**
 * Local CSS variable scope guaranteeing Warm Daylight Archival inks on reused
 * semantic-token primitives (`Crumbs`, `Faq1`) independent of root theme timing.
 */
const DAYLIGHT_SCOPE_CLASS =
  "min-w-0 bg-[#F5F3EE] text-[#0F1115] [--background:43_26%_95%] [--foreground:220_18%_7%] [--card:0_0%_100%] [--card-foreground:220_18%_7%] [--muted:40_19%_91%] [--muted-foreground:220_10%_38%] [--border:38_18%_87%] [--primary:8_100%_56%] [--primary-foreground:0_0%_100%]";

function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

function bestCompareHrefForTool(
  tool: Tool,
  collectionSlugs: Set<string>,
  prefix: string,
): { href: string; labelEn: string; labelZh: string } {
  // Prefer a curated comparison pair where the rival is also in this collection.
  for (const pair of curatedComparePairs) {
    if (pair.a === tool.slug && collectionSlugs.has(pair.b)) {
      return {
        href: `${prefix}/compare/${compareSlug(pair.a, pair.b)}`,
        labelEn: "Compare",
        labelZh: "对比",
      };
    }
    if (pair.b === tool.slug && collectionSlugs.has(pair.a)) {
      return {
        href: `${prefix}/compare/${compareSlug(pair.a, pair.b)}`,
        labelEn: "Compare",
        labelZh: "对比",
      };
    }
  }
  // Fall back to any curated pair involving this tool.
  for (const pair of curatedComparePairs) {
    if (pair.a === tool.slug || pair.b === tool.slug) {
      return {
        href: `${prefix}/compare/${compareSlug(pair.a, pair.b)}`,
        labelEn: "Compare",
        labelZh: "对比",
      };
    }
  }
  return {
    href: `${prefix}/alternatives/${tool.slug}`,
    labelEn: "Alternatives",
    labelZh: "替代方案",
  };
}

function PartnerEditorialBand({
  locale,
  contextTitle,
}: {
  locale: Locale;
  contextTitle?: string;
}) {
  const zh = isZhLocale(locale);
  const p = localePrefix(locale);

  return (
    <section
      aria-label={zh ? "厂商合作与加急核验" : "Partner Spotlight and Expedited Verification"}
      className="rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(15,17,21,0.04)] sm:p-7"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F8B5F]">
              <Sparkles className="size-3" aria-hidden />
              {zh ? "厂商 GEO 加速包 · 独立核验防火墙" : "LAUNCH GEO PACK · EDITORIAL FIREWALL"}
            </span>
            <span className="font-mono text-[11px] text-[#6B7280]">
              {zh ? "自然排名永不售卖" : "Organic rankings are never for sale"}
            </span>
          </div>
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-[#0F1115]">
            {zh
              ? contextTitle
                ? `正在打造「${contextTitle}」相关 AI 视频工具？`
                : "正在打造 AI 视频剪辑工具、MCP 服务器或渲染 API？"
              : contextTitle
                ? `Building a tool for ${contextTitle}?`
                : "Shipping an AI video editor, MCP server, or rendering API?"}
          </h2>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            {zh
              ? "申请 Launch GEO Pack 获得 48 小时加急官网证据核验、Dofollow 独立档案页、动态证据徽章（SVG）与 llms.txt 索引同步——所有评分与自然排序均严格依据官网原文证据，绝不受付费影响。"
              : "Book the Launch GEO Pack for 48-hour expedited official-page auditing, a verified dofollow profile, live evidence SVG badge, and fresh llms.txt indexing—while keeping all rankings and verification checkmarks strictly evidence-driven."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href="/checkout?plan=launch-geo-pack"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3D1F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#E03216]"
          >
            <span>{zh ? "获取 Launch GEO Pack" : "Get Launch GEO Pack"}</span>
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
          </Link>
          <Link
            href={`${p}/submit`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC3] bg-[#FAF8F4] px-4 py-2.5 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#0F1115]/40 hover:bg-[#F5F3EE]"
          >
            {zh ? "免费提交收录" : "Submit free listing"}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BestIndexView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = isZhLocale(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const path = `${p}/best`;
  const collections = getAllBestCollections();
  const totalReceipts = tools.reduce((sum, t) => sum + score(t), 0);

  const pageTitle = zh
    ? "2026 年最佳 AI 视频剪辑工具榜单（12 大高频场景）"
    : "Best AI Video Editing Tools by Workflow (2026)";

  return (
    <div className={DAYLIGHT_SCOPE_CLASS}>
      <div className="mx-auto flex min-w-0 max-w-content flex-col gap-10 px-4 py-8 sm:py-10">
        <JsonLd
          data={[
            breadcrumbSchema([
              { name: dict.ui.directory, path: homePath },
              { name: zh ? "精选榜单" : "Best Guides", path },
            ]),
            itemListSchema(
              collections.map((c) => ({
                name: zh ? c.titleZh : c.title,
                url: `${p}/best/${c.slug}`,
                description: zh ? c.quickVerdictZh : c.quickVerdict,
              })),
              pageTitle,
            ),
          ]}
        />

        <Crumbs
          items={[
            { name: dict.ui.directory, href: homePath },
            { name: zh ? "精选榜单 (2026)" : "Best Guides (2026)" },
          ]}
        />

        {/* Editorial Archival Masthead */}
        <header className="rounded-3xl border border-[#E4DFD6] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(15,17,21,0.04)] sm:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F8B5F]">
              <ShieldCheck className="size-3.5" aria-hidden />
              {zh
                ? `12 大精选指南 · ${tools.length} 款工具 · ${totalReceipts} 条官网证据`
                : `12 BUYER GUIDES · ${tools.length} AUDITED TOOLS · ${totalReceipts} RECEIPTS`}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-heading text-3xl font-semibold tracking-[-0.03em] text-[#0F1115] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
            {pageTitle}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4B5563]">
            {zh
              ? "每一份榜单均直接从 FrameStack 经官网原文核验的目录实时计算——零杜撰评分、零虚构报价、自然排序永不售卖。按协议栈、免费档、开源协议或 NLE 宿主快速定位最优 AI 视频剪辑工具。"
              : "Every buyer guide is computed directly from FrameStack's official-page evidence catalog—zero fabricated ratings, zero invented pricing, and zero pay-to-rank placements. Pick a workflow below to inspect verified control surfaces, exports, and head-to-head specs."}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link
              href={`${p}/tools`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1115] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#FF3D1F]"
            >
              <Layers className="size-4" aria-hidden />
              {zh ? `浏览全部 ${tools.length} 款工具` : `Browse all ${tools.length} tools`}
            </Link>
            <Link
              href={`${p}/compare`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC3] bg-[#FAF8F4] px-4 py-2 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#0F1115]/40"
            >
              <GitCompare className="size-4" aria-hidden />
              {zh ? "横向对比中心" : "Compare Hub"}
            </Link>
            <Link
              href={`${p}/recommend`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3D1F]/35 bg-[#FFF5F2] px-4 py-2 text-sm font-semibold text-[#FF3D1F] transition-colors hover:bg-[#FF3D1F] hover:text-white"
            >
              <Compass className="size-4" aria-hidden />
              {zh ? "AI Stack 选型器" : "Stack Builder"}
            </Link>
          </div>
        </header>

        {/* 12 Buyer-Intent Collections Grid */}
        <section aria-label={zh ? "全部 12 份 2026 工具指南" : "All 12 2026 Buyer Guides"}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {collections.map((col) => {
              const topThree = col.tools.slice(0, 3);
              return (
                <article
                  key={col.slug}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(15,17,21,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF3D1F]/50 hover:shadow-[0_12px_28px_-14px_rgba(15,17,21,0.16)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {zh ? col.eyebrowZh : col.eyebrow}
                      </span>
                      <span className="shrink-0 rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#0F8B5F]">
                        {zh ? `${col.stats.total} 款` : `${col.stats.total} tools`}
                      </span>
                    </div>

                    <h2 className="mt-2.5 font-heading text-lg font-semibold leading-snug tracking-[-0.015em] text-[#0F1115]">
                      <Link
                        href={`${p}/best/${col.slug}`}
                        className="transition-colors group-hover:text-[#FF3D1F]"
                      >
                        {zh ? col.titleZh : col.title}
                      </Link>
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                      {zh ? col.introZh : col.intro}
                    </p>

                    {/* Real Dataset Telemetry Strip */}
                    <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px] text-[#4B5563]">
                      <span className="rounded-md border border-[#E4DFD6] bg-[#FAF8F4] px-2 py-0.5 tabular-nums">
                        {col.stats.mcpCount} MCP
                      </span>
                      <span className="rounded-md border border-[#E4DFD6] bg-[#FAF8F4] px-2 py-0.5 tabular-nums">
                        {zh ? `${col.stats.freeCount} 免费` : `${col.stats.freeCount} Free`}
                      </span>
                      <span className="rounded-md border border-[#E4DFD6] bg-[#FAF8F4] px-2 py-0.5 tabular-nums">
                        {col.stats.ossCount} OSS
                      </span>
                      <span className="rounded-md border border-[#E4DFD6] bg-[#FAF8F4] px-2 py-0.5 tabular-nums">
                        {zh ? `${col.stats.receiptTotal} 证据` : `${col.stats.receiptTotal} receipts`}
                      </span>
                    </div>

                    {/* Top 3 Real Verified Tools */}
                    <div className="mt-4 border-t border-[#EEEAE2] pt-3">
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {zh ? "证据核验前列" : "Top verified leaders"}
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs">
                        {topThree.map((t, idx) => (
                          <li key={t.slug} className="flex items-center justify-between gap-2">
                            <Link
                              href={`${p}/tools/${t.slug}`}
                              className="truncate font-medium text-[#0F1115] hover:text-[#FF3D1F]"
                            >
                              <span className="me-1.5 font-mono text-[#6B7280]">{idx + 1}.</span>
                              {t.name}
                            </Link>
                            <span
                              dir="ltr"
                              className="shrink-0 truncate font-mono text-[11px] text-[#6B7280]"
                            >
                              {hostOf(t.url)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EEEAE2] pt-3.5">
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      {zh ? `更新 ${col.lastmod}` : `Audited ${col.lastmod}`}
                    </span>
                    <Link
                      href={`${p}/best/${col.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF3D1F] transition-colors hover:text-[#0F1115]"
                    >
                      <span>{zh ? "查看完整榜单" : "Read 2026 Guide"}</span>
                      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <PartnerEditorialBand locale={locale} />
      </div>
    </div>
  );
}

export function BestDetailView({
  collection,
  locale,
}: {
  collection: BestCollection;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const zh = isZhLocale(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const indexPath = `${p}/best`;
  const path = `${p}/best/${collection.slug}`;

  const title = zh ? collection.titleZh : collection.title;
  const shortTitle = zh ? collection.shortTitleZh : collection.shortTitle;
  const eyebrow = zh ? collection.eyebrowZh : collection.eyebrow;
  const intro = zh ? collection.introZh : collection.intro;
  const quickVerdict = zh ? collection.quickVerdictZh : collection.quickVerdict;
  const faqs = zh ? collection.faqsZh : collection.faqs;

  const topTen = collection.tools.slice(0, 10);
  const collectionSlugSet = new Set(collection.tools.map((t) => t.slug));
  const compactTools = collection.tools.map((t) => toCompact(t, locale));
  const relatedCollections = collection.relatedSlugs
    .map((slug) => getBestCollection(slug))
    .filter((c): c is BestCollection => Boolean(c));
  const relatedHubObjs = collection.relatedHubs
    .map((slug) => getHub(slug))
    .filter((h): h is NonNullable<ReturnType<typeof getHub>> => Boolean(h));

  return (
    <div className={DAYLIGHT_SCOPE_CLASS}>
      <article className="mx-auto flex min-w-0 max-w-content flex-col gap-10 px-4 py-8 sm:py-10">
        <JsonLd
          data={[
            breadcrumbSchema([
              { name: dict.ui.directory, path: homePath },
              { name: zh ? "精选榜单" : "Best Guides", path: indexPath },
              { name: shortTitle, path },
            ]),
            itemListSchema(
              collection.tools.map((t) => ({
                name: t.name,
                url: `${p}/tools/${t.slug}`,
                description: summaryFor(t, locale),
              })),
              title,
            ),
            faqSchema(faqs),
          ]}
        />

        <Crumbs
          items={[
            { name: dict.ui.directory, href: homePath },
            { name: zh ? "精选榜单" : "Best Guides", href: indexPath },
            { name: shortTitle },
          ]}
        />

        {/* Hero Header + Verified Telemetry Strip */}
        <header className="rounded-3xl border border-[#E4DFD6] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(15,17,21,0.04)] sm:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#FF3D1F]">
              {eyebrow}
            </span>
            <span className="text-[#D6CFC3]" aria-hidden>
              ·
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0F8B5F]">
              <CheckCircle2 className="size-3" aria-hidden />
              {zh ? `核验日期 ${collection.lastmod}` : `Verified ${collection.lastmod}`}
            </span>
          </div>

          <h1 className="mt-3 max-w-4xl font-heading text-3xl font-semibold tracking-[-0.03em] text-[#0F1115] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.08]">
            {title}
          </h1>

          <p className="mt-3.5 max-w-3xl text-base leading-relaxed text-[#4B5563]">{intro}</p>

          {/* 4-Cell Verified Stats Strip */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E4DFD6] bg-[#FAF8F4] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
                {zh ? "核验工具数" : "Verified Tools"}
              </dt>
              <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[#0F1115]">
                {collection.stats.total}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E4DFD6] bg-[#FAF8F4] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
                {zh ? "确认有免费档" : "Free Tier Confirmed"}
              </dt>
              <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[#0F8B5F]">
                {collection.stats.freeCount}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E4DFD6] bg-[#FAF8F4] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
                {zh ? "支持 MCP 协议" : "MCP Servers"}
              </dt>
              <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[#0F1115]">
                {collection.stats.mcpCount}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E4DFD6] bg-[#FAF8F4] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
                {zh ? "官网原文证据" : "Official Receipts"}
              </dt>
              <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[#0F1115]">
                {collection.stats.receiptTotal}
              </dd>
            </div>
          </dl>

          {/* Anchor Jump Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <a
              href="#comparison-table"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3D1F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#E03216]"
            >
              {zh ? `查看 Top ${topTen.length} 对比表` : `Top ${topTen.length} Comparison Table`} ↓
            </a>
            <a
              href="#all-tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC3] bg-[#FAF8F4] px-4 py-2 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#0F1115]/40"
            >
              {zh ? `全部 ${collection.stats.total} 款工具` : `All ${collection.stats.total} Tools`}
            </a>
            <a
              href="#faq"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC3] bg-[#FAF8F4] px-4 py-2 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#0F1115]/40"
            >
              FAQ
            </a>
            <Link
              href={`${p}/recommend`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/30 bg-[#ECFDF5] px-4 py-2 text-sm font-medium text-[#0F8B5F] transition-colors hover:bg-[#0F8B5F] hover:text-white"
            >
              <Compass className="size-3.5" aria-hidden />
              {zh ? "个性化 Stack 推荐" : "Build Custom Stack"}
            </Link>
          </div>
        </header>

        {/* Quotable GEO Quick-Verdict Card (Engineered for AI Citation) */}
        <section
          id="quick-verdict"
          aria-label={zh ? "核心结论速览" : "Quick Verdict"}
          className="relative overflow-hidden rounded-2xl border border-[#E4DFD6] bg-[#FAF8F4] p-6 ps-7 shadow-[0_1px_2px_rgba(15,17,21,0.03)] sm:p-7 sm:ps-8"
        >
          <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-[#0F8B5F]" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F8B5F]">
              <FileSearch className="size-3.5" aria-hidden />
              {zh
                ? "QUICK VERDICT · 证据速览结论（可直接引用）"
                : "QUICK VERDICT · EVIDENCE-BACKED SUMMARY (2026)"}
            </p>
            <span className="font-mono text-[11px] text-[#6B7280]">
              {zh
                ? `${collection.stats.total} 款工具 · ${collection.stats.ossCount} 开源 · ${collection.stats.receiptTotal} 条证据`
                : `${collection.stats.total} tools · ${collection.stats.ossCount} OSS · ${collection.stats.receiptTotal} receipts`}
            </span>
          </div>
          <p className="mt-3 text-base leading-[1.65] font-medium text-[#0F1115] sm:text-[17px]">
            {quickVerdict}
          </p>
          <p className="mt-3 text-xs text-[#6B7280]">
            {zh ? "数据来源：FrameStack 官方页面逐项审计记录。" : "Source: FrameStack official-page evidence audit."}{" "}
            <Link
              href={`${p}/about#methodology`}
              className="underline decoration-[#D6CFC3] underline-offset-4 hover:text-[#FF3D1F]"
            >
              {zh ? "查看审计方法论" : "Inspect audit methodology"}
            </Link>
          </p>
        </section>

        {/* Structured Top 10 Comparison Table */}
        <section id="comparison-table" className="flex scroll-mt-20 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-[#0F1115]">
                {zh
                  ? `Top ${topTen.length} 核验工具横向参数对比`
                  : `Top ${topTen.length} Verified Tools — Side-by-Side Specs`}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                {zh
                  ? "按官网证据条数与协议匹配度排序；带 ✓ 标记的字段已由官网原文佐证。"
                  : "Ordered by official-page evidence receipt count plus protocol fit. Checkmarked values carry verbatim official-page receipts."}
              </p>
            </div>
            <Link
              href={`${p}/compare`}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#FF3D1F] hover:text-[#0F1115]"
            >
              {zh ? "打开完整对比器" : "Open full comparator"}
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(15,17,21,0.04)]">
            <table className="w-full min-w-[820px] border-collapse text-start text-sm">
              <thead className="border-b border-[#E4DFD6] bg-[#FAF8F4] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3 text-start">{zh ? "工具" : "Tool"}</th>
                  <th className="px-4 py-3 text-start">{zh ? "控制方式" : "Control Surface"}</th>
                  <th className="px-4 py-3 text-start">{zh ? "导出格式" : "Exports"}</th>
                  <th className="px-4 py-3 text-start">{zh ? "定价 / 免费档" : "Pricing / Free Tier"}</th>
                  <th className="px-4 py-3 text-start">{zh ? "开源" : "Open Source"}</th>
                  <th className="px-4 py-3 text-start">{zh ? "官网证据" : "Verified Receipts"}</th>
                  <th className="px-4 py-3 text-end">{zh ? "操作" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEAE2]">
                {topTen.map((tool, index) => {
                  const cmp = bestCompareHrefForTool(tool, collectionSlugSet, p);
                  const receipts = score(tool);
                  return (
                    <tr key={tool.slug} className="align-top transition-colors hover:bg-[#FAF8F4]/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F5F3EE] font-mono text-[11px] font-semibold tabular-nums text-[#4B5563]">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`${p}/tools/${tool.slug}`}
                              className="font-heading text-[15px] font-semibold text-[#0F1115] hover:text-[#FF3D1F]"
                            >
                              {tool.name}
                            </Link>
                            <p dir="ltr" className="font-mono text-[11px] text-[#6B7280]">
                              {hostOf(tool.url)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {tool.controlSurface.length ? (
                            tool.controlSurface.slice(0, 4).map((cs) => {
                              const verified = Boolean(hasEvidence(tool, "controlSurface", cs));
                              return (
                                <span
                                  key={cs}
                                  className="inline-flex items-center gap-0.5 rounded-md border border-[#E4DFD6] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[11px] text-[#0F1115]"
                                >
                                  {verified ? (
                                    <span className="text-[#0F8B5F]" aria-hidden>
                                      ✓
                                    </span>
                                  ) : null}
                                  {vl(cs, locale)}
                                </span>
                              );
                            })
                          ) : (
                            <span className="font-mono text-xs text-[#6B7280]">
                              {zh ? "未核验" : "Not verified"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {tool.exports.length ? (
                            tool.exports.slice(0, 4).map((exp) => {
                              const verified = Boolean(hasEvidence(tool, "exports", exp));
                              return (
                                <span
                                  key={exp}
                                  className="inline-flex items-center gap-0.5 rounded-md border border-[#E4DFD6] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#4B5563]"
                                >
                                  {verified ? (
                                    <span className="text-[#0F8B5F]" aria-hidden>
                                      ✓
                                    </span>
                                  ) : null}
                                  {vl(exp, locale)}
                                </span>
                              );
                            })
                          ) : (
                            <span className="font-mono text-xs text-[#6B7280]">
                              {zh ? "未核验" : "Not verified"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1">
                          {tool.freeTier === true ? (
                            <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F8B5F]">
                              ✓ {zh ? "有免费档" : "Free tier"}
                            </span>
                          ) : (
                            <span className="font-mono text-xs text-[#6B7280]">
                              {tool.freeTier === false
                                ? zh
                                  ? "无免费档"
                                  : "Paid only"
                                : zh
                                  ? "未核验"
                                  : "Not verified"}
                            </span>
                          )}
                          {tool.pricingModel.length ? (
                            <span className="text-xs text-[#4B5563]">
                              {tool.pricingModel
                                .slice(0, 2)
                                .map((pm) => vl(pm, locale))
                                .join(" · ")}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {tool.openSource ? (
                          <span className="inline-flex items-center rounded-full border border-[#0F8B5F]/25 bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F8B5F]">
                            {tool.license ? `OSS · ${tool.license}` : "OSS"}
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-[#6B7280]">
                            {zh ? "闭源 / 未声明" : "No / N/S"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E4DFD6] bg-[#FAF8F4] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#0F1115]">
                          <ShieldCheck className="size-3 text-[#0F8B5F]" aria-hidden />
                          {zh ? `${receipts} 条` : `${receipts} receipts`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-end">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link
                            href={`${p}/tools/${tool.slug}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[#D6CFC3] bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] font-semibold text-[#0F1115] transition-colors hover:border-[#FF3D1F] hover:text-[#FF3D1F]"
                          >
                            {zh ? "详情" : "Inspect"}
                            <ArrowUpRight className="size-3" aria-hidden />
                          </Link>
                          <Link
                            href={cmp.href}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E4DFD6] bg-[#FAF8F4] px-3 py-1 font-mono text-[11px] font-medium text-[#4B5563] transition-colors hover:border-[#0F1115]/40 hover:text-[#0F1115]"
                          >
                            {zh ? cmp.labelZh : cmp.labelEn}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Native Editorial Partner Band (Bright Archival, zero dark boxes) */}
        <PartnerEditorialBand locale={locale} contextTitle={shortTitle} />

        {/* Full Matching ToolCard Grid */}
        <section id="all-tools" className="flex scroll-mt-20 flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-[#0F1115]">
                {zh
                  ? `全部 ${collection.stats.total} 款符合条件工具`
                  : `All ${collection.stats.total} Matching Tools`}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                {zh
                  ? "点击任意工具卡片查看完整官网原文证据、MCP 配置、NLE 导出格式与替代产品。"
                  : "Open any card to inspect verbatim official-page receipts, control surfaces, NLE exports, and curated alternatives."}
              </p>
            </div>
            <Link
              href={`${p}/tools`}
              className="inline-flex items-center gap-1 rounded-full border border-[#D6CFC3] bg-[#FFFFFF] px-4 py-1.5 text-xs font-medium text-[#0F1115] transition-colors hover:border-[#FF3D1F] hover:text-[#FF3D1F]"
            >
              {zh ? "在完整目录中继续筛选" : "Filter full directory"}
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {compactTools.map((item, idx) => (
              <ToolCard key={item.slug} tool={item} locale={locale} eagerThumb={idx < 3} />
            ))}
          </div>
        </section>

        {/* Related Head-to-Head Comparisons & Category Hubs */}
        {collection.relatedComparisons.length > 0 || relatedHubObjs.length > 0 ? (
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {collection.relatedComparisons.length > 0 ? (
              <div className="rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] p-6">
                <h2 className="font-heading text-lg font-semibold text-[#0F1115]">
                  {zh ? "相关横向对比（Head-to-Head）" : "Related Head-to-Head Comparisons"}
                </h2>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {zh
                    ? "基于官网核验参数直接对比本榜单中的热门候选工具。"
                    : "Side-by-side verified attribute tables comparing top tools from this guide."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {collection.relatedComparisons.map((pair) => (
                    <Link
                      key={pair.slug}
                      href={`${p}/compare/${pair.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DFD6] bg-[#FAF8F4] px-3.5 py-1.5 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#FF3D1F] hover:text-[#FF3D1F]"
                    >
                      <GitCompare className="size-3.5 text-[#6B7280]" aria-hidden />
                      {pair.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {relatedHubObjs.length > 0 ? (
              <div className="rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] p-6">
                <h2 className="font-heading text-lg font-semibold text-[#0F1115]">
                  {zh ? "所属工作流分类中心" : "Related Workflow Category Hubs"}
                </h2>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {zh
                    ? "前往对应分类中心使用多维筛选器（自主程度、部署方式、导出格式）。"
                    : "Explore interactive multi-facet filters inside the underlying workflow hubs."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {relatedHubObjs.map((hub) => {
                    const locHub = getLocalizedHub(hub, locale);
                    return (
                      <Link
                        key={hub.slug}
                        href={`${p}/category/${hub.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DFD6] bg-[#FAF8F4] px-3.5 py-1.5 text-sm font-medium text-[#0F1115] transition-colors hover:border-[#0F8B5F] hover:text-[#0F8B5F]"
                      >
                        <Layers className="size-3.5 text-[#6B7280]" aria-hidden />
                        {locHub.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Verified FAQ (Synced 1:1 with FAQPage JSON-LD) */}
        <div className="rounded-3xl border border-[#E4DFD6] bg-[#FFFFFF] p-6 sm:p-8">
          <Faq1
            id="faq"
            title={zh ? "常见问题与核验说明" : "Frequently Asked Questions"}
            description={shortTitle}
            items={faqs}
          />
        </div>

        {/* Cross-Links to Related /best/* Collections */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-[#0F1115]">
              {zh ? "更多 2026 精选工具榜单" : "More 2026 Buyer Guides"}
            </h2>
            <Link
              href={indexPath}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#FF3D1F] hover:text-[#0F1115]"
            >
              {zh ? "查看全部 12 份榜单" : "View all 12 guides"}
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedCollections.map((rel) => (
              <Link
                key={rel.slug}
                href={`${p}/best/${rel.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E4DFD6] bg-[#FFFFFF] p-4 transition-all hover:border-[#FF3D1F]/50"
              >
                <div>
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#0F8B5F]">
                    {zh ? `${rel.stats.total} 款核验工具` : `${rel.stats.total} verified tools`}
                  </span>
                  <h3 className="mt-1.5 font-heading text-base font-semibold text-[#0F1115] group-hover:text-[#FF3D1F]">
                    {zh ? rel.shortTitleZh : rel.shortTitle}
                  </h3>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-[#6B7280] group-hover:text-[#FF3D1F]">
                  {zh ? "阅读指南" : "Read guide"}
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
