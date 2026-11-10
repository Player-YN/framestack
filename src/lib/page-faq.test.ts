import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { alternativesFor, getPair, getTool, hasEvidence, relatedPairs, toCompact } from "./catalog.ts";
import { fl, vl } from "./labels.ts";
import { alternativesPageFaq, comparePageFaq, faqPageLd, type CardFactTool, type FaqItem } from "./page-faq.ts";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

let faqComponent: ((props: { id?: string; title: string; description?: string; items: FaqItem[] }) => ReactElement) | undefined;

async function renderFaq(items: FaqItem[]) {
  if (!faqComponent) {
    const source = readFileSync(new URL("../components/blocks/faq-1.tsx", import.meta.url), "utf8");
    const js = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
      fileName: "faq-1.tsx",
    }).outputText;
    mkdirSync(join(repoRoot, "node_modules/.cache"), { recursive: true });
    const dir = mkdtempSync(join(repoRoot, "node_modules/.cache/faq-render-"));
    const file = join(dir, "faq-1.mjs");
    writeFileSync(file, js);
    try {
      const mod = await import(pathToFileURL(file).href);
      faqComponent = mod.Faq1;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  const visible = renderToStaticMarkup(createElement(faqComponent!, { id: "faq", title: "FAQ", items }));
  const jsonLd = renderToStaticMarkup(
    createElement("script", {
      type: "application/ld+json",
      dangerouslySetInnerHTML: { __html: JSON.stringify(faqPageLd(items)).replace(/</g, "\\u003c") },
    }),
  );
  return `${visible}\n${jsonLd}`;
}

function visibleText(html: string) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&apos;/g, "'");
}

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function marked(label: string, verified: boolean) {
  return verified ? `✓ ${label}` : label;
}

function expectedCompareList(tool: { [key: string]: unknown }, field: string) {
  const raw = tool[field];
  const values = Array.isArray(raw) ? raw.map(String) : raw ? [String(raw)] : [];
  if (!values.length) return "Not verified";
  const check = field === "controlSurface" || field === "autonomy" || field === "exports";
  return values
    .map((value) => {
      const evidence = !check ? undefined : field === "autonomy" ? hasEvidence(tool as never, field) : hasEvidence(tool as never, field, value);
      return marked(vl(value, "en"), Boolean(evidence));
    })
    .join(", ");
}

function expectedFreeTier(freeTier: boolean | null) {
  return freeTier === true ? "✓ Yes" : "Not verified";
}

function expectedOpenSource(tool: { openSource: boolean; license: string | null }) {
  return tool.openSource ? tool.license ?? "Yes" : "No / not stated";
}

function controlSentence(card: CardFactTool) {
  const values = card.controlSurface.slice(0, 4);
  const control = values.length
    ? values.map((value) => marked(vl(value, "en"), card.ev.includes(`controlSurface:${value}`))).join(", ")
    : "Not verified";
  const autonomy = card.autonomy
    ? ` Autonomy: ${marked(vl(card.autonomy, "en"), card.ev.includes("autonomy"))}.`
    : "";
  return `${card.name}: ${control}.${autonomy}`;
}

function exportSentence(card: CardFactTool) {
  const shown = card.exports.filter((value) => value !== "mp4").slice(0, 4);
  const text = shown.length
    ? shown.map((value) => marked(vl(value, "en"), card.ev.includes(`exports:${value}`))).join(", ")
    : "No export formats are shown on this card";
  return `${card.name}: ${text}.`;
}

function freeSentence(card: CardFactTool) {
  return `${card.name}: ${card.freeTier === true ? "✓ Free tier" : "Free tier not verified"}.`;
}

function ossSentence(card: CardFactTool) {
  return `${card.name}: ${card.openSource ? card.license ?? "OSS" : "No open-source license is shown on this card"}.`;
}

