"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, Terminal } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { DUR_MICRO, EASE_BAY_OUT, SPRING_TACTILE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

export type CodeLanguage = "json" | "bash" | "url" | "text";

export interface TerminalTab {
  id: string;
  label: string;
  code: string;
  language?: CodeLanguage;
  note?: string;
}

function highlightJsonLine(line: string, lineIdx: number): ReactNode {
  const tokens: ReactNode[] = [];
  const regex =
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],:])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }
    const [, str, colon, boolNull, num, punct] = match;
    if (str && colon) {
      tokens.push(
        <span key={`${lineIdx}-${k++}`} className="font-semibold text-[#1E4DFF]">
          {str}
        </span>,
      );
      tokens.push(
        <span key={`${lineIdx}-${k++}`} className="text-[#6B717E]">
          {colon}
        </span>,
      );
    } else if (str) {
      const isUrl = /^"https?:\/\//.test(str);
      tokens.push(
        <span
          key={`${lineIdx}-${k++}`}
          className={isUrl ? "text-[#0C6E63]" : "text-[#0F8B5F]"}
        >
          {str}
        </span>,
      );
    } else if (boolNull) {
      tokens.push(
        <span key={`${lineIdx}-${k++}`} className="font-medium text-[#C82C13]">
          {boolNull}
        </span>,
      );
    } else if (num) {
      tokens.push(
        <span key={`${lineIdx}-${k++}`} className="text-[#8F5E00]">
          {num}
        </span>,
      );
    } else if (punct) {
      tokens.push(
        <span key={`${lineIdx}-${k++}`} className="text-[#6B717E]">
          {punct}
        </span>,
      );
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }
  return tokens;
}

function highlightBashLine(line: string, lineIdx: number): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#")) {
    return <span className="text-[#6B717E]">{line}</span>;
  }
  const parts = line.split(/(\s+)/);
  let sawCmd = false;
  return parts.map((part, idx) => {
    if (/^\s+$/.test(part) || !part) return part;
    if (!sawCmd) {
      sawCmd = true;
      return (
        <span key={`${lineIdx}-${idx}`} className="font-semibold text-[#0F8B5F]">
          {part}
        </span>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <span key={`${lineIdx}-${idx}`} className="text-[#1E4DFF]">
          {part}
        </span>
      );
    }
    if (part.startsWith("--") || part.startsWith("-")) {
      return (
        <span key={`${lineIdx}-${idx}`} className="font-medium text-[#C82C13]">
          {part}
        </span>
      );
    }
    if (/^["'].*["']$/.test(part)) {
      return (
        <span key={`${lineIdx}-${idx}`} className="text-[#0F8B5F]">
          {part}
        </span>
      );
    }
    if (part === "|" || part === "&&" || part === "\\" || part === ">") {
      return (
        <span key={`${lineIdx}-${idx}`} className="text-[#6B717E]">
          {part}
        </span>
      );
    }
    return (
      <span key={`${lineIdx}-${idx}`} className="text-[#0F1115]">
        {part}
      </span>
    );
  });
}

function renderHighlighted(code: string, language: CodeLanguage): ReactNode {
  const lines = code.split("\n");
  if (language === "url") {
    return <span className="text-[#1E4DFF]">{code}</span>;
  }
  if (language === "text") {
    return <span className="text-[#0F1115]">{code}</span>;
  }
  return lines.map((line, i) => (
    <span key={i} className="block">
      {language === "json" ? highlightJsonLine(line, i) : highlightBashLine(line, i)}
    </span>
  ));
}

/**
 * Bright archival multi-tab syntax-highlighted console (`#F7F5F0`).
 * Crisp editorial daylight contrast: cobalt keys, emerald strings, vermilion flags, muted comments.
 * Zero heavy black slabs, zero `dangerouslySetInnerHTML`.
 */
export function TerminalCodeBlock({
  tabs,
  code,
  language = "bash",
  title = "Snippet",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  className,
}: {
  tabs?: TerminalTab[];
  code?: string;
  language?: CodeLanguage;
  title?: string;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const resolvedTabs: TerminalTab[] =
    tabs && tabs.length
      ? tabs
      : [{ id: "default", label: title, code: code ?? "", language }];

  const [activeId, setActiveId] = useState(resolvedTabs[0].id);
  const [copied, setCopied] = useState(false);
  const reduced = useReducedMotion();
  const instanceId = useId();

  const activeTab = resolvedTabs.find((t) => t.id === activeId) ?? resolvedTabs[0];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context.
    }
  }

  return (
    <div
      dir="ltr"
      className={cn(
        "min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#0F1115]/10 bg-[#F7F5F0] shadow-[0_1px_2px_rgba(15,17,21,0.03),0_12px_28px_-20px_rgba(15,17,21,0.16)] [unicode-bidi:isolate]",
        className,
      )}
    >
      {/* Warm archival console header */}
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] bg-[#EFECE5] px-3.5 py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div aria-hidden className="flex shrink-0 items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#0F1115]/15" />
            <span className="size-2 rounded-full bg-[#0F1115]/15" />
            <span className="size-2 rounded-full bg-[#FF3D1F]/75" />
          </div>
          {resolvedTabs.length > 1 ? (
            <div role="tablist" aria-label={title} className="fs-no-scrollbar flex items-center gap-1 overflow-x-auto">
              {resolvedTabs.map((tab) => {
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveId(tab.id);
                      setCopied(false);
                    }}
                    className={cn(
                      "relative inline-flex h-7 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full px-3 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      selected ? "text-[#0F1115]" : "text-[#6B717E] hover:text-[#0F1115]",
                    )}
                  >
                    {selected ? (
                      <motion.span
                        layoutId={`fs-term-tab-${instanceId}`}
                        transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                        aria-hidden
                        className="absolute inset-0 rounded-full border border-[#0F1115]/12 bg-white shadow-[0_1px_3px_rgba(15,17,21,0.08)]"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[11px] font-semibold text-[#4A4F5A]">
              <Terminal className="size-3.5 shrink-0 text-[#FF3D1F]" aria-hidden />
              <span className="truncate">{title}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className={cn(
            "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            copied
              ? "border-[#0F8B5F]/35 bg-[#0F8B5F] text-white"
              : "border-[#0F1115]/14 bg-white text-[#0F1115] hover:border-[#0F1115] hover:bg-[#0F1115] hover:text-white",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={reduced ? { opacity: 1 } : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
                className="inline-flex items-center gap-1"
              >
                <Check className="size-3" aria-hidden />
                <span>{copiedLabel}</span>
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={reduced ? { opacity: 1 } : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
                className="inline-flex items-center gap-1"
              >
                <Copy className="size-3" aria-hidden />
                <span>{copyLabel}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Horizontal-scroll light archival code body */}
      <div className="fs-scrollbar max-w-full overflow-x-auto px-4 py-3.5">
        <pre className="m-0 whitespace-pre font-mono text-[12.5px] leading-[1.62] text-[#0F1115] tabular-nums">
          <code>{renderHighlighted(activeTab.code, activeTab.language ?? language)}</code>
        </pre>
      </div>

      {activeTab.note ? (
        <div className="border-t border-[#0F1115]/[0.06] bg-[#F2EFE8] px-4 py-2 font-mono text-[11px] text-[#4A4F5A]">
          {activeTab.note}
        </div>
      ) : null}
    </div>
  );
}
