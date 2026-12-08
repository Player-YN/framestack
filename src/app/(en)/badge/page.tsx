import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Listed on FrameStack badge",
  description: "Embed a Listed on FrameStack badge on your site. Optional backlink appreciated.",
  path: "/badge",
  alt: { en: "/badge", zh: "/zh/badge" },
});

const light = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const dark = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

export default function BadgePage() {
  const html = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${light}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const md = `[![Listed on FrameStack](${light})](https://framestack.tools/?ref=badge)`;
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 space-y-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Badge", path: "/badge" },
        ])}
      />
      <h1 className="text-3xl font-semibold tracking-tight">Listed on FrameStack</h1>
      <p className="text-muted-foreground">
        Featured on FrameStack? Grab a badge. A backlink is appreciated but not required.
      </p>
      <div className="flex gap-6 items-center rounded-xl border p-6 bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/badges/listed-on-framestack-light.svg" alt="Listed on FrameStack light" width={180} height={48} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack dark" width={180} height={48} className="rounded bg-slate-900 p-2" />
      </div>
      <section className="space-y-2">
        <h2 className="text-lg font-medium">HTML</h2>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">{html}</pre>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-medium">Markdown</h2>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">{md}</pre>
      </section>
    </div>
  );
}
