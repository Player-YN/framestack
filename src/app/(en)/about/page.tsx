import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { hubs, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "About and sources",
  description: "How FrameStack (operated by ExGrowth LLC) verifies AI agent video editing tools: every control surface, export format, autonomy level and free tier is matched to a snippet on the vendor's own page.",
  path: "/about",
  alt: { en: "/about", zh: "/zh/about" },
});

export default function AboutPage() {
  const { operator } = siteConfig;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <JsonLd data={breadcrumbSchema([{ name: "Directory", path: "/" }, { name: "About", path: "/about" }])} />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "About" }]} />
      <h1 className="font-heading text-5xl">About FrameStack</h1>
      <p>
        FrameStack is a vertical directory of AI agent video editing tools: tools where an AI edits video — by chat, through an API, MCP server, SDK or CLI, or automatically (rough cut, captions, B-roll, reframe). It lists {tools.length} tools across {hubs.length} hubs, backed by {evidence} evidence snippets.
      </p>
      <h2 className="font-heading text-3xl">How attributes are verified</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-muted-foreground">
        <li>On 4 November 2026 we fetched each tool&apos;s homepage, pricing page, and docs or official README.</li>
        <li>Control surface, export formats, autonomy, free tier and API pricing are kept only when a matching sentence appears on those official pages. The sentence is stored and shown as the ✓ evidence on the tool page.</li>
        <li>False positives (for example a &quot;Chat with us&quot; support link, or a third-party &quot;API key&quot;) were removed by hand.</li>
        <li>Edit ops, inputs, hosting and pricing model come from the same official-page scan but were not checked value by value; they are labelled as such.</li>
        <li>&quot;Agent features since&quot; comes from an official launch post, changelog or release note — or, for projects built for agents from day one, the GitHub repository creation date.</li>
      </ul>
      <h2 className="font-heading text-3xl">Media</h2>
      <p>Demo videos are official YouTube uploads embedded with a click-to-load player. Images are the vendor&apos;s own preview images, linked from their servers with a source credit. FrameStack does not rehost vendor media.</p>
      <h2 className="font-heading text-3xl">What is left blank</h2>
      <p>&quot;Not verified&quot; means we could not find the value on an official page — it is not a no. Many pricing pages render prices with JavaScript, so API pricing is often blank. Nothing is sponsored or affiliate.</p>
      <h2 className="font-heading text-3xl">Operator</h2>
      <p>
        FrameStack is operated by{" "}
        <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          {operator.legalName}
        </a>{" "}
        ({operator.jurisdiction}). Principal office: {operator.address.formatted}.
      </p>
      <h2 className="font-heading text-3xl">The boilerplate</h2>
      <p>
        The app started from the MIT-licensed{" "}
        <a className="text-primary" href="https://github.com/rohanpatriot/nextjs-directory-boilerplate">nextjs-directory-boilerplate</a> (copyright 2024 huntsyea): Next.js, TypeScript, Tailwind, and shadcn/ui.
      </p>
    </article>
  );
}
