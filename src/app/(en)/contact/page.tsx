import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Contact",
  description: "How to reach FrameStack and its operator ExGrowth LLC about listings, corrections, or the directory.",
  path: "/contact",
  alt: { en: "/contact", zh: "/zh/contact" },
});

export default function ContactPage() {
  const { operator } = siteConfig;
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Contact" }]} />
      <h1 className="font-heading text-5xl">Contact</h1>
      <p>
        Questions about a listing, a correction, or the directory? Email us at{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>
        .
      </p>
      <p className="text-sm text-muted-foreground">
        To suggest a new tool or fix an attribute, you can also use the{" "}
        <Link className="underline" href="/submit">
          submit
        </Link>{" "}
        form.
      </p>
      <div className="mt-4 rounded-xl border border-border/70 bg-surface-1 p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Operated by {operator.legalName}</p>
        <p className="mt-1">{operator.jurisdiction}</p>
        <p className="mt-1">Principal Office: {operator.address.formatted}</p>
        <p className="mt-1">
          Website:{" "}
          <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
            {operator.url}
          </a>
        </p>
      </div>
    </article>
  );
}
