"use client";

import Link from "next/link";
import { ArrowLeftRight, ArrowRight, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import type { CompactTool } from "@/lib/filter-core";
import { fl } from "@/lib/labels";
import type { Locale } from "@/lib/types";

export function ComparePicker({
  tools,
  locale,
  pairSlugs,
}: {
  tools: CompactTool[];
  locale: Locale;
  pairSlugs?: string[];
}) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const sorted = useMemo(() => tools.toSorted((a, b) => a.name.localeCompare(b.name)), [tools]);
  const pairSet = useMemo(() => new Set(pairSlugs ?? []), [pairSlugs]);
  const [slugA, setSlugA] = useState(() => sorted.find((t) => t.slug === "kling-o1")?.slug ?? sorted[0]?.slug ?? "");
  const [slugB, setSlugB] = useState(() => sorted.find((t) => t.slug === "remotion")?.slug ?? sorted[1]?.slug ?? "");

  const a = sorted.find((t) => t.slug === slugA) ?? sorted[0];
  const b = sorted.find((t) => t.slug === slugB) ?? sorted[1];

  if (!a || !b) return null;

  const directSlug = `${a.slug}-vs-${b.slug}`;
  const reverseSlug = `${b.slug}-vs-${a.slug}`;
  const matchedPairSlug = pairSet.has(directSlug) ? directSlug : pairSet.has(reverseSlug) ? reverseSlug : null;

  const swap = () => {
    setSlugA(slugB);
    setSlugB(slugA);
  };

  const evSet = (tool: CompactTool) => new Set(tool.ev);

  return (
    <section aria-labelledby="custom-compare-title" className="panel flex flex-col gap-5 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {zh ? "自由对比器" : "Custom comparison"}
          </p>
          <h2 id="custom-compare-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh ? "任意挑选两款工具即时并排对比" : "Compare any two tools side by side"}
          </h2>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <select
            aria-label={zh ? "选择工具 A" : "Select tool A"}
            value={slugA}
            onChange={(e) => setSlugA(e.target.value)}
            className="h-10 rounded-full border border-border/80 bg-background px-4 text-sm text-foreground focus:border-primary focus:outline-hidden"
          >
            {sorted.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={swap}
            aria-label={zh ? "互换两款工具" : "Swap tools"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-full border border-border/70 bg-surface-2 text-muted-foreground transition-colors hover:border-primary/70 hover:text-foreground"
          >
            <ArrowLeftRight className="size-4" aria-hidden />
          </button>
          <select
            aria-label={zh ? "选择工具 B" : "Select tool B"}
            value={slugB}
            onChange={(e) => setSlugB(e.target.value)}
            className="h-10 rounded-full border border-border/80 bg-background px-4 text-sm text-foreground focus:border-primary focus:outline-hidden"
          >
            {sorted.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-background/50">
        <table className="w-full min-w-[580px] text-left text-sm">
          <thead className="bg-card">
            <tr>
              <th className="w-36 p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {zh ? "维度" : "Attribute"}
              </th>
              {[a, b].map((t, i) => (
                <th key={`${t.slug}-${i}`} className="p-3 font-heading text-base font-semibold">
                  <Link href={`${prefix}/tools/${t.slug}`} className="hover:text-primary">
                    {t.name}
                  </Link>
                  <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">{t.host}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border/60 align-top">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {fl("controlSurface", locale)}
              </th>
              {[a, b].map((t, i) => {
                const ev = evSet(t);
                return (
                  <td key={`${t.slug}-ctrl-${i}`} className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {t.controlSurface.length ? (
                        t.controlSurface.map((v) => (
                          <AttrBadge key={v} value={v} locale={locale} kind="control" verified={ev.has(`controlSurface:${v}`)} />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr className="border-t border-border/60 align-top">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {fl("autonomy", locale)}
              </th>
              {[a, b].map((t, i) => (
                <td key={`${t.slug}-auto-${i}`} className="p-3">
                  {t.autonomy ? (
                    <AttrBadge value={t.autonomy} locale={locale} kind="autonomy" verified={evSet(t).has("autonomy")} />
                  ) : (
                    <NotVerified locale={locale} />
                  )}
                </td>
              ))}
            </tr>
            <tr className="border-t border-border/60 align-top">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {fl("exports", locale)}
              </th>
              {[a, b].map((t, i) => {
                const ev = evSet(t);
                return (
                  <td key={`${t.slug}-exp-${i}`} className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {t.exports.length ? (
                        t.exports.map((v) => (
                          <AttrBadge key={v} value={v} locale={locale} kind="export" verified={ev.has(`exports:${v}`)} />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr className="border-t border-border/60">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {fl("freeTier", locale)}
              </th>
              {[a, b].map((t, i) => (
                <td key={`${t.slug}-free-${i}`} className="p-3 font-mono text-xs">
                  {t.freeTier === true ? (zh ? "✓ 有" : "✓ Yes") : <NotVerified locale={locale} />}
                </td>
              ))}
            </tr>
            <tr className="border-t border-border/60">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {fl("openSource", locale)}
              </th>
              {[a, b].map((t, i) => (
                <td key={`${t.slug}-oss-${i}`} className="p-3 font-mono text-xs">
                  {t.openSource ? t.license ?? (zh ? "是" : "Yes") : zh ? "否 / 未声明" : "No / not stated"}
                </td>
              ))}
            </tr>
            <tr className="border-t border-border/60 bg-surface-2/30">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">
                {zh ? "查看" : "Links"}
              </th>
              {[a, b].map((t, i) => (
                <td key={`${t.slug}-links-${i}`} className="p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`${prefix}/tools/${t.slug}`}
                      className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-foreground hover:border-primary/70"
                    >
                      {zh ? "证据档案" : "Evidence profile"}
                    </Link>
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                    >
                      {zh ? "官网" : "Site"}
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {matchedPairSlug ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-surface-1 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            {zh
              ? "这对工具有完整证据对比页（决策指南、能力差异、官网原话引用与 Markdown 导出）："
              : "Full verified comparison page available (decision guide, capability diff, vendor quotes & Markdown export):"}
          </span>
          <Link
            href={`/compare/${matchedPairSlug}`}
            hrefLang={zh ? "en" : undefined}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-px"
          >
            {zh ? "打开完整对比页 (EN)" : "Open full comparison"}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      ) : null}
    </section>
  );
}
