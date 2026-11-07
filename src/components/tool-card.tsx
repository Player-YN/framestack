import Link from "next/link";
import SpotlightCard from "@/components/SpotlightCard";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { ToolThumb } from "@/components/tool-thumb";
import { hasEvidence, hostOf, summaryFor } from "@/lib/catalog";
import type { Locale, Tool } from "@/lib/types";

export function ToolCard({ tool, locale = "en" }: { tool: Tool; locale?: Locale }) {
  const zh = locale === "zh";
  const href = `${zh ? "/zh" : ""}/tools/${tool.slug}`;
  const exportsShown = tool.exports.filter((v) => v !== "mp4").slice(0, 4);
  return (
    <SpotlightCard
      className="!rounded-xl !p-0 flex h-full flex-col border border-border transition-colors hover:border-primary/60"
      style={{ ["--spotlight-card-surface" as string]: "hsl(240 13% 9%)" }}
      spotlightColor="#A78BFA"
      intensity={0.12}
      proximity={0}
      flare={false}
    >
      <Link href={href} className="group flex h-full flex-col focus-visible:outline-none" aria-label={tool.name}>
        <ToolThumb tool={tool} />
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-col gap-1">
            <h3 className="font-heading text-lg font-semibold leading-tight group-hover:text-primary">{tool.name}</h3>
            <p className="font-mono text-[11px] text-muted-foreground">{hostOf(tool.url)}</p>
          </div>
          <p className="line-clamp-2 break-words text-sm leading-snug text-foreground/80 [overflow-wrap:anywhere]">{summaryFor(tool, locale)}</p>
          <div className="mt-auto flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1">
              {tool.controlSurface.length ? (
                tool.controlSurface.slice(0, 4).map((v) => (
                  <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={hasEvidence(tool, "controlSurface", v)} />
                ))
              ) : (
                <NotVerified locale={locale} />
              )}
              {tool.autonomy ? <AttrBadge value={tool.autonomy} locale={locale} kind="autonomy" evidence={hasEvidence(tool, "autonomy")} /> : null}
            </div>
            {exportsShown.length ? (
              <div className="flex flex-wrap gap-1">
                {exportsShown.map((v) => (
                  <AttrBadge key={v} value={v} locale={locale} kind="export" evidence={hasEvidence(tool, "exports", v)} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2.5 font-mono text-[11px]">
          {tool.freeTier === true ? (
            <span className="text-info-price">
              <span className="text-info-verified">✓</span> {zh ? "有免费档" : "Free tier"}
            </span>
          ) : (
            <span className="text-muted-foreground">{zh ? "免费档未核验" : "Free tier not verified"}</span>
          )}
          {tool.openSource ? <span className="text-info-verified">{tool.license ?? "OSS"}</span> : null}
        </div>
      </Link>
    </SpotlightCard>
  );
}
