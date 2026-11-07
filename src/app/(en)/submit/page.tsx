import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Submit a listing",
  description:
    "Submit an AI agent video editing tool to FrameStack for free. Every attribute is checked against official sources.",
  path: "/submit",
  locale: "en",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPage() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Submit a listing", path: "/submit" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Submit a listing" }]} />
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-5xl">Submit a listing</h1>
        <p className="text-lg text-muted-foreground">
          List an AI agent video editing tool for free. Every attribute is checked against your official pages before it appears as verified.
        </p>
      </header>
      <SubmitForm categories={hubs.map(({ slug, title }) => ({ slug, name: title }))} />
    </div>
  );
}
