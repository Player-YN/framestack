import { BookOpen, ExternalLink, Globe, Package, Puzzle, ShieldAlert } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SectionHeader } from "@/components/section-header";
import type { Locale, OfficialResourceLink, Tool } from "@/lib/types";

function regionBadge(region: OfficialResourceLink["region"], zh: boolean) {
  if (region === "global") {
    return {
      label: zh ? "国际区 · Global (kling.ai)" : "Global (kling.ai)",
      className: "border-info-control/45 bg-info-control/10 text-info-control",
    };
  }
  if (region === "china") {
    return {
      label: zh ? "中国区 · China (klingai.com)" : "China (klingai.com)",
      className: "border-info-export/45 bg-info-export/10 text-info-export",
    };
  }
  return {
    label: zh ? "国际区 & 中国区" : "Global & China",
    className: "border-info-autonomy/45 bg-info-autonomy/10 text-info-autonomy",
  };
}

function kindIcon(kind: OfficialResourceLink["kind"]) {
  if (kind === "guide") return BookOpen;
  if (kind === "package") return Package;
  return Puzzle;
}

export function ToolOfficialResources({ tool, locale }: { tool: Tool; locale: Locale }) {
  const resources = tool.officialResources;
  if (!resources || !resources.links.length) return null;
  const zh = locale === "zh";

  return (
    <section
      id="official-resources"
      aria-labelledby="official-resources-title"
      className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 pb-10"
    >
      <SectionHeader
        id="official-resources-title"
        title={zh ? "官方接入指南、插件与分区端点" : "Official setup guides, agent plugins & regional endpoints"}
        desc={
          zh
            ? `所有链接与包名均对照官方仓库与注册表核验（核验日期 ${tool.verified_at}）。`
            : `All links, repositories, and packages verified directly against official vendor sources (verified ${tool.verified_at}).`
        }
      />

      <div className="rounded-2xl border border-primary/45 bg-surface-1 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-primary/40 bg-primary/10 text-primary">
            <ShieldAlert className="size-4" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {zh ? "国际区 / 中国区独立账号与 OAuth 端点" : "Separate Global vs. China accounts & OAuth endpoints"}
              </p>
              <p className="text-sm leading-relaxed text-foreground/90">
                {zh ? resources.regionalNoticeZh : resources.regionalNotice}
              </p>
            </div>
            {(resources.globalEndpoint || resources.chinaEndpoint) ? (
              <div className="grid gap-3 md:grid-cols-2">
                {resources.globalEndpoint ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-info-control">
                        {zh ? "国际区 MCP 端点 (Global)" : "Global MCP endpoint"}
                      </p>
                      <p className="truncate font-mono text-xs text-foreground">{resources.globalEndpoint}</p>
                    </div>
                    <CopyButton
                      text={resources.globalEndpoint}
                      label={zh ? "复制" : "Copy"}
                      copiedLabel={zh ? "已复制" : "Copied"}
                    />
                  </div>
                ) : null}
                {resources.chinaEndpoint ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-info-export">
                        {zh ? "中国区 MCP 端点 (China)" : "China MCP endpoint"}
                      </p>
                      <p className="truncate font-mono text-xs text-foreground">{resources.chinaEndpoint}</p>
                    </div>
                    <CopyButton
                      text={resources.chinaEndpoint}
                      label={zh ? "复制" : "Copy"}
                      copiedLabel={zh ? "已复制" : "Copied"}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resources.links.map((item) => {
          const badge = regionBadge(item.region, zh);
          const Icon = kindIcon(item.kind);
          return (
            <article
              key={item.url}
              className="panel flex min-w-0 flex-col justify-between gap-4 rounded-2xl p-5"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${badge.className}`}>
                    <Globe className="size-3" aria-hidden />
                    {badge.label}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-heading text-lg font-semibold leading-snug text-foreground">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-primary"
                    >
                      <span>{zh ? item.labelZh : item.label}</span>
                      <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    </a>
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {zh ? item.detailZh : item.detail}
                  </p>
                </div>
                {item.command ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 px-3 py-2">
                    <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-foreground/90">
                      {item.command}
                    </code>
                    <CopyButton
                      text={item.command}
                      label={zh ? "复制" : "Copy"}
                      copiedLabel={zh ? "已复制" : "Copied"}
                      className="shrink-0"
                    />
                  </div>
                ) : null}
              </div>
              <div className="border-t border-border/50 pt-3">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-primary underline-offset-4 hover:underline"
                >
                  <span className="truncate">{item.url.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
