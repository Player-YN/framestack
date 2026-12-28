import { notFound } from "next/navigation";
import { SharedStackView, type SerializedSharedStack } from "@/components/views/shared-stack-view";
import { isLocalizedLocale } from "@/i18n/config";
import { hostOf, score, summaryFor, thumbUrl } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { resolveStackById, type HydratedStack } from "@/lib/stack-codec";
import type { Locale } from "@/lib/types";

export const revalidate = false;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

function buildServerSnippets(stack: HydratedStack, zh: boolean) {
  const mcpServers: Record<string, unknown> = {};
  const cliLines = [`# ${stack.title}`];
  const mdLines = [`## ${stack.title}`, ""];

  stack.tools.forEach((tool, idx) => {
    const step = stack.steps[idx];
    const stageLabel = step?.stage || `0${idx + 1} Step`;
    const role = step?.role || summaryFor(tool, zh ? "zh" : "en").slice(0, 120);
    const res = tool.officialResources;
    const pkgCmd = res?.links?.find((l) => l.command)?.command;

    if (res?.globalEndpoint) {
      mcpServers[tool.slug] = {
        url: res.globalEndpoint,
        ...(res.chinaEndpoint ? { chinaUrl: res.chinaEndpoint } : {}),
      };
    } else if (pkgCmd) {
      const parts = pkgCmd.trim().split(/\s+/);
      mcpServers[tool.slug] = { command: parts[0], args: parts.slice(1) };
    } else if (tool.controlSurface.includes("mcp")) {
      mcpServers[tool.slug] = { command: "npx", args: ["-y", tool.slug], docs: tool.url };
    }

    if (pkgCmd) {
      cliLines.push(`# ${stageLabel}: ${tool.name}`);
      cliLines.push(pkgCmd);
    } else if (tool.slug === "auto-editor") {
      cliLines.push(`# ${stageLabel}: auto-editor`);
      cliLines.push("pip install auto-editor && auto-editor input.mp4 --export resolve");
    } else {
      cliLines.push(`# ${stageLabel}: ${tool.name} -> ${tool.url}`);
    }

    mdLines.push(
      `- **${stageLabel}**: [${tool.name}](${tool.url}) — ${role}${
        step?.handoff ? ` → *${step.handoff}*` : ""
      }`,
    );
  });

  if (Object.keys(mcpServers).length === 0) {
    mcpServers["framestack-catalog"] = {
      command: "npx",
      args: ["-y", "framestack-mcp"],
      stackTools: stack.slugs,
    };
  }

  mdLines.push("");
  mdLines.push(
    zh
      ? `> 基于 FrameStack 生成（共 ${stack.tools.reduce((s, t) => s + score(t), 0)} 条官网核验证据）。`
      : `> Built with FrameStack (${stack.tools.reduce((s, t) => s + score(t), 0)} verified receipts).`,
  );

  return {
    mcpJson: JSON.stringify({ mcpServers }, null, 2),
    cli: cliLines.join("\n"),
    markdown: mdLines.join("\n"),
  };
}

function serializeStack(stack: HydratedStack, locale: Locale): SerializedSharedStack {
  const zh = locale === "zh" || locale === "zh-Hant";
  return {
    id: stack.id,
    title: stack.title,
    notes: stack.notes,
    useCase: stack.useCase,
    storage: stack.storage,
    estimatedMonthlyUsd: stack.estimatedMonthlyUsd,
    createdAt: stack.createdAt,
    nodes: stack.tools.map((tool, idx) => {
      const step = stack.steps[idx];
      return {
        step: `0${idx + 1}`,
        stage: step?.stage || `0${idx + 1} Step`,
        role: step?.role || summaryFor(tool, locale).slice(0, 140),
        handoff: step?.handoff,
        slug: tool.slug,
        name: tool.name,
        host: hostOf(tool.url),
        url: tool.url,
        thumb: thumbUrl(tool) ?? null,
        categories: tool.categories,
        controlSurface: tool.controlSurface,
        exports: tool.exports,
        openSource: tool.openSource,
        freeTier: tool.freeTier,
        verifiedCount: score(tool),
      };
    }),
    snippets: buildServerSnippets(stack, zh),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const stack = await resolveStackById(id);
  if (!stack) {
    return pageMetadata({
      title: "Stack not found",
      description: "This shared workflow stack link is invalid or has been removed.",
      path: `/${locale}/stack/${encodeURIComponent(id)}`,
      noIndex: true,
      locale,
    });
  }
  const zh = locale === "zh" || locale === "zh-Hant";
  return pageMetadata({
    title: zh ? `${stack.title} — 共享 AI 视频工作流` : `${stack.title} — Shared AI Video Stack`,
    description:
      stack.notes ||
      `Verified workflow stack combining ${stack.tools.map((t) => t.name).join(" → ")} with copyable MCP & CLI recipes.`,
    path: `/${locale}/stack/${encodeURIComponent(stack.id)}`,
    noIndex: stack.storage === "stateless",
    locale,
  });
}

export default async function LocalizedSharedStackPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  const stack = await resolveStackById(id);
  if (!stack) notFound();
  return <SharedStackView stack={serializeStack(stack, locale)} locale={locale} />;
}
