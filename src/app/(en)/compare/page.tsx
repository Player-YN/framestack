import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { comparePairs, compareSlug, getTool, hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Compare AI agent video editing tools",
  description: "Side-by-side comparisons of AI video editing tools: MCP servers, chat editors, editing APIs, NLE plugins and silence cutters.",
  path: "/compare",
});

export default function CompareIndex() {
  const grouped = new Set<string>();
  const sections = hubs
    .map((hub) => {
      const pairs = comparePairs.filter((pair) => {
        const slug = compareSlug(pair.a, pair.b);
        if (grouped.has(slug)) return false;
        if (getTool(pair.a)?.categories[0] !== hub.slug) return false;
        grouped.add(slug);
        return true;
      });
      return { hub, pairs };
    })
    .filter((section) => section.pairs.length > 0);
  const rest = comparePairs.filter((pair) => !grouped.has(compareSlug(pair.a, pair.b)));
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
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
      {sections.map(({ hub, pairs }) => (
        <section key={hub.slug} className="flex min-w-0 flex-col gap-3">
          <h2 className="font-heading text-xl font-semibold">
            <Link href={`/category/${hub.slug}`} className="hover:text-primary">{hub.title}</Link>
          </h2>
          <ul className="flex flex-col gap-2">
            {pairs.map((pair) => (
              <li key={compareSlug(pair.a, pair.b)}>
                <Link href={`/compare/${compareSlug(pair.a, pair.b)}`} className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary">
                  {getTool(pair.a)?.name} vs {getTool(pair.b)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {rest.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-semibold">Other pairs</h2>
          <ul className="flex flex-col gap-2">
            {rest.map((pair) => (
              <li key={compareSlug(pair.a, pair.b)}>
                <Link href={`/compare/${compareSlug(pair.a, pair.b)}`} className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary">
                  {getTool(pair.a)?.name} vs {getTool(pair.b)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
