import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Contact",
  description: "How to reach FrameStack about listings, corrections, or the directory.",
  path: "/contact",
});

export default function ContactPage() {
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
        <a className="text-primary underline" href="mailto:contact@framestack.tools">
          contact@framestack.tools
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
    </article>
  );
}