async function assertSameFaqText(items: FaqItem[]) {
  const ld = faqPageLd(items);
  assert.equal(ld["@type"], "FAQPage");
  assert.deepEqual(
    ld.mainEntity.map((entry) => entry.name),
    items.map((item) => item.q),
  );
  assert.deepEqual(
    ld.mainEntity.map((entry) => entry.acceptedAnswer.text),
    items.map((item) => item.a),
  );
  const html = await renderFaq(items);
  const text = visibleText(html);
  const script = html.slice(html.lastIndexOf("<script"));
  for (const item of items) {
    assert.equal(text.includes(item.q), true, item.q);
    assert.equal(text.includes(item.a), true, item.a);
    assert.equal(script.includes(JSON.stringify(item.q).slice(1, -1)), true, item.q);
    assert.equal(script.includes(JSON.stringify(item.a).slice(1, -1)), true, item.a);
  }
  assert.match(html, /<details/);
  assert.match(script, /"@type":"FAQPage"/);
}

test("a bare alternatives card repeats Not verified and hides values the card does not show", async () => {
  const bare: CardFactTool = {
    name: "Bare",
    controlSurface: [],
    autonomy: null,
    exports: ["mp4"],
    freeTier: null,
    openSource: false,
    license: null,
    ev: ["exports:mp4"],
  };
  const shown: CardFactTool = {
    name: "Shown",
    controlSurface: ["mcp", "cli", "api", "app", "sdk"],
    autonomy: "agentic",
    exports: ["mp4", "premiere", "fcpxml"],
    freeTier: true,
    openSource: true,
    license: null,
    ev: ["controlSurface:mcp", "autonomy", "exports:premiere"],
  };
  const faq = alternativesPageFaq({ name: "Sample", alternatives: [bare, shown], relatedLabels: ["Sample", "Sample vs Shown"] });
  assert.equal(
    faq.find((item) => item.q === "What control surface does each listed Sample alternative show?")?.a,
    `${controlSentence(bare)} ${controlSentence(shown)}`,
  );
  const exports = faq.find((item) => item.q === "What export formats does each listed Sample alternative show?")?.a ?? "";
  assert.equal(exports, `${exportSentence(bare)} ${exportSentence(shown)}`);
  assert.equal(exports.includes("MP4"), false);
  assert.equal(exports.includes("SDK"), false);
  assert.equal(faq.find((item) => item.q.startsWith("What free tier"))?.a, `${freeSentence(bare)} ${freeSentence(shown)}`);
  assert.equal(faq.find((item) => item.q.startsWith("What open-source"))?.a, `${ossSentence(bare)} ${ossSentence(shown)}`);
  assert.equal(controlSentence(shown).includes("SDK"), false);
  await assertSameFaqText(faq);
});

test("an alternatives page with no matches does not invent tools", async () => {
  const faq = alternativesPageFaq({ name: "Nobody", alternatives: [], relatedLabels: ["Nobody"] });
  assert.equal(faq[0]?.a, "Ranked by shared hub, then shared control surface. 0 tools.");
  for (const item of faq.slice(1, 5)) assert.equal(item.a, "This page lists no alternatives, so no values are shown.");
  assert.equal(faq.at(-1)?.a, "Nobody.");
  assert.equal(JSON.stringify(faq).includes("Free (OSS)"), false);
  await assertSameFaqText(faq);
});

test("cardboard and weftcut alternatives FAQs match the listed cards and related links", async () => {
  for (const slug of ["cardboard", "weftcut"]) {
    const tool = getTool(slug);
    assert.ok(tool, slug);
    const alternatives = alternativesFor(tool, 12).map((entry) => toCompact(entry, "en"));
    assert.ok(alternatives.length > 0, slug);
    const relatedLabels = [
      tool.name,
      ...relatedPairs(tool).map((pair) => {
        const other = getTool(pair.a === slug ? pair.b : pair.a);
        return `${tool.name} vs ${other?.name}`;
      }),
    ];
    const faq = alternativesPageFaq({ name: tool.name, alternatives, relatedLabels });
    assert.equal(faq[0]?.q, `Which alternatives to ${tool.name} does this page list?`);
    assert.equal(
      faq[0]?.a,
      `Ranked by shared hub, then shared control surface. ${alternatives.length} tools: ${alternatives.map((entry) => entry.name).join(", ")}.`,
    );
    assert.equal(faq.find((item) => item.q.includes("control surface"))?.a, alternatives.map(controlSentence).join(" "));
    assert.equal(faq.find((item) => item.q.includes("export formats"))?.a, alternatives.map(exportSentence).join(" "));
    assert.equal(faq.find((item) => item.q.includes("free tier"))?.a, alternatives.map(freeSentence).join(" "));
    assert.equal(faq.find((item) => item.q.includes("open-source"))?.a, alternatives.map(ossSentence).join(" "));
    assert.equal(faq.at(-1)?.a, `${relatedLabels.join(", ")}.`);
    assert.equal(JSON.stringify(faq).includes("Pricing model"), false);
    assert.equal(JSON.stringify(faq).includes("Edit ops"), false);
    await assertSameFaqText(faq);
  }
});

