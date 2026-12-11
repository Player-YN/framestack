import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AttrBadge, fieldKind, KindDot, Legend, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { SectionHeader } from "@/components/section-header";
import { Crumbs } from "@/components/crumbs";
import { DemoMedia } from "@/components/demo-media";
import { ToolCard } from "@/components/tool-card";
import { ToolOfficialResources } from "@/components/tool-official-resources";
import { Hero20 } from "@/components/blocks/hero-20";
import { outboundLink } from "@/lib/affiliates";
import { alternativesFor, compareSlug, getHub, getTool, hasEvidence, hostOf, relatedPairs, score, summaryFor, toCompact } from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { attributeEvidence, toolAttributeGroups, toolFreeTierValue, toolOpenSourceText, toolPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, JsonLd, softwareSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

export function ToolView({ tool, locale }: { tool: Tool; locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const hub = getHub(tool.categories[0]);
  const summary = summaryFor(tool, locale);
  const groups = toolAttributeGroups(tool);
  const evKey = (field: string, v: string) => attributeEvidence(tool, field, v, hasEvidence);
  const hubsShown = tool.categories.flatMap((c) => {
    const h = getHub(c);
    return h ? [{ slug: c, label: zh ? h.titleZh : h.title }] : [];
  });
  const pairs = relatedPairs(tool);
  const compareLabels = pairs.map((pair) => {
    const other = getTool(pair.a === tool.slug ? pair.b : pair.a);
    return `${tool.name} vs ${other?.name}`;
  });
  const cards = alternativesFor(tool).slice(0, 3).map((entry) => toCompact(entry, locale));
  const faq = toolPageFaq({ tool, locale, evidence: hasEvidence, hubLabels: hubsShown.map((h) => h.label), compareLabels, cards });
  const siteOut = outboundLink(tool, "site", "tool_hero");
  const pricingOut = tool.pricingUrl ? outboundLink(tool, "pricing", "tool_hero") : null;
  return (
    <article className="mx-auto flex max-w-content flex-col gap-12 px-4 py-8">
      <JsonLd
        data={[
          softwareSchema(tool, summary),
          breadcrumbSchema([
            { name: zh ? "目录" : "Directory", path: zh ? "/zh" : "/" },
            ...(hub ? [{ name: zh ? hub.titleZh : hub.title, path: `${p}/category/${hub.slug}` }] : []),
            { name: tool.name, path: `${p}/tools/${tool.slug}` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs
        items={[
          { name: zh ? "目录" : "Directory", href: zh ? "/zh" : "/" },
          ...(hub ? [{ name: zh ? hub.titleZh : hub.title, href: `${p}/category/${hub.slug}` }] : []),
          { name: tool.name },
        ]}
      />
      <Hero20
        eyebrow={hostOf(tool.url)}
        title={tool.name}
        description={
          <div className="flex flex-col gap-4">
            <p className="text-base leading-relaxed text-foreground/85 sm:text-lg">{summary}</p>
            <div className="flex flex-wrap gap-1">
              {hubsShown.map((h) => (
                <Link key={h.slug} href={`${p}/category/${h.slug}`} className="chip chip-cat hover:border-zinc-500">
                  {h.label}
                </Link>
              ))}
            </div>
          </div>
        }
        actions={
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-3">
              <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full">
                {zh ? "官网" : "Official site"} ↗
              </a>
              {pricingOut ? (
                <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full">
                  {zh ? "价格页" : "Pricing page"} ↗
                </a>
              ) : null}
              {siteOut.promoCode ? (
                <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-3 font-mono text-xs text-primary">
                  {zh ? "专属折扣码" : "Partner code"}:{" "}
                  <code className="select-all font-semibold tracking-wider text-foreground">{siteOut.promoCode}</code>
                </span>
              ) : null}
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">
              {siteOut.isAffiliate ? (
                zh ? (
                  <>含合作推广链接 · 排序与官网核验保持独立（<Link href="/zh/about#methodology" className="underline">评测说明</Link>）</>
                ) : (
                  <>Partner link · Rankings &amp; evidence stay independent (<Link href="/about#methodology" className="underline">methodology</Link>)</>
                )
              ) : zh ? (
                <>独立编辑档案 · 核验于 {tool.verified_at} · 无付费排名</>
              ) : (
                <>Independent editorial profile · Verified {tool.verified_at} · No paid rankings</>
              )}
            </p>
          </div>
        }
        aside={
          tool.demo ? (
            <DemoMedia demo={tool.demo} name={tool.name} locale={locale} />
          ) : (
            <div className="grid aspect-video place-items-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
              {zh ? "暂无官方演示素材" : "No official demo media found"}
            </div>
          )
        }
        metrics={[
          {
            label: fl("freeTier", locale),
            value: tool.freeTier === true ? <AttrBadge value={toolFreeTierValue(locale)} raw locale={locale} kind="price" evidence={hasEvidence(tool, "freeTier")} /> : <NotVerified locale={locale} />,
          },
          { label: fl("openSource", locale), value: <span className="font-mono text-base">{toolOpenSourceText(tool, locale)}</span> },
          {
            label: fl("agent_features_since", locale),
            value: tool.agent_features_since ? (
              <span className="font-mono text-base" title={tool.agent_features_source ?? undefined}>{tool.agent_features_since}</span>
            ) : (
              <NotVerified locale={locale} />
            ),
          },
          { label: fl("verified_at", locale), value: <span className="font-mono text-base">{tool.verified_at}</span> },
        ]}
      />

      <section
        aria-label={zh ? "核验摘要一览" : "Verified capabilities at a glance"}
        className="panel grid gap-4 rounded-2xl border border-info-verified/25 bg-surface-1/85 p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-info-verified">
            {zh ? "官网证据总览" : "Verified receipts"}
          </span>
          <div className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
            <ShieldCheck className="size-5 shrink-0 text-info-verified" aria-hidden />
            <span>{zh ? `${score(tool)} 条可查原文` : `${score(tool)} vendor receipts`}</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {zh ? `最近核验：${tool.verified_at}` : `Checked ${tool.verified_at}`}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("controlSurface", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.controlSurface.length ? (
              tool.controlSurface.map((v) => (
                <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={evKey("controlSurface", v)} />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("exports", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.exports.length ? (
              tool.exports.slice(0, 4).map((v) => (
                <AttrBadge key={v} value={v} locale={locale} kind="export" evidence={evKey("exports", v)} />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("autonomy", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.autonomy ? (
              <AttrBadge value={tool.autonomy} locale={locale} kind="autonomy" evidence={evKey("autonomy", tool.autonomy)} />
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>
      </section>

      <ToolOfficialResources tool={tool} locale={locale} />

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={zh ? "属性与证据" : "Attributes & evidence"}
          desc={zh ? "✓ = 厂商官网有原文证据；虚线 = 未核验。“官网扫描”组尚未逐项核验。" : "✓ = quoted on the vendor's own page; dashed = not verified. Groups marked “official-page scan” are not yet checked value by value."}
        />
        <Legend locale={locale} />
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => {
            const evidences = group.rows.flatMap((row) =>
              row.verified ? row.values.flatMap((v) => (evKey(row.field, v) ? [{ field: row.field, v, ev: evKey(row.field, v)! }] : [])) : []
            );
            const anyVerified = group.rows.some((r) => r.verified);
            return (
              <div key={group.title} className="panel flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="h3">{zh ? group.titleZh : group.title}</h3>
                  <span className={anyVerified ? "font-mono text-[10px] text-info-verified" : "font-mono text-[10px] text-muted-foreground"}>
                    {anyVerified ? (zh ? "✓ 逐项核验" : "✓ checked per value") : zh ? "官网扫描" : "official-page scan"}
                  </span>
                </div>
                {group.rows.map((row) => (
                  <div key={row.field} className="flex flex-col gap-1.5">
                    <p className="meta flex items-center gap-1.5">
                      <KindDot kind={fieldKind[row.field] ?? "ops"} />
                      {fl(row.field, locale)}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {row.values.length ? (
                        row.values.map((v) => (
                          <AttrBadge key={v} value={v} locale={locale} kind={fieldKind[row.field] ?? "ops"} evidence={row.verified ? evKey(row.field, v) : undefined} />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </div>
                ))}
                {evidences.length ? (
                  <details className="receipt">
                    <summary className="cursor-pointer text-xs font-medium">
                      {zh ? `查看 ${evidences.length} 条官网证据` : `Show ${evidences.length} evidence snippet${evidences.length > 1 ? "s" : ""}`}
                    </summary>
                    <ul className="mt-2 flex flex-col gap-2">
                      {evidences.map((e) => (
                        <li key={`${e.field}-${e.v}`} className="text-xs leading-relaxed text-[#5e5348]">
                          <span className="font-mono text-[#241c14]">{vl(e.v, locale)}</span>
                          {" "}“…{e.ev}…”
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {zh
            ? "证据片段摘自厂商官网、价格页或官方 README（英文原文）。未出现在官网上的值一律留空。"
            : "Evidence snippets are quoted from the vendor's homepage, pricing page, docs or official README. Values not found on an official page are left blank."}
          {tool.note ? ` ${tool.note}` : ""}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-surface-1/75 px-5 py-4 text-sm">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
              {zh ? `代表 ${tool.name} 团队？` : `Represent ${tool.name}?`}
            </p>
            <p className="text-muted-foreground">
              {zh
                ? "保持 MCP 端点、API 定价与官方演示为最新核验状态。"
                : "Keep your MCP endpoints, API pricing, and official setup guides verified."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <Link href={`${p}/submit`} className="rounded-full border border-border bg-surface-2 px-3.5 py-2 text-foreground transition-colors hover:border-primary/70">
              {zh ? "免费提交更正" : "Suggest free fix"}
            </Link>
            <Link href={`${p}/badge?tool=${encodeURIComponent(tool.slug)}`} className="rounded-full border border-border bg-surface-2 px-3.5 py-2 text-foreground transition-colors hover:border-primary/70">
              {zh ? "获取核验徽章" : "Embed badge"}
            </Link>
            <Link href={`${p}/sponsor#fast-track`} className="rounded-full bg-primary px-3.5 py-2 font-semibold text-primary-foreground transition-transform hover:-translate-y-px">
              {zh ? "快速收录与配置 ($49)" : "Fast-Track Profile ($49)"}
            </Link>
          </div>
        </div>
      </section>

      {pairs.length ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={zh ? "对比" : "Compare"} />
          <div className="flex flex-wrap gap-2">
            {pairs.map((pair, index) => (
              <Link
                key={compareSlug(pair.a, pair.b)}
                href={`/compare/${compareSlug(pair.a, pair.b)}`}
                hrefLang={zh ? "en" : undefined}
                className="btn-secondary rounded-full text-sm"
              >
                {compareLabels[index]}
                {zh ? <span className="ml-1 font-mono text-[10px] text-muted-foreground">EN</span> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {cards.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <SectionHeader title={zh ? `${tool.name} 的替代品` : `Alternatives to ${tool.name}`} />
            <Link href={`/alternatives/${tool.slug}`} hrefLang={zh ? "en" : undefined} className="font-mono text-xs text-primary">
              {zh ? "全部 (EN)" : "All alternatives"}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((t) => (
              <ToolCard key={t.slug} tool={t} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      <Faq1
        id="faq"
        title={zh ? "常见问题" : "FAQ"}
        description={zh ? "回答复述本页已经显示的属性、分类、对比和替代品。" : "Answers repeat the attributes, hub, compare links, and alternative cards already shown on this page."}
        items={faq}
      />
    </article>
  );
}
