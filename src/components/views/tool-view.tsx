import Link from "next/link";
import { AttrBadge, fieldKind, KindDot, Legend, NotVerified } from "@/components/attr-badge";
import { SectionHeader } from "@/components/section-header";
import { Crumbs } from "@/components/crumbs";
import { DemoMedia } from "@/components/demo-media";
import { ToolCard } from "@/components/tool-card";
import { alternativesFor, compareSlug, getHub, getTool, hasEvidence, hostOf, relatedPairs, summaryFor } from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { breadcrumbSchema, JsonLd, softwareSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

type Row = { field: string; values: string[]; verified: boolean };
type Group = { title: string; titleZh: string; rows: Row[] };

export function ToolView({ tool, locale }: { tool: Tool; locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const hub = getHub(tool.categories[0]);
  const summary = summaryFor(tool, locale);
  const groups: Group[] = [
    {
      title: "How you drive it",
      titleZh: "如何驱动",
      rows: [
        { field: "controlSurface", values: tool.controlSurface, verified: true },
        { field: "autonomy", values: tool.autonomy ? [tool.autonomy] : [], verified: true },
      ],
    },
    { title: "What it outputs", titleZh: "输出什么", rows: [{ field: "exports", values: tool.exports, verified: true }] },
    {
      title: "What it edits",
      titleZh: "剪辑什么",
      rows: [
        { field: "editOps", values: tool.editOps, verified: false },
        { field: "inputs", values: tool.inputs, verified: false },
      ],
    },
    {
      title: "Cost & hosting",
      titleZh: "价格与部署",
      rows: [
        { field: "apiPricing", values: tool.apiPricing ? [tool.apiPricing] : [], verified: true },
        { field: "pricingModel", values: tool.pricingModel, verified: false },
        { field: "hosting", values: tool.hosting, verified: false },
      ],
    },
  ];
  const evKey = (field: string, v: string) => (field === "autonomy" || field === "apiPricing" ? hasEvidence(tool, field) : hasEvidence(tool, field, v));
  const alts = alternativesFor(tool);
  const pairs = relatedPairs(tool);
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
        ]}
      />
      <Crumbs
        items={[
          { name: zh ? "目录" : "Directory", href: zh ? "/zh" : "/" },
          ...(hub ? [{ name: zh ? hub.titleZh : hub.title, href: `${p}/category/${hub.slug}` }] : []),
          { name: tool.name },
        ]}
      />
      <div className="panel grid gap-8 p-5 sm:p-6 lg:grid-cols-[1.1fr_1fr]">
        <header className="flex flex-col gap-4">
          <p className="meta">{hostOf(tool.url)}</p>
          <h1 className="h1">{tool.name}</h1>
          <p className="text-base leading-relaxed text-foreground/85 sm:text-lg">{summary}</p>
          <div className="flex flex-wrap gap-1">
            {tool.categories.map((c) => {
              const h = getHub(c);
              return h ? (
                <Link key={c} href={`${p}/category/${c}`} className="chip chip-cat hover:border-zinc-500">
                  {zh ? h.titleZh : h.title}
                </Link>
              ) : null;
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={tool.url} target="_blank" rel="noopener" className="btn-primary">
              {zh ? "官网" : "Official site"} ↗
            </a>
            {tool.pricingUrl ? (
              <a href={tool.pricingUrl} target="_blank" rel="noopener" className="btn-secondary">
                {zh ? "价格页" : "Pricing page"} ↗
              </a>
            ) : null}
          </div>
          <dl className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="panel-inset p-3">
              <dt className="text-muted-foreground">{fl("freeTier", locale)}</dt>
              <dd className="mt-1">{tool.freeTier === true ? <AttrBadge value={zh ? "有" : "Yes"} raw locale={locale} kind="price" evidence={hasEvidence(tool, "freeTier")} /> : <NotVerified locale={locale} />}</dd>
            </div>
            <div className="panel-inset p-3">
              <dt className="text-muted-foreground">{fl("openSource", locale)}</dt>
              <dd className="mt-1">{tool.openSource ? tool.license ?? (zh ? "是" : "Yes") : zh ? "否 / 未声明" : "No / not stated"}</dd>
            </div>
            <div className="panel-inset p-3">
              <dt className="text-muted-foreground">{fl("agent_features_since", locale)}</dt>
              <dd className="mt-1">
                {tool.agent_features_since ? (
                  <span title={tool.agent_features_source ?? undefined}>{tool.agent_features_since}</span>
                ) : (
                  <NotVerified locale={locale} />
                )}
              </dd>
            </div>
            <div className="panel-inset p-3">
              <dt className="text-muted-foreground">{fl("verified_at", locale)}</dt>
              <dd className="mt-1">{tool.verified_at}</dd>
            </div>
          </dl>
        </header>
        <div>
          {tool.demo ? (
            <DemoMedia demo={tool.demo} name={tool.name} locale={locale} />
          ) : (
            <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              {zh ? "暂无官方演示素材" : "No official demo media found"}
            </div>
          )}
        </div>
      </div>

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
                  <details className="panel-inset group p-3">
                    <summary className="cursor-pointer list-none text-xs font-medium text-info-verified">
                      <span className="mr-1 inline-block transition-transform group-open:rotate-90">›</span>
                      {zh ? `查看 ${evidences.length} 条官网证据` : `Show ${evidences.length} evidence snippet${evidences.length > 1 ? "s" : ""}`}
                    </summary>
                    <ul className="mt-2 flex flex-col gap-2">
                      {evidences.map((e) => (
                        <li key={`${e.field}-${e.v}`} className="text-xs leading-relaxed text-muted-foreground">
                          <span className="font-mono text-foreground">{vl(e.v, locale)}</span> — “…{e.ev}…”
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
      </section>

      {pairs.length ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={zh ? "对比" : "Compare"} />
          <div className="flex flex-wrap gap-2">
            {pairs.map((pair) => {
              const other = getTool(pair.a === tool.slug ? pair.b : pair.a);
              return (
                <Link key={compareSlug(pair.a, pair.b)} href={`/compare/${compareSlug(pair.a, pair.b)}`} className="btn-secondary">
                  {tool.name} vs {other?.name}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {alts.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <SectionHeader title={zh ? `${tool.name} 的替代品` : `Alternatives to ${tool.name}`} />
            <Link href={`/alternatives/${tool.slug}`} className="font-mono text-xs text-primary">
              {zh ? "全部" : "All alternatives"}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {alts.slice(0, 3).map((t) => (
              <ToolCard key={t.slug} tool={t} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
