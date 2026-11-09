"use client";

import { SubmitForm } from "@/components/submit-form";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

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
  locale: "en" | "zh";
}) {
  const zh = locale === "zh";
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="font-heading">{zh ? "提交收录" : "Submit a listing"}</SheetTitle>
          <SheetDescription>
            {zh ? "工具收录免费，所有属性按官网证据审核。" : "Vendor listings are free. Attributes are reviewed against official sources."}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          {open ? <SubmitForm categories={categories} locale={locale} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
