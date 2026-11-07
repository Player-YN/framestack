import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { comparePairs, compareSlug, getTool } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Compare AI agent video editing tools",
  description: "Side-by-side comparisons of AI video editing tools: MCP servers, chat editors, editing APIs, NLE plugins and silence cutters.",
  path: "/compare",
});

export default function CompareIndex() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Compare" }]} />
      <h1 className="font-heading text-4xl font-semibold">Comparisons</h1>
      <ul className="flex flex-col gap-2">
        {comparePairs.map((p) => (
          <li key={compareSlug(p.a, p.b)}>
            <Link href={`/compare/${compareSlug(p.a, p.b)}`} className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary">
              {getTool(p.a)?.name} vs {getTool(p.b)?.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
