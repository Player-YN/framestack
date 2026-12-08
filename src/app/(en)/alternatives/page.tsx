import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { clampWords, enSummary, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { alternativesIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Alternatives to AI agent video tools",
  description:
    "Find alternatives to every AI agent video editing tool on FrameStack — ranked by shared hub and control surface (MCP, API, CLI, plugin).",
  path: "/alternatives",
  alt: { en: "/alternatives", zh: "/zh/alternatives" },
});

export default function AlternativesIndex() {
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  const faq = alternativesIndexPageFaq("en");
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Directory", path: "/" },
            { name: "Alternatives", path: "/alternatives" },
          ]),
          itemListSchema(
            "Alternatives to AI agent video tools",
            "/alternatives",
            sorted.map((t) => ({ name: `${t.name} alternatives`, path: `/alternatives/${t.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Alternatives" }]} />
      <h1 className="font-heading text-4xl font-semibold">Alternatives</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">
        Looking past your current stack? Open an alternatives page for any AI agent video editing tool we cover.
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/alternatives/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
            >
              <span className="font-heading text-lg font-semibold leading-tight">{t.name} alternatives</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{clampWords(enSummary(t), 140)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Faq1 id="faq" title="FAQ" items={faq} />
    </div>
  );
}