test("remotion vs hyperframes FAQ repeats every comparison-table cell", async () => {
  const found = getPair("remotion-vs-hyperframes");
  assert.ok(found);
  const { a, b } = found;
  const faq = comparePageFaq(a, b, hasEvidence);
  for (const field of ["controlSurface", "autonomy", "exports", "editOps", "hosting", "pricingModel"] as const) {
    const item = faq.find((entry) => entry.q === `What does the ${fl(field, "en")} row list for ${a.name} and ${b.name}?`);
    assert.ok(item, field);
    assert.equal(item.a, `${a.name}: ${expectedCompareList(a, field)}. ${b.name}: ${expectedCompareList(b, field)}.`);
  }
  const free = faq.find((entry) => entry.q === `What does the ${fl("freeTier", "en")} row list for ${a.name} and ${b.name}?`);
  const oss = faq.find((entry) => entry.q === `What does the ${fl("openSource", "en")} row list for ${a.name} and ${b.name}?`);
  assert.equal(free?.a, `${a.name}: ${expectedFreeTier(a.freeTier)}. ${b.name}: ${expectedFreeTier(b.freeTier)}.`);
  assert.equal(oss?.a, `${a.name}: ${expectedOpenSource(a)}. ${b.name}: ${expectedOpenSource(b)}.`);
  assert.equal(expectedCompareList(a, "exports"), "Not verified");
  assert.equal(expectedFreeTier(a.freeTier), "Not verified");
  assert.equal(expectedFreeTier(b.freeTier), "✓ Yes");
  assert.equal(expectedOpenSource(a), "Yes");
  assert.equal(expectedOpenSource(b), "Yes");
  const exportAnswer = faq.find((entry) => entry.q.includes("Export formats"))?.a ?? "";
  assert.equal(exportAnswer.includes("JSON"), false);
  assert.equal(exportAnswer.includes(`${a.name}: Not verified.`), true);
  await assertSameFaqText(faq);
});

test("alternatives and compare pages emit the shared FAQ visibly and as FAQPage JSON-LD", () => {
  const alternatives = read("app/(en)/alternatives/[tool]/page.tsx");
  const compare = read("app/(en)/compare/[pair]/page.tsx");
  const structured = read("lib/structured-data.tsx");
  const shell = read("components/root-shell.tsx");
  const card = read("components/tool-card.tsx");

  assert.match(alternatives, /alternativesPageFaq\(/);
  assert.match(alternatives, /faqSchema\(faq\)/);
  assert.match(alternatives, /<Faq1[\s\S]*items=\{faq\}/);
  assert.match(alternatives, /breadcrumbSchema\(/);
  assert.match(alternatives, /itemListSchema\(/);

  assert.match(compare, /comparePageFaq\(/);
  assert.match(compare, /compareValueList\(/);
  assert.match(compare, /freeTierCellText\(/);
  assert.match(compare, /openSourceCellText\(/);
  assert.match(compare, /faqSchema\(faq\)/);
  assert.match(compare, /<Faq1[\s\S]*items=\{faq\}/);
  assert.match(compare, /breadcrumbSchema\(/);

  assert.match(structured, /faqPageLd as faqSchema/);
  assert.match(shell, /organizationSchema\(\)/);
  assert.match(shell, /websiteSchema\(\)/);
  assert.match(card, /cardControlValues\(/);
  assert.match(card, /cardExportValues\(/);
  assert.match(card, /cardFreeTierCopy\(/);
  assert.match(card, /cardOpenSourceLabel\(/);
});
