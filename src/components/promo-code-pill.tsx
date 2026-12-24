"use client";

import { track } from "@vercel/analytics";
import { Check, Copy, Tag } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/types";

export function PromoCodePill({
  code,
  slug,
  locale = "en",
}: {
  code: string;
  slug: string;
  locale?: Locale;
}) {
  const zh = locale === "zh";
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      track("affiliate_promo_copy", { slug, code });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={zh ? `点击复制专属折扣码 ${code}` : `Copy partner promo code ${code}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/50 bg-primary/12 px-4 py-2 font-mono text-xs font-medium text-primary transition-colors hover:border-primary hover:bg-primary/20"
    >
      <Tag className="size-3.5 shrink-0" aria-hidden />
      <span>{zh ? "专属折扣码" : "Partner code"}:</span>
      <code className="font-semibold tracking-wider text-foreground">{code}</code>
      {copied ? (
        <span className="inline-flex items-center gap-1 text-info-verified">
          <Check className="size-3.5" aria-hidden />
          {zh ? "已复制" : "Copied"}
        </span>
      ) : (
        <Copy className="size-3.5 opacity-80" aria-hidden />
      )}
    </button>
  );
}
