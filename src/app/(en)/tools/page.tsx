import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { clampWords, enSummary, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "AI agent video editing tools",
  description:
    "Browse every AI agent video editing tool on FrameStack — MCP servers, chat editors, editing APIs, NLE plugins, and silence cutters. Attributes checked against official pages.",
  path: "/tools",
  alt: { en: "/tools", zh: "/zh/tools" },
});

export default function ToolsIndex() {
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Directory", path: "/" },
            { name: "Tools", path: "/tools" },
          ]),
          itemListSchema(
            "AI agent video editing tools",
            "/tools",
            sorted.map((t) => ({ name: t.name, path: `/tools/${t.slug}` })),
          ),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Tools" }]} />
      <h1 className="font-heading text-4xl font-semibold">Tools</h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {sorted.length} AI agent video editing tools. Every attribute comes from an evidence snippet on the vendor&apos;s own page.
      </p>
      <JobEntry
        locale="en"
        title="Start from the job"
        desc="Hubs group tools by the work you are doing. The index below is every listing, A to Z."
      />
      <h2 className="font-heading text-xl font-semibold">Every listing</h2>
      <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/tools/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
            >
              <span className="font-heading text-lg font-semibold leading-tight">{t.name}</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{clampWords(enSummary(t), 140)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
