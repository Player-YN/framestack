"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import type { Locale } from "@/lib/types";

const STATIC_LIGHT_SVG = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const STATIC_DARK_SVG = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

function BadgeCard({
  title,
  subtitle,
  previewBgClass,
  previewSrc,
  altText,
  previewWidth,
  previewHeight,
  htmlSnippet,
  mdSnippet,
  zh,
}: {
  title: string;
  subtitle: string;
  previewBgClass: string;
  previewSrc: string;
  altText: string;
  previewWidth?: number;
  previewHeight: number;
  htmlSnippet: string;
  mdSnippet: string;
  zh: boolean;
}) {
  return (
    <section className="panel flex flex-col gap-5 rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-lg font-semibold text-foreground">{title}</h3>
        <span className="font-mono text-xs text-muted-foreground">{subtitle}</span>
      </div>
      <div className={`flex min-h-20 items-center justify-center rounded-xl border border-border/60 p-6 ${previewBgClass}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewSrc}
          alt={altText}
          width={previewWidth}
          height={previewHeight}
          className={previewWidth ? undefined : "h-6 w-auto"}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h4>
          <CopyButton text={mdSnippet} label={zh ? "复制 Markdown" : "Copy Markdown"} copiedLabel={zh ? "已复制" : "Copied"} />
        </div>
        <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">
          {mdSnippet}
        </pre>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h4>
          <CopyButton text={htmlSnippet} label={zh ? "复制 HTML" : "Copy HTML"} copiedLabel={zh ? "已复制" : "Copied"} />
        </div>
        <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">
          {htmlSnippet}
        </pre>
      </div>
    </section>
  );
}

function BadgeBuilderInner({
  tools,
  locale,
}: {
  tools: Array<{ slug: string; name: string }>;
  locale: Locale;
}) {
  const zh = locale === "zh";
  const sp = useSearchParams();
  const initialSlug = sp.get("tool") ?? "";
  const validInitial = tools.some((t) => t.slug === initialSlug) ? initialSlug : "";
  const [selectedSlug, setSelectedSlug] = useState(validInitial);

  const selected = useMemo(
    () => tools.find((t) => t.slug === selectedSlug) ?? null,
    [tools, selectedSlug],
  );

  const targetUrl = selected
    ? `https://framestack.tools/tools/${selected.slug}?ref=badge`
    : "https://framestack.tools/?ref=badge";
  const altText = selected ? `${selected.name} verified on FrameStack` : "Listed on FrameStack";

  const liveSlug = selected ? selected.slug : "directory";
  const liveDarkPath = `/api/badge/${encodeURIComponent(liveSlug)}?theme=dark`;
  const liveLightPath = `/api/badge/${encodeURIComponent(liveSlug)}?theme=light`;
  const liveDarkSvg = `https://framestack.tools${liveDarkPath}`;
  const liveLightSvg = `https://framestack.tools${liveLightPath}`;

  const mdLiveDark = `[![${altText}](${liveDarkSvg})](${targetUrl})`;
  const htmlLiveDark = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${liveDarkSvg}" alt="${altText}" height="24" /></a>`;
  const mdLiveLight = `[![${altText}](${liveLightSvg})](${targetUrl})`;
  const htmlLiveLight = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${liveLightSvg}" alt="${altText}" height="24" /></a>`;

  const htmlStaticLight = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${STATIC_LIGHT_SVG}" alt="${altText}" width="180" height="48" /></a>`;
  const htmlStaticDark = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${STATIC_DARK_SVG}" alt="${altText}" width="180" height="48" /></a>`;
  const mdStaticLight = `[![${altText}](${STATIC_LIGHT_SVG})](${targetUrl})`;
  const mdStaticDark = `[![${altText}](${STATIC_DARK_SVG})](${targetUrl})`;

  return (
    <div className="flex flex-col gap-10">
      <div className="panel flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {zh ? "直达工具证据页" : "Direct profile deep-link"}
          </p>
          <p className="text-sm text-muted-foreground">
            {zh
              ? "选择你的工具以生成实时核验证据徽章与直达 /tools/[slug] 档案页的嵌入代码。"
              : "Pick your tool to generate a live dynamic evidence badge and snippets linking straight to your /tools/[slug] profile."}
          </p>
        </div>
        <select
          aria-label={zh ? "选择工具生成专属徽章" : "Select tool for direct badge link"}
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="h-10 min-w-60 rounded-full border border-border/80 bg-background px-4 text-sm text-foreground focus:border-primary focus:outline-hidden"
        >
          <option value="">{zh ? "通用目录徽章（framestack.tools）" : "General directory badge (framestack.tools)"}</option>
          {tools.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-400">
                {zh ? "实时动态 · SVG API" : "Live Dynamic · SVG API"}
              </span>
              <code className="font-mono text-xs text-muted-foreground">/api/badge/{liveSlug}</code>
            </div>
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              {zh ? "实时动态核验证据徽章" : "Live Dynamic Evidence Badge"}
            </h2>
            <p className="max-w-3xl text-sm text-muted-foreground">
              {zh
                ? "自动从 FrameStack 目录拉取最新核验证据条数与前 2 项核心控制方式（如 MCP、API、CLI），适合放在 GitHub README 与官网文档页。"
                : "Automatically renders your verified evidence receipt count and top 2 control surfaces (MCP, API, CLI, etc.) in a crisp shields.io-style pill."}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <BadgeCard
            title={zh ? "深色动态徽章（默认）" : "Live Dark Badge (default)"}
            subtitle={zh ? "适用于深色 README 与暗色文档" : "For dark READMEs & UIs"}
            previewBgClass="bg-slate-950"
            previewSrc={liveDarkPath}
            altText={altText}
            previewHeight={24}
            mdSnippet={mdLiveDark}
            htmlSnippet={htmlLiveDark}
            zh={zh}
          />
          <BadgeCard
            title={zh ? "浅色动态徽章" : "Live Light Badge"}
            subtitle={zh ? "适用于浅色页面与文档" : "For light docs & pages"}
            previewBgClass="bg-white"
            previewSrc={liveLightPath}
            altText={altText}
            previewHeight={24}
            mdSnippet={mdLiveLight}
            htmlSnippet={htmlLiveLight}
            zh={zh}
          />
        </div>
      </section>

      <section className="space-y-5">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {zh ? "静态品牌徽章" : "Static brand badges"}
          </p>
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            {zh ? "经典 Listed on FrameStack 徽章" : "Classic Listed on FrameStack Badges"}
          </h2>
          <p className="max-w-3xl text-sm text-muted-foreground">
            {zh
              ? "固定尺寸静态 SVG 徽章，适合官网页脚或产品发布页。"
              : "Fixed-size static SVG assets for product footers, press kits, and launch pages."}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <BadgeCard
            title={zh ? "浅色静态徽章" : "Static Light Badge"}
            subtitle={zh ? "适用于浅色页面与文档" : "For light docs & pages"}
            previewBgClass="bg-white"
            previewSrc="/badges/listed-on-framestack-light.svg"
            altText={altText}
            previewWidth={180}
            previewHeight={48}
            mdSnippet={mdStaticLight}
            htmlSnippet={htmlStaticLight}
            zh={zh}
          />
          <BadgeCard
            title={zh ? "深色静态徽章" : "Static Dark Badge"}
            subtitle={zh ? "适用于深色界面与 README" : "For dark UIs & READMEs"}
            previewBgClass="bg-slate-950"
            previewSrc="/badges/listed-on-framestack-dark.svg"
            altText={altText}
            previewWidth={180}
            previewHeight={48}
            mdSnippet={mdStaticDark}
            htmlSnippet={htmlStaticDark}
            zh={zh}
          />
        </div>
      </section>
    </div>
  );
}

export function BadgeBuilder({
  tools,
  locale,
}: {
  tools: Array<{ slug: string; name: string }>;
  locale: Locale;
}) {
  return (
    <Suspense fallback={null}>
      <BadgeBuilderInner tools={tools} locale={locale} />
    </Suspense>
  );
}
