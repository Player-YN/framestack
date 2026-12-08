import { Crumbs } from "@/components/crumbs";
import { NewsletterForm } from "@/components/newsletter-form";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Newsletter",
  description: "Save an address for the FrameStack list. Mail is not sent yet.",
  path: "/newsletter",
  alt: { en: "/newsletter", zh: "/zh/newsletter" },
});

export default function NewsletterPage() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Newsletter", path: "/newsletter" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Newsletter" }]} />
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-5xl">The rack list</h1>
        <p className="text-lg text-muted-foreground">
          New models, rate changes, and skills worth installing. Mail is coming
          soon: the form stores your address and does not send a message.
        </p>
      </header>
      <NewsletterForm />
    </div>
  );
}
