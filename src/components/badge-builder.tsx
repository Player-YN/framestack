"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import type { Locale } from "@/lib/types";

const LIGHT_SVG = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const DARK_SVG = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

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

  const htmlLight = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${LIGHT_SVG}" alt="${altText}" width="180" height="48" /></a>`;
  const htmlDark = `<a href="${targetUrl}" target="_blank" rel="noopener"><img src="${DARK_SVG}" alt="${altText}" width="180" height="48" /></a>`;
  const mdLight = `[![${altText}](${LIGHT_SVG})](${targetUrl})`;
  const mdDark = `[![${altText}](${DARK_SVG})](${targetUrl})`;

  return (
    <div className="flex flex-col gap-6">
      <div className="panel flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {zh ? "直达工具证据页" : "Direct profile deep-link"}
          </p>
          <p className="text-sm text-muted-foreground">
            {zh
              ? "选择你的工具以生成直达 `/tools/[slug]` 证据档案页的专属徽章代码。"
              : "Pick your tool to link the badge directly to your verified `/tools/[slug]` evidence page."}
          </p>
        </div>
        <select
          aria-label={zh ? "选择工具生成专属徽章" : "Select tool for direct badge link"}
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="h-10 min-w-56 rounded-full border border-border/80 bg-background px-4 text-sm text-foreground focus:border-primary focus:outline-hidden"
        >
          <option value="">{zh ? "通用目录徽章（framestack.tools）" : "General directory badge (framestack.tools)"}</option>
          {tools.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">{zh ? "浅色徽章" : "Light badge"}</h2>
            <span className="font-mono text-xs text-muted-foreground">{zh ? "适用于浅色页面与文档" : "For light docs & pages"}</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-light.svg" alt={altText} width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlLight} label={zh ? "复制 HTML" : "Copy HTML"} copiedLabel={zh ? "已复制" : "Copied"} />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlLight}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdLight} label={zh ? "复制 Markdown" : "Copy Markdown"} copiedLabel={zh ? "已复制" : "Copied"} />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdLight}</pre>
          </div>
        </section>

        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">{zh ? "深色徽章" : "Dark badge"}</h2>
            <span className="font-mono text-xs text-muted-foreground">{zh ? "适用于深色界面与 README" : "For dark UIs & READMEs"}</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-slate-950 p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-dark.svg" alt={altText} width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlDark} label={zh ? "复制 HTML" : "Copy HTML"} copiedLabel={zh ? "已复制" : "Copied"} />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlDark}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdDark} label={zh ? "复制 Markdown" : "Copy Markdown"} copiedLabel={zh ? "已复制" : "Copied"} />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdDark}</pre>
          </div>
        </section>
      </div>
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
