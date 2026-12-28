import { BookOpen, ExternalLink, Globe, Package, Puzzle, ShieldAlert } from "lucide-react";
import { SectionHeader } from "@/components/section-header";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Locale, OfficialResourceLink, Tool } from "@/lib/types";

function cleanHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function regionBadge(item: OfficialResourceLink, isRegional: boolean, zh: boolean) {
  const custom = zh ? item.badgeLabelZh || item.badgeLabel : item.badgeLabel;
  if (custom) {
    return {
      label: custom,
      className: "border-[#1E4DFF]/22 bg-[#EEF2FF] text-[#1E4DFF]",
    };
  }
  if (!isRegional) {
    return {
      label: cleanHost(item.url),
      className: "border-[#1E4DFF]/22 bg-[#EEF2FF] text-[#1E4DFF]",
    };
  }
  if (item.region === "global") {
    return {
      label: zh ? "国际区 · Global (kling.ai)" : "Global (kling.ai)",
      className: "border-[#1E4DFF]/22 bg-[#EEF2FF] text-[#1E4DFF]",
    };
  }
  if (item.region === "china") {
    return {
      label: zh ? "中国区 · China (klingai.com)" : "China (klingai.com)",
      className: "border-[#FF3D1F]/22 bg-[#FFF1EE] text-[#C82C13]",
    };
  }
  return {
    label: zh ? "国际区 & 中国区" : "Global & China",
    className: "border-[#0C6E63]/22 bg-[#EBF7F5] text-[#0C6E63]",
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
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const isRegional = Boolean(resources.chinaEndpoint);
  const linkRel = tool.freeNofollow ? "nofollow ugc noopener noreferrer" : "noopener noreferrer";
  const sectionTitle = isRegional
    ? zh
      ? "官方接入指南、插件与分区端点"
      : "Official setup guides, agent plugins & regional endpoints"
    : zh
      ? "官方接入指南与 Agent 资源"
      : "Official setup guides & agent resources";
  const bannerTitle = isRegional
    ? zh
      ? "国际区 / 中国区独立账号与 OAuth 端点"
      : "Separate Global vs. China accounts & OAuth endpoints"
    : zh
      ? resources.noticeTitleZh || "官方接入与端点说明"
      : resources.noticeTitle || "Official setup & endpoint summary";

  const endpointTabs = [
    ...(resources.globalEndpoint
      ? [
          {
            id: "global-endpoint",
            label: isRegional
              ? zh
                ? "国际区端点"
                : "Global Endpoint"
              : zh
                ? "托管端点"
                : "Hosted Endpoint",
            code: resources.globalEndpoint,
            language: "url" as const,
          },
          {
            id: "claude-json",
            label: "Claude Code JSON",
            code: JSON.stringify(
              { mcpServers: { [tool.slug]: { url: resources.globalEndpoint } } },
              null,
              2,
            ),
            language: "json" as const,
          },
        ]
      : []),
    ...(resources.chinaEndpoint
      ? [
          {
            id: "china-endpoint",
            label: zh ? "中国区端点" : "China Endpoint",
            code: resources.chinaEndpoint,
            language: "url" as const,
          },
        ]
      : []),
  ];

  return (
    <section
      id="official-resources"
      aria-labelledby="official-resources-title"
      className="flex w-full flex-col gap-5"
    >
      <SectionHeader
        id="official-resources-title"
        eyebrow={zh ? "官方资源" : "OFFICIAL RESOURCES"}
        title={sectionTitle}
        desc={
          zh
            ? `所有链接与包名均对照官方仓库与注册表核验（核验日期 ${tool.verified_at}）。`
            : `All links, repositories, and packages verified directly against official vendor sources (verified ${tool.verified_at}).`
        }
      />

      <div className="rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-[#FF3D1F]/22 bg-[#FFF1EE] text-[#C82C13]">
            <ShieldAlert className="size-4" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FF3D1F]">
                {bannerTitle}
              </p>
              <p className="text-[14.5px] leading-relaxed text-[#31343D]">
                {zh ? resources.regionalNoticeZh : resources.regionalNotice}
              </p>
            </div>
            {endpointTabs.length > 0 ? (
              <TerminalCodeBlock
                title={zh ? "MCP 端点配置" : "MCP Endpoint Config"}
                tabs={endpointTabs}
                copyLabel={dict.ui.copy}
                copiedLabel={dict.ui.copied}
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resources.links.map((item) => {
          const badge = regionBadge(item, isRegional, zh);
          const Icon = kindIcon(item.kind);
          return (
            <article
              key={item.url}
              className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)] transition-[border-color,box-shadow] hover:border-[rgba(15,17,21,0.18)] hover:shadow-[0_16px_36px_-20px_rgba(15,17,21,0.16)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] text-[#0F1115]">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${badge.className}`}
                  >
                    <Globe className="size-3" aria-hidden />
                    {badge.label}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-[17px] font-bold leading-snug text-[#0F1115]">
                    <a
                      href={item.url}
                      target="_blank"
                      rel={linkRel}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FF3D1F]"
                    >
                      <span>{zh ? item.labelZh : item.label}</span>
                      <ExternalLink className="size-3.5 shrink-0 text-[#6B717E]" aria-hidden />
                    </a>
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[#4A4F5A]">
                    {zh ? item.detailZh : item.detail}
                  </p>
                </div>
                {item.command ? (
                  <TerminalCodeBlock
                    title={zh ? "安装 / 命令" : "Install / Command"}
                    code={item.command}
                    language="bash"
                    copyLabel={dict.ui.copy}
                    copiedLabel={dict.ui.copied}
                  />
                ) : null}
              </div>
              <div className="border-t border-[rgba(15,17,21,0.07)] pt-3">
                <a
                  href={item.url}
                  target="_blank"
                  rel={linkRel}
                  className="inline-flex max-w-full items-center gap-1.5 font-mono text-[11.5px] font-medium text-[#1E4DFF] underline-offset-4 hover:underline"
                >
                  <span dir="ltr" lang="en" className="truncate [unicode-bidi:isolate]">
                    {item.url.replace(/^https?:\/\//, "")}
                  </span>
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
