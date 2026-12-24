"use client";

import { useOptionalI18n } from "@/components/i18n-context";
import { SubmitForm } from "@/components/submit-form";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Locale } from "@/lib/types";

/** Loaded the first time someone opens the listing form, not with the layout. */
export function ApplySheet({
  open,
  onOpenChange,
  categories,
  locale,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Array<{ slug: string; name: string }>;
  locale: Locale;
}) {
  const i18n = useOptionalI18n();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="font-heading">{i18n?.dict.submit.formTitle ?? "Submit a listing"}</SheetTitle>
          <SheetDescription>
            {i18n?.dict.submit.formDesc ?? "Vendor listings are free. Attributes are reviewed against official sources."}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          {open ? <SubmitForm categories={categories} locale={locale} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
