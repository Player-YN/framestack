"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 py-1.5 font-mono text-xs font-medium text-foreground/90 transition-colors hover:border-primary/70 hover:text-foreground",
        className,
      )}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? (
        <Check className="size-3.5 text-info-verified" aria-hidden />
      ) : (
        <Copy className="size-3.5 text-muted-foreground" aria-hidden />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
