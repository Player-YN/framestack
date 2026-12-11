import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { ComparePicker } from "@/components/compare-picker";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import {
  compareIndexEntries,
  compareIndexSections,
  comparePairs,
  compareSlug,
  getTool,
  isIndexedPair,
  score,
  toCompact,
  tools,
} from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { compareIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Compare AI agent video editing tools",
  description: "Side-by-side comparisons of AI video editing tools: MCP servers, chat editors, editing APIs, NLE plugins and silence cutters.",
  path: "/compare",
  alt: { en: "/compare", zh: "/zh/compare" },
});

export default function CompareIndex() {
  const { sections, rest } = compareIndexSections();
  const faq = compareIndexPageFaq("en");
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Directory", path: "/" },
            { name: "Compare", path: "/compare" },
          ]),
          itemListSchema(
            "Compare AI agent video editing tools · FrameStack",
            "/compare",
            compareIndexEntries(),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Compare" }]} />
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold">Comparisons</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Side-by-side checks of AI video editing tools. Attributes still come from the vendor page, including the blanks.
        </p>
      </header>
      <JobEntry
        locale="en"
        title="Compare inside a job"
        desc="Open a hub for its comparison table, or pick a pair below. Pairs are grouped by the first tool’s hub."
      />
      <ComparePicker
        tools={tools.map((t) => toCompact(t, "en"))}
        locale="en"
        pairSlugs={comparePairs.map((p) => compareSlug(p.a, p.b))}
      />
      {sections.map(({ hub, pairs }) => (
        <section key={hub.slug} className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">
              <Link href={`/category/${hub.slug}`} className="hover:text-primary">{hub.title}</Link>
            </h2>
            <span className="font-mono text-xs text-muted-foreground">{pairs.length} pairs</span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const receipts = (ta ? score(ta) : 0) + (tb ? score(tb) : 0);
              return (
                <li key={compareSlug(pair.a, pair.b)}>
                  <Link
                    href={`/compare/${compareSlug(pair.a, pair.b)}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-heading font-semibold text-foreground">
                        {ta?.name} vs {tb?.name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {receipts} receipts{isIndexedPair(compareSlug(pair.a, pair.b)) ? "" : " · preview"}
                      </span>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {rest.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">Other pairs</h2>
            <span className="font-mono text-xs text-muted-foreground">{rest.length} pairs</span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              return (
                <li key={compareSlug(pair.a, pair.b)}>
                  <Link
                    href={`/compare/${compareSlug(pair.a, pair.b)}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <span className="font-heading font-semibold text-foreground">
                      {ta?.name} vs {tb?.name}
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <Faq1 id="faq" title="FAQ" items={faq} />
    </div>
  );
}
