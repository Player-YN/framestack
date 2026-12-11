"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CompareCopyTable({
  markdown,
  aName,
  bName,
}: {
  markdown: string;
  aName: string;
  bName: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        const el = document.createElement("textarea");
        el.value = markdown;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${aName} vs ${bName} Markdown comparison table`}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border/80 bg-surface-2 px-3.5 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary/70 hover:text-primary"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-info-verified" aria-hidden />
          <span>Copied Markdown!</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" aria-hidden />
          <span>Copy Markdown Table</span>
        </>
      )}
    </button>
  );
}
