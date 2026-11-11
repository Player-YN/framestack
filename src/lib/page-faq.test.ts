import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { siteConfig } from "../config/site.ts";
import { alternativesFor, compareIndexEntries, compareIndexSections, comparePairs, compareSlug, facets, getHub, getPair, getTool, hasEvidence, hubs, relatedPairs, toCompact, tools, toolsInHub } from "./catalog.ts";
import { countFacet } from "./filter-core.ts";
import { fl, ui, vl } from "./labels.ts";
import { agentAccessInquiry } from "./agent-inquiry.ts";
import { plans, sponsorPlans } from "./plans.ts";
import { alternativesIndexPageFaq, alternativesPageFaq, compareIndexPageFaq, comparePageFaq, faqPageLd, formatToolCardFacts, homePageFaq, pricingPageFaq, sponsorPageFaq, submitPageFaq, toolAttributeGroups, toolPageFaq, toolsIndexPageFaq, type CardFactTool, type FaqItem, type ToolPageCard } from "./page-faq.ts";
import { sponsorInquiryCta, sponsorInquiryTerms } from "./sponsor-inquiry.ts";
import type { Locale, Tool } from "./types.ts";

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

function pageFacts(tool: Tool, locale: Locale) {
  const hubLabels = tool.categories.flatMap((slug) => {
    const hub = getHub(slug);
    return hub ? [locale === "zh" ? hub.titleZh : hub.title] : [];
  });
  const compareLabels = relatedPairs(tool).map((pair) => {
    const other = getTool(pair.a === tool.slug ? pair.b : pair.a);
    return `${tool.name} vs ${other?.name}`;
  });
  const cards = alternativesFor(tool).slice(0, 3).map((entry) => toCompact(entry, locale));
  return { hubLabels, compareLabels, cards, faq: toolPageFaq({ tool, locale, evidence: hasEvidence, hubLabels, compareLabels, cards }) };
}

function answer(faq: FaqItem[], q: string) {
  const item = faq.find((entry) => entry.q === q);
  assert.ok(item, q);
  return item.a;
}

function expectedCell(tool: Tool, field: string, locale: Locale) {
  const row = toolAttributeGroups(tool).flatMap((group) => group.rows).find((entry) => entry.field === field);
  assert.ok(row, field);
  if (!row.values.length) return ui.notVerified[locale];
  const sep = locale === "zh" ? "、" : ", ";
  return row.values
    .map((value) => {
      const label = vl(value, locale);
      const tick = row.verified && Boolean(field === "autonomy" || field === "apiPricing" ? hasEvidence(tool, field) : hasEvidence(tool, field, value));
      return tick ? `✓ ${label}` : label;
    })
    .join(sep);
}

function expectedCard(card: ToolPageCard, locale: Locale) {
  const zh = locale === "zh";
  const sep = zh ? "、" : ", ";
  const mark = (label: string, verified: boolean) => (verified ? `✓ ${label}` : label);
  const control = card.controlSurface.slice(0, 4);
  const controlText = control.length ? control.map((value) => mark(vl(value, locale), card.ev.includes(`controlSurface:${value}`))).join(sep) : ui.notVerified[locale];
  const parts = [zh ? `控制方式：${controlText}` : `Control surface: ${controlText}`];
  if (card.autonomy) {
    const label = mark(vl(card.autonomy, locale), card.ev.includes("autonomy"));
    parts.push(zh ? `自主程度：${label}` : `Autonomy: ${label}`);
  }
  const exportsShown = card.exports.filter((value) => value !== "mp4").slice(0, 4);
  if (exportsShown.length) {
    const text = exportsShown.map((value) => mark(vl(value, locale), card.ev.includes(`exports:${value}`))).join(sep);
    parts.push(zh ? `导出：${text}` : `Export formats: ${text}`);
  }
  parts.push(card.freeTier === true ? (zh ? "✓ 有免费档" : "✓ Free tier") : zh ? "免费档未核验" : "Free tier not verified");
  if (card.openSource) parts.push(zh ? `开源：${card.license ?? "OSS"}` : `Open source: ${card.license ?? "OSS"}`);
  const facts = zh ? `${parts.join("。")}。` : `${parts.join(". ")}.`;
  const head = zh ? `${card.name}（${card.host}）：${card.summaryText}` : `${card.name} (${card.host}): ${card.summaryText}`;
  return `${head.trimEnd()} ${facts}`;
}

function expectedEvidence(tool: Tool, locale: Locale) {
  const shown = toolAttributeGroups(tool)
    .map((group) => {
      let count = 0;
      for (const row of group.rows) {
        if (!row.verified) continue;
        for (const value of row.values) {
          const snippet = row.field === "autonomy" || row.field === "apiPricing" ? hasEvidence(tool, row.field) : hasEvidence(tool, row.field, value);
          if (snippet) count += 1;
        }
      }
      return { group, count };
    })
    .filter((entry) => entry.count > 0);
  if (!shown.length) return locale === "zh" ? "本页未显示官网证据。" : "This page shows no evidence snippets.";
  return shown
    .map(({ group, count }) => (locale === "zh" ? `${group.titleZh}：查看 ${count} 条官网证据。` : `${group.title}: Show ${count} evidence snippet${count > 1 ? "s" : ""}.`))
    .join(" ");
}

test("remotion and opus-clip tool FAQs repeat the cells those pages show", async () => {
  const remotion = getTool("remotion");
  const opus = getTool("opus-clip");
  assert.ok(remotion);
  assert.ok(opus);
  for (const locale of ["en", "zh"] as const) {
    const zh = locale === "zh";
    for (const tool of [remotion, opus]) {
      const { hubLabels, compareLabels, cards, faq } = pageFacts(tool, locale);
      const row = (field: string) => (zh ? `${tool.name} 的${fl(field, locale)}显示什么？` : `What does the ${fl(field, locale)} row list for ${tool.name}?`);
      assert.equal(answer(faq, zh ? `${tool.name} 属于哪个分类？` : `Which hub does this page list ${tool.name} under?`), zh ? `属于${hubLabels.map((label) => `「${label}」`).join("、")}。` : hubLabels.join(", "));
      assert.equal(answer(faq, row("freeTier")), tool.freeTier === true ? (hasEvidence(tool, "freeTier") ? `✓ ${zh ? "有" : "Yes"}` : zh ? "有" : "Yes") : ui.notVerified[locale]);
      assert.equal(answer(faq, row("openSource")), tool.openSource ? tool.license ?? (zh ? "是" : "Yes") : zh ? "否 / 未声明" : "No / not stated");
      assert.equal(answer(faq, row("agent_features_since")), tool.agent_features_since ?? ui.notVerified[locale]);
      assert.equal(answer(faq, row("verified_at")), tool.verified_at);
      for (const field of ["controlSurface", "autonomy", "exports", "editOps", "inputs", "apiPricing", "pricingModel", "hosting"]) {
        assert.equal(answer(faq, row(field)), expectedCell(tool, field, locale));
      }
      assert.equal(answer(faq, zh ? `「属性与证据」为 ${tool.name} 显示多少条官网证据？` : `What evidence counts does the Attributes & evidence section show for ${tool.name}?`), expectedEvidence(tool, locale));
      assert.equal(answer(faq, zh ? `本页为 ${tool.name} 列出哪些对比？` : `Which compare links does this page show for ${tool.name}?`), zh ? compareLabels.join("、") : compareLabels.join(", "));
      assert.equal(
        answer(faq, zh ? `「${tool.name} 的替代品」列出哪些？` : `Which alternative cards does this page show for ${tool.name}?`),
        `${cards.map((card) => expectedCard(card, locale)).join(" ")} ${zh ? "全部。" : "All alternatives."}`,
      );
      for (const card of cards) assert.equal(formatToolCardFacts(card, locale), expectedCard(card, locale));
      assert.equal(JSON.stringify(faq).includes(zh ? "Not verified" : "未核验"), false);
      await assertSameFaqText(faq);
    }
  }

  const remotionEn = pageFacts(remotion, "en");
  assert.equal(answer(remotionEn.faq, "Which hub does this page list Remotion under?"), "Programmatic video frameworks");
  assert.equal(answer(remotionEn.faq, "What does the Export formats row list for Remotion?"), "Not verified");
  assert.equal(answer(remotionEn.faq, "What does the Free tier row list for Remotion?"), "Not verified");
  assert.equal(answer(remotionEn.faq, "What does the Open source row list for Remotion?"), "Yes");
  assert.equal(answer(remotionEn.faq, "What does the Edit ops row list for Remotion?"), "Compose, Captions, Render");
  assert.equal(answer(remotionEn.faq, "What does the Edit ops row list for Remotion?").includes("✓"), false);
  assert.equal(answer(remotionEn.faq, "What does the Inputs row list for Remotion?"), "code-react");
  assert.ok(remotionEn.compareLabels.length >= 2);
  assert.equal(remotionEn.compareLabels.every((label) => label.startsWith("Remotion vs ")), true);
  const hidden = alternativesFor(remotion)[3];
  assert.ok(hidden);
  assert.equal(remotionEn.cards.some((card) => card.name === hidden.name), false);
  assert.equal(answer(remotionEn.faq, "Which alternative cards does this page show for Remotion?").includes(`${hidden.name} (`), false);

  const remotionZh = pageFacts(remotion, "zh");
  assert.equal(answer(remotionZh.faq, "Remotion 属于哪个分类？"), "属于「程序化视频框架」。");
  assert.equal(answer(remotionZh.faq, "Remotion 的导出显示什么？"), "未核验");
  assert.equal(answer(remotionZh.faq, "Remotion 的开源显示什么？"), "是");
  assert.equal(answer(remotionZh.faq, "Remotion 的控制方式显示什么？").includes("命令行"), true);
  assert.equal(remotionZh.faq.some((item) => item.q.includes("说明")), false);

  const opusEn = pageFacts(opus, "en");
  assert.equal(answer(opusEn.faq, "Which hub does this page list OpusClip under?"), "Auto captions, clipping & reframe");
  assert.equal(answer(opusEn.faq, "What does the Open source row list for OpusClip?"), "No / not stated");
  assert.equal(answer(opusEn.faq, "What does the Free tier row list for OpusClip?").includes("Yes"), true);
  assert.equal(answer(opusEn.faq, "What does the Control surface row list for OpusClip?").split(", ").length, 5);
  assert.equal(answer(opusEn.faq, "What does the Export formats row list for OpusClip?").includes("MP4"), true);
  const opusZh = pageFacts(opus, "zh");
  assert.equal(answer(opusZh.faq, "OpusClip 属于哪个分类？"), "属于「自动字幕·切片·横转竖」。");
  assert.equal(answer(opusZh.faq, "OpusClip 的免费档显示什么？").includes("有"), true);
  assert.equal(answer(opusZh.faq, "OpusClip 的开源显示什么？"), "否 / 未声明");
});

test("tool FAQs stay on catalog cells for every tool, including empty and noted pages", () => {
  const groups = toolAttributeGroups(getTool("remotion")!);
  assert.deepEqual(groups.map((group) => group.rows.map((row) => [row.field, row.verified])), [
    [["controlSurface", true], ["autonomy", true]],
    [["exports", true]],
    [["editOps", false], ["inputs", false]],
    [["apiPricing", true], ["pricingModel", false], ["hosting", false]],
  ]);
  const noted = tools.find((tool) => tool.note);
  assert.ok(noted);
  for (const tool of tools) {
    for (const locale of ["en", "zh"] as const) {
      const zh = locale === "zh";
      const { hubLabels, compareLabels, cards, faq } = pageFacts(tool, locale);
      const row = (field: string) => (zh ? `${tool.name} 的${fl(field, locale)}显示什么？` : `What does the ${fl(field, locale)} row list for ${tool.name}?`);
      assert.equal(
        answer(faq, zh ? `${tool.name} 属于哪个分类？` : `Which hub does this page list ${tool.name} under?`),
        hubLabels.length ? (zh ? `属于${hubLabels.map((label) => `「${label}」`).join("、")}。` : hubLabels.join(", ")) : zh ? "本页未显示分类。" : "This page shows no hub label.",
        tool.slug,
      );
      assert.equal(answer(faq, row("editOps")).includes("✓"), false, tool.slug);
      assert.equal(answer(faq, row("pricingModel")).includes("✓"), false, tool.slug);
      assert.equal(answer(faq, row("hosting")).includes("✓"), false, tool.slug);
      assert.equal(answer(faq, row("exports")), expectedCell(tool, locale === "zh" ? "exports" : "exports", locale));
      assert.equal(answer(faq, row("freeTier")), tool.freeTier === true ? (hasEvidence(tool, "freeTier") ? `✓ ${zh ? "有" : "Yes"}` : zh ? "有" : "Yes") : ui.notVerified[locale]);
      assert.equal(answer(faq, row("openSource")), tool.openSource ? tool.license ?? (zh ? "是" : "Yes") : zh ? "否 / 未声明" : "No / not stated");
      assert.equal(answer(faq, row("verified_at")), tool.verified_at);
      assert.equal(answer(faq, zh ? `本页为 ${tool.name} 列出哪些对比？` : `Which compare links does this page show for ${tool.name}?`), compareLabels.length ? (zh ? compareLabels.join("、") : compareLabels.join(", ")) : zh ? "本页未列出对比。" : "This page lists no compare links.");
      if (!cards.length) {
        assert.equal(answer(faq, zh ? `「${tool.name} 的替代品」列出哪些？` : `Which alternative cards does this page show for ${tool.name}?`), zh ? "本页未列出替代品。" : "This page lists no alternative cards.");
      }
      if (tool.note) assert.equal(answer(faq, zh ? `本页为 ${tool.name} 显示哪条说明？` : `What note does this page show for ${tool.name}?`), tool.note);
      else assert.equal(faq.some((item) => item.q.includes("note") || item.q.includes("说明")), false);
    }
  }
  assert.equal(tools.length, 102);
  assert.equal(answer(pageFacts(noted, "en").faq, `What note does this page show for ${noted.name}?`), noted.note);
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

  const toolView = read("components/views/tool-view.tsx");
  assert.match(toolView, /toolAttributeGroups\(tool\)/);
  assert.match(toolView, /toolPageFaq\(/);
  assert.match(toolView, /toolFreeTierValue\(locale\)/);
  assert.match(toolView, /toolOpenSourceText\(tool, locale\)/);
  assert.match(toolView, /attributeEvidence\(tool, field, v, hasEvidence\)/);
  assert.match(toolView, /faqSchema\(faq\)/);
  assert.match(toolView, /softwareSchema\(tool, summary\)/);
  assert.match(toolView, /breadcrumbSchema\(/);
  assert.match(toolView, /<Faq1[\s\S]*title=\{zh \? "常见问题" : "FAQ"\}[\s\S]*items=\{faq\}/);
  assert.match(toolView, /compareLabels\[index\]/);
  assert.equal(read("app/(en)/tools/page.tsx").includes("toolPageFaq"), false);
  assert.equal(read("app/(zh)/zh/tools/page.tsx").includes("toolPageFaq"), false);
  assert.match(shell, /organizationSchema\(\)/);
  assert.match(shell, /websiteSchema\(\)/);
});

const INDEX_FACET_FIELD = {
  control: "controlSurface",
  autonomy: "autonomy",
  ops: "editOps",
  export: "exports",
  hosting: "hosting",
  pricing: "pricingModel",
  free: "freeTier",
  oss: "openSource",
} as const;

function indexFacetValueLabel(key: string, value: string, locale: "en" | "zh") {
  if (key === "free") return locale === "zh" ? "有免费档" : "Has free tier";
  if (key === "oss") return locale === "zh" ? "开源" : "Open source";
  return vl(value, locale);
}

/** Visible copy on /tools and /zh/tools. Kept here so the FAQ cannot drift from the index. */
function expectedToolsIndexFaq(locale: "en" | "zh"): FaqItem[] {
  const zh = locale === "zh";
  const listed = tools.length;
  const mcp = tools.filter((tool) => tool.controlSurface.includes("mcp")).length;
  const api = tools.filter((tool) => tool.controlSurface.includes("api")).length;
  const free = tools.filter((tool) => tool.freeTier === true).length;
  const hubLabels = hubs.map((hub) => (zh ? hub.titleZh : hub.title));
  const names = [...tools].sort((a, b) => a.name.localeCompare(b.name)).map((tool) => tool.name);
  const pageSize = 24;
  const groups = facets
    .map((facet) => {
      const title = fl(INDEX_FACET_FIELD[facet.key], locale);
      const head = facet.verified ? `${title} ✓ ${zh ? "核验" : "verified"}` : title;
      const values = facet.values
        .map((value) => `${indexFacetValueLabel(facet.key, value, locale)} ${countFacet(tools, {}, facets, facet, value)}`)
        .join(zh ? "、" : ", ");
      return zh ? `${head}：${values}。` : `${head}: ${values}.`;
    })
    .join(" ");
  const more =
    listed > pageSize
      ? zh
        ? `再显示 ${Math.min(pageSize, listed - pageSize)} 个（共 ${listed}）。`
        : `Show ${Math.min(pageSize, listed - pageSize)} more (${listed} total).`
      : "";
  const filters = zh
    ? `筛选目录。筛选。${groups} ${listed} / ${listed} 个工具。网格。表格。搜索工具或能力（如 captions、MCP）。搜索。${more ? `${more} ` : ""}带 ✓ 的筛选（控制方式、自主程度、导出、免费档）已逐项对照官网核验；其余来自官网扫描，尚未逐项核验。控制方式。自主程度。导出格式。价格/免费档。剪辑能力。✓ 官网核验。`
    : `Filter the directory. Filters. ${groups} ${listed} / ${listed} tools. Grid. Table. Search tools or ops (e.g. captions, MCP). Search. ${more ? `${more} ` : ""}Facets marked ✓ (control surface, autonomy, export formats, free tier) were checked value by value against official pages. The others come from an official-page scan and are not yet checked field by field. Control surface. Autonomy. Exports. Pricing / free. Edit ops. ✓ verified on official page.`;
  return [
    {
      q: zh ? "本页如何介绍收录的工具？" : "What does this page say about the tools it lists?",
      a: zh
        ? `${listed} 个 AI Agent 视频剪辑工具。每个属性都来自厂商官网的证据片段。用筛选缩小范围，或切换到表格逐项对比。`
        : `${listed} AI agent video editing tools. Every attribute comes from an evidence snippet on the vendor's own page. Filter down, or switch to the table to compare field by field.`,
    },
    {
      q: zh ? "本页显示哪些收录数量？" : "What listing counts does this page show?",
      a: zh
        ? `${listed} 收录工具。${mcp} 支持 MCP。${api} 提供 API。${free} 确认免费档。`
        : `${listed} Tools listed. ${mcp} MCP servers. ${api} Editing APIs. ${free} Free tier confirmed.`,
    },
    {
      q: zh ? "本页显示的核验日期是什么？" : "What verification date does this page show?",
      a: zh ? `核验日期 ${siteConfig.verifiedOn}` : `Verified ${siteConfig.verifiedOn}`,
    },
    {
      q: zh ? "「从任务出发」怎么说？" : "What does Start from the job say?",
      a: zh ? "分类按你要做的工作归组。下面是全部工具，可筛选。" : "Hubs group tools by the work you are doing. Every listing is below, filterable.",
    },
    {
      q: zh ? "本页链接到哪些分类？" : "Which hub pages does this page link to?",
      a: zh ? `${hubLabels.join("、")}。` : `${hubLabels.join(", ")}.`,
    },
    { q: zh ? "筛选目录显示哪些筛选？" : "Which filters does this directory show?", a: filters },
    {
      q: zh ? "「A–Z 全部工具」列出哪些？" : "What does the A–Z section list?",
      a: zh ? `A–Z 全部工具：${names.join("、")}。` : `Every listing, A to Z: ${names.join(", ")}.`,
    },
    {
      q: zh ? "页头显示哪些链接？" : "Which header links does this page show?",
      a: zh ? "工具、分类、对比、Agent 方案、赞助、提交收录。" : "Tools, Hubs, Compare, Agent pricing, Sponsor, Submit a listing.",
    },
  ];
}

test("tools index FAQ repeats only the facts already shown on /tools and /zh/tools", async () => {
  for (const locale of ["en", "zh"] as const) {
    const faq = toolsIndexPageFaq(locale);
    assert.deepEqual(faq, expectedToolsIndexFaq(locale));
    await assertSameFaqText(faq);
  }
  const view = read("components/views/tools-index-view.tsx");
  const directory = read("components/directory-browser.tsx");
  const header = read("components/site-header.tsx");
  const legend = read("components/attr-badge.tsx");
  assert.match(view, /toolsIndexPageFaq\(locale\)/);
  assert.match(view, /faqSchema\(faq\)/);
  assert.match(view, /breadcrumbSchema\(/);
  assert.match(view, /itemListSchema\(/);
  assert.match(view, /<Faq1[\s\S]*title=\{zh \? "常见问题" : "FAQ"\}[\s\S]*items=\{faq\}/);
  assert.equal(view.includes("toolPageFaq"), false);
  assert.match(view, /AI agent video editing tools\. Every attribute comes from an evidence snippet on the vendor's own page\. Filter down, or switch to the table to compare field by field\./);
  assert.match(view, /个 AI Agent 视频剪辑工具。每个属性都来自厂商官网的证据片段。用筛选缩小范围，或切换到表格逐项对比。/);
  assert.match(view, /Tools listed/);
  assert.match(view, /MCP servers/);
  assert.match(view, /Editing APIs/);
  assert.match(view, /Free tier confirmed/);
  assert.match(view, /Start from the job/);
  assert.match(view, /Hubs group tools by the work you are doing\. Every listing is below, filterable\./);
  assert.match(view, /从任务出发/);
  assert.match(view, /分类按你要做的工作归组。下面是全部工具，可筛选。/);
  assert.match(view, /Filter the directory/);
  assert.match(view, /筛选目录/);
  assert.match(view, /Every listing, A to Z/);
  assert.match(view, /A–Z 全部工具/);
  assert.match(directory, /pageSize = 24/);
  assert.match(directory, /Search tools or ops \(e\.g\. captions, MCP\)/);
  assert.match(directory, /搜索工具或能力（如 captions、MCP）/);
  assert.match(directory, /Has free tier/);
  assert.match(directory, /有免费档/);
  assert.match(directory, /Facets marked ✓ \(control surface, autonomy, export formats, free tier\)/);
  assert.match(directory, /带 ✓ 的筛选（控制方式、自主程度、导出、免费档）/);
  assert.match(directory, /Show \$\{Math\.min\(pageSize, results\.length - shown\.length\)\} more \(\$\{results\.length\} total\)/);
  assert.match(header, /工具/);
  assert.match(header, /Hubs/);
  assert.match(header, /Submit a listing/);
  assert.match(legend, /Pricing \/ free/);
  assert.match(legend, /✓ verified on official page/);
  assert.match(legend, /✓ 官网核验/);
  for (const file of [
    "components/views/tool-view.tsx",
    "components/views/hub-view.tsx",
    "components/views/home-view.tsx",
    "app/(en)/alternatives/[tool]/page.tsx",
    "app/(en)/compare/[pair]/page.tsx",
    "app/(en)/category/[slug]/page.tsx",
    "app/(zh)/zh/category/[slug]/page.tsx",
    "app/(en)/tools/[slug]/page.tsx",
    "app/(zh)/zh/tools/[slug]/page.tsx",
  ]) {
    assert.equal(read(file).includes("toolsIndexPageFaq"), false, file);
  }
});

function legacyCompareSections() {
  const grouped = new Set<string>();
  const sections = hubs
    .map((hub) => {
      const pairs = comparePairs.filter((pair) => {
        const slug = compareSlug(pair.a, pair.b);
        if (grouped.has(slug)) return false;
        if (getTool(pair.a)?.categories[0] !== hub.slug) return false;
        grouped.add(slug);
        return true;
      });
      return { hub, pairs };
    })
    .filter((section) => section.pairs.length > 0);
  const rest = comparePairs.filter((pair) => !grouped.has(compareSlug(pair.a, pair.b)));
  return { sections, rest };
}

function expectedAlternativesIndexFaq(locale: "en" | "zh"): FaqItem[] {
  const zh = locale === "zh";
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  const sep = zh ? "、" : ", ";
  const cards = sorted
    .map((tool) => (zh ? `${tool.name} 替代方案（/alternatives/${tool.slug}）` : `${tool.name} alternatives (/alternatives/${tool.slug})`))
    .join(sep);
  const first = sorted[0];
  const example = first
    ? zh
      ? `例如「${first.name} 替代方案」链接到 /alternatives/${first.slug}。`
      : `For example, “${first.name} alternatives” links to /alternatives/${first.slug}.`
    : zh
      ? "本页没有卡片。"
      : "This page lists no cards.";
  return [
    {
      q: zh ? "本页怎么介绍替代方案？" : "What does this page say about finding alternatives?",
      a: zh
        ? "想换掉当前工具栈？打开任意一款我们收录的 AI Agent 视频剪辑工具的替代方案页。"
        : "Looking past your current stack? Open an alternatives page for any AI agent video editing tool we cover.",
    },
    {
      q: zh ? "本页列出多少个替代方案页？" : "How many alternatives pages does this index list?",
      a: zh ? `共 ${sorted.length} 个替代方案页，每种工具一张卡片，按工具名 A–Z 排列。` : `${sorted.length} alternatives pages, one card per tool, listed A to Z.`,
    },
    {
      q: zh ? "本页列出哪些替代方案卡片？" : "Which alternatives cards does this index list?",
      a: zh ? `A–Z：${cards}。` : `A to Z: ${cards}.`,
    },
    {
      q: zh ? "怎样打开某一工具的替代方案页？" : "How do I open an alternatives page for one tool?",
      a: zh ? `打开标题为工具名加「替代方案」的卡片。${example}每张卡片都这样链接。` : `Open a card whose title is the tool name followed by alternatives. ${example} Every card links the same way.`,
    },
    {
      q: zh ? "每张卡片除了链接还显示什么？" : "What does each alternatives card show besides the link?",
      a: zh ? "卡片标题是工具名加「替代方案」，下面是该工具的简短介绍。" : "The card title is the tool name followed by alternatives, plus a short summary of that tool.",
    },
  ];
}

function expectedCompareIndexFaq(locale: "en" | "zh"): FaqItem[] {
  const zh = locale === "zh";
  const { sections, rest } = legacyCompareSections();
  const sep = zh ? "、" : ", ";
  const label = (pair: { a: string; b: string }) => `${getTool(pair.a)?.name} vs ${getTool(pair.b)?.name}`;
  const row = (pair: { a: string; b: string }) => `${label(pair)} (/compare/${compareSlug(pair.a, pair.b)})`;
  const groups = sections.map(({ hub, pairs }) => {
    const title = zh ? hub.titleZh : hub.title;
    const hubPath = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
    const rows = pairs.map(row).join(sep);
    return zh ? `${title}（${pairs.length}，${hubPath}）：${rows}。` : `${title} (${pairs.length}, ${hubPath}): ${rows}.`;
  });
  if (rest.length) {
    const rows = rest.map(row).join(sep);
    groups.push(zh ? `其他对比（${rest.length}）：${rows}。` : `Other pairs (${rest.length}): ${rows}.`);
  }
  const listed = sections.reduce((count, section) => count + section.pairs.length, 0) + rest.length;
  const hubLinks = hubs
    .map((hub) => {
      const title = zh ? hub.titleZh : hub.title;
      const path = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
      return zh ? `${title}（${path}）` : `${title} (${path})`;
    })
    .join(sep);
  const examplePair = sections.flatMap((section) => section.pairs)[0] ?? rest[0];
  const example = examplePair
    ? zh
      ? `例如「${label(examplePair)}」链接到 /compare/${compareSlug(examplePair.a, examplePair.b)}。`
      : `For example, “${label(examplePair)}” links to /compare/${compareSlug(examplePair.a, examplePair.b)}.`
    : zh
      ? "本页没有对比行。"
      : "This page lists no comparison rows.";
  const grouping = zh
    ? `在分类里对比。打开分类查看完整对比表，或在下面选择一对工具。工具对按第一个工具所属分类分组。${groups.join("")}`
    : `Compare inside a job. Open a hub for its comparison table, or pick a pair below. Pairs are grouped by the first tool’s hub. ${groups.join(" ")}`;
  return [
    {
      q: zh ? "本页怎么介绍这些对比？" : "What does this page say about these comparisons?",
      a: zh
        ? "并排查看工具。详情页仍使用英文路径；字段以官网核验证据为准，没确认的留空。"
        : "Side-by-side checks of AI video editing tools. Attributes still come from the vendor page, including the blanks.",
    },
    { q: zh ? "对比是怎样分组的？" : "How are the comparisons grouped?", a: grouping },
    {
      q: zh ? "本页列出多少个对比页？" : "How many comparison pages does this index link to?",
      a: zh ? `共 ${listed} 个对比页。` : `${listed} comparison pages.`,
    },
    {
      q: zh ? "「在分类里对比」链接到哪些分类？" : "Which hub pages does Compare inside a job link to?",
      a: zh ? `在分类里对比。${hubLinks}。` : `Compare inside a job. ${hubLinks}.`,
    },
    {
      q: zh ? "怎样打开某一组对比？" : "How do I open one comparison?",
      a: zh ? `每一行是两个工具名，中间是 vs。${example}详情页仍使用英文路径。` : `Each row shows the two tool names with vs between them. ${example}`,
    },
  ];
}

test("alternatives and compare index FAQs repeat only the facts already shown on those hubs", async () => {
  const legacy = legacyCompareSections();
  const shared = compareIndexSections();
  assert.deepEqual(
    shared.sections.map((section) => ({ slug: section.hub.slug, pairs: section.pairs })),
    legacy.sections.map((section) => ({ slug: section.hub.slug, pairs: section.pairs })),
  );
  assert.deepEqual(shared.rest, legacy.rest);
  const listedPairs = legacy.sections.reduce((count, section) => count + section.pairs.length, 0) + legacy.rest.length;
  assert.equal(listedPairs, comparePairs.length);
  assert.equal(tools.length, 102);

  for (const locale of ["en", "zh"] as const) {
    const alternatives = alternativesIndexPageFaq(locale);
    const compare = compareIndexPageFaq(locale);
    assert.deepEqual(alternatives, expectedAlternativesIndexFaq(locale));
    assert.deepEqual(compare, expectedCompareIndexFaq(locale));
    await assertSameFaqText(alternatives);
    await assertSameFaqText(compare);
    const han = /[\u4e00-\u9fff]/;
    for (const item of [...alternatives, ...compare]) {
      assert.equal(han.test(item.q), locale === "zh", item.q);
      assert.equal(han.test(item.a), locale === "zh", item.a);
    }
  }

  const altEn = alternativesIndexPageFaq("en");
  const altZh = alternativesIndexPageFaq("zh");
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  assert.equal(answer(altEn, "How many alternatives pages does this index list?"), `${tools.length} alternatives pages, one card per tool, listed A to Z.`);
  assert.equal(answer(altZh, "本页列出多少个替代方案页？"), `共 ${tools.length} 个替代方案页，每种工具一张卡片，按工具名 A–Z 排列。`);
  const altList = answer(altEn, "Which alternatives cards does this index list?");
  const altListZh = answer(altZh, "本页列出哪些替代方案卡片？");
  for (const tool of sorted) {
    assert.equal(altList.includes(`${tool.name} alternatives (/alternatives/${tool.slug})`), true, tool.slug);
    assert.equal(altListZh.includes(`${tool.name} 替代方案（/alternatives/${tool.slug}）`), true, tool.slug);
  }
  assert.equal(altEn.some((item) => item.a.includes("/zh/alternatives/")), false);
  assert.equal(altZh.some((item) => item.a.includes("/zh/alternatives/")), false);
  assert.equal(JSON.stringify(altZh).includes("Looking past your current stack"), false);
  assert.equal(JSON.stringify(altEn).includes("想换掉当前工具栈"), false);

  const compareEn = compareIndexPageFaq("en");
  const compareZh = compareIndexPageFaq("zh");
  assert.equal(answer(compareEn, "How many comparison pages does this index link to?"), `${comparePairs.length} comparison pages.`);
  assert.equal(answer(compareZh, "本页列出多少个对比页？"), `共 ${comparePairs.length} 个对比页。`);
  const grouped = answer(compareEn, "How are the comparisons grouped?");
  const groupedZh = answer(compareZh, "对比是怎样分组的？");
  for (const section of legacy.sections) {
    assert.equal(grouped.includes(`${section.hub.title} (${section.pairs.length}, /category/${section.hub.slug})`), true, section.hub.slug);
    assert.equal(groupedZh.includes(`${section.hub.titleZh}（${section.pairs.length}，/zh/category/${section.hub.slug}）`), true, section.hub.slug);
    for (const pair of section.pairs) {
      const slug = compareSlug(pair.a, pair.b);
      const label = `${getTool(pair.a)?.name} vs ${getTool(pair.b)?.name}`;
      assert.equal(grouped.includes(`${label} (/compare/${slug})`), true, slug);
      assert.equal(groupedZh.includes(`${label} (/compare/${slug})`), true, slug);
    }
  }
  for (const pair of legacy.rest) {
    const slug = compareSlug(pair.a, pair.b);
    assert.equal(grouped.includes(`(/compare/${slug})`), true, slug);
    assert.equal(groupedZh.includes(`(/compare/${slug})`), true, slug);
  }
  assert.equal(grouped.includes("Other pairs"), legacy.rest.length > 0);
  assert.equal(groupedZh.includes("其他对比"), legacy.rest.length > 0);
  assert.equal(compareEn.some((item) => item.a.includes("/zh/compare/")), false);
  assert.equal(compareZh.some((item) => item.a.includes("/zh/compare/")), false);
  assert.equal(answer(compareZh, "怎样打开某一组对比？").includes("详情页仍使用英文路径"), true);
  assert.equal(JSON.stringify(compareEn).includes("详情页仍使用英文路径"), false);
  assert.equal(JSON.stringify(compareZh).includes("Side-by-side checks"), false);
  const hubsEn = answer(compareEn, "Which hub pages does Compare inside a job link to?");
  const hubsZh = answer(compareZh, "「在分类里对比」链接到哪些分类？");
  for (const hub of hubs) {
    assert.equal(hubsEn.includes(`${hub.title} (/category/${hub.slug})`), true, hub.slug);
    assert.equal(hubsZh.includes(`${hub.titleZh}（/zh/category/${hub.slug}）`), true, hub.slug);
  }

  const enAlt = read("app/(en)/alternatives/page.tsx");
  const zhAlt = read("app/(zh)/zh/alternatives/page.tsx");
  const enCompare = read("app/(en)/compare/page.tsx");
  const zhCompare = read("app/(zh)/zh/compare/page.tsx");
  assert.match(enAlt, /alternativesIndexPageFaq\("en"\)/);
  assert.match(zhAlt, /alternativesIndexPageFaq\("zh"\)/);
  assert.match(enCompare, /compareIndexPageFaq\("en"\)/);
  assert.match(zhCompare, /compareIndexPageFaq\("zh"\)/);
  for (const file of [enAlt, zhAlt, enCompare, zhCompare]) {
    assert.match(file, /faqSchema\(faq\)/);
    assert.match(file, /breadcrumbSchema\(/);
    assert.match(file, /<Faq1 /);
    assert.equal(file.includes("noIndex"), false);
    assert.equal(file.includes("toolPageFaq"), false);
    assert.equal(file.includes("toolsIndexPageFaq"), false);
  }
  assert.match(enAlt, /<Faq1 id="faq" title="FAQ" items=\{faq\} \/>/);
  assert.match(zhAlt, /<Faq1 id="faq" title="常见问题" items=\{faq\} \/>/);
  assert.match(enCompare, /<Faq1 id="faq" title="FAQ" items=\{faq\} \/>/);
  assert.match(zhCompare, /<Faq1 id="faq" title="常见问题" items=\{faq\} \/>/);
  assert.match(enAlt, /itemListSchema\(/);
  assert.match(zhAlt, /itemListSchema\(/);
  assert.match(zhCompare, /itemListSchema\(/);
  assert.match(enCompare, /itemListSchema\(\s*"Compare AI agent video editing tools · FrameStack",\s*"\/compare",\s*compareIndexEntries\(\)/);
  assert.match(enCompare, /name: "Compare", path: "\/compare"/);
  assert.match(enCompare, /compareIndexSections\(\)/);
  assert.match(zhCompare, /compareIndexSections\(\)/);
  assert.match(enAlt, /Looking past your current stack\? Open an alternatives page for any AI agent video editing tool we cover\./);
  assert.match(zhAlt, /想换掉当前工具栈？打开任意一款我们收录的 AI Agent 视频剪辑工具的替代方案页。/);
  assert.match(enCompare, /Side-by-side checks of AI video editing tools\. Attributes still come from the vendor page, including the blanks\./);
  assert.match(enCompare, /Compare inside a job/);
  assert.match(enCompare, /Pairs are grouped by the first tool’s hub\./);
  assert.match(zhCompare, /并排查看工具。详情页仍使用英文路径；字段以官网核验证据为准，没确认的留空。/);
  assert.match(zhCompare, /在分类里对比/);
  assert.match(zhCompare, /工具对按第一个工具所属分类分组。/);
  assert.match(zhAlt, /href=\{`\/alternatives\/\$\{t\.slug\}`\}/);
  assert.doesNotMatch(zhAlt, /\/zh\/alternatives\/\$\{/);
  assert.match(zhCompare, /href=\{`\/compare\/\$\{compareSlug/);
  assert.doesNotMatch(zhCompare, /\/zh\/compare\/\$\{/);

  for (const file of [
    "components/views/tool-view.tsx",
    "components/views/hub-view.tsx",
    "components/views/home-view.tsx",
    "components/views/tools-index-view.tsx",
    "app/(en)/alternatives/[tool]/page.tsx",
    "app/(en)/compare/[pair]/page.tsx",
    "app/(en)/category/[slug]/page.tsx",
    "app/(zh)/zh/category/[slug]/page.tsx",
    "app/(en)/tools/page.tsx",
    "app/(zh)/zh/tools/page.tsx",
    "app/(en)/tools/[slug]/page.tsx",
    "app/(zh)/zh/tools/[slug]/page.tsx",
    "app/(en)/page.tsx",
    "app/(zh)/zh/page.tsx",
    "app/(en)/pricing/page.tsx",
    "app/(zh)/zh/pricing/page.tsx",
    "app/(en)/sponsor/page.tsx",
    "app/(zh)/zh/sponsor/page.tsx",
  ]) {
    const source = read(file);
    assert.equal(source.includes("alternativesIndexPageFaq"), false, file);
    assert.equal(source.includes("compareIndexPageFaq"), false, file);
  }
});

test("english compare ItemList uses the same comparison links the page renders", () => {
  const { sections, rest } = compareIndexSections();
  const visible = [...sections.flatMap((section) => section.pairs), ...rest];
  const entries = compareIndexEntries();
  assert.equal(entries.length, visible.length);
  assert.equal(entries.length, comparePairs.length);
  assert.ok(entries.length > 0);
  assert.deepEqual(
    entries,
    visible.map((pair) => ({
      name: `${getTool(pair.a)?.name} vs ${getTool(pair.b)?.name}`,
      path: `/compare/${compareSlug(pair.a, pair.b)}`,
    })),
  );
  assert.equal(new Set(entries.map((entry) => entry.path)).size, entries.length);
  const page = read("app/(en)/compare/page.tsx");
  assert.match(page, /compareIndexSections\(\)/);
  assert.match(page, /compareIndexEntries\(\)/);
  assert.equal(page.includes("numberOfItems: 76"), false);
  assert.match(page, /breadcrumbSchema\(/);
  assert.match(page, /faqSchema\(faq\)/);
  const zh = read("app/(zh)/zh/compare/page.tsx");
  assert.match(zh, /itemListSchema\(\s*"AI Agent 视频剪辑工具对比"/);
  assert.equal(zh.includes("compareIndexEntries"), false);
});

function expectedHomeFaq(locale: "en" | "zh"): FaqItem[] {
  const zh = locale === "zh";
  const listed = tools.length;
  const sep = zh ? "、" : ", ";
  const hubsLinked = hubs
    .map((hub) => {
      const title = zh ? hub.titleZh : hub.title;
      const count = toolsInHub(hub.slug).length;
      const path = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
      return zh ? `${title}（${count} 个工具，${path}）` : `${title} (${count} tools, ${path})`;
    })
    .join(sep);
  if (zh) {
    return [
      {
        q: "本页怎么介绍这个目录？",
        a: `AI Agent 视频剪辑工具目录，每项都有官网证据。对话式剪辑、Premiere/达芬奇/剪映 MCP、剪辑 API、自动粗剪、字幕与切片。没确认的字段就留空。核验日期 ${siteConfig.verifiedOn} · 收录 ${listed} 个工具。搜索 ${listed} 个工具、能力或分类…浏览全部 ${listed} 个工具。`,
      },
      {
        q: "精选和热门显示什么？",
        a: "精选。赞助位明确标注，不影响排序。热门与新动态。热门按官网证据数量排序；“新增 Agent 功能”按厂商公布的上线月份。赞助位单独标注。",
      },
      {
        q: "本页链接哪些分类，三个问题是什么？",
        a: `选一个分类。每个分类有简答、对比表和常见问题。${hubsLinked}。全部工具。筛选、表格对比、A–Z 索引。或者回答三个问题。控制方式、自主程度、免费档。点选后在完整目录里查看匹配结果。Agent 怎么驱动它？它自己决定多少？需要官网写明的免费档？选分类，或回答三个问题，然后打开工具页看官网证据。`,
      },
      {
        q: "免费提交如何对照官网核验？",
        a: "收录你的工具。免费提交，按官网证据审核。填写官网与价格页链接。每个属性都要在官网找到原文才会标为已核验；找不到就显示“未核验”。免费收录。提交不收费，按队列人工审核。证据优先。控制方式、导出格式、免费档逐项对照官网。赞助与收录分开。赞助位单独标注，不改变自然排序或数据。",
      },
      {
        q: "赞助区怎么说？",
        a: "赞助。把你的工具放在正在挑选的人面前。首页精选卡片与热门第 2、3 位可赞助，明确标注 Sponsored，首屏付费占比不超过 30%。#1 永不出售 · rel=sponsored · 不影响排名。查看赞助位。联系我们。",
      },
    ];
  }
  return [
    {
      q: "What does this page say this directory is?",
      a: `A directory of AI agent video editing tools, with receipts. Chat editors, MCP servers for Premiere, Resolve and CapCut, editing APIs, auto rough cut, captions and clipping. If the vendor's page doesn't say it, we leave it blank. Verified ${siteConfig.verifiedOn} · ${listed} tools. Search ${listed} tools, ops or hubs… Browse all ${listed} tools.`,
    },
    {
      q: "What do Featured and Trending show?",
      a: "Featured. Sponsored slots are labeled and never change ranking. Trending now, and what's new. Trending ranks by evidence-backed attributes; “new agent features” uses the month the vendor shipped them. Sponsored slots are labeled.",
    },
    {
      q: "Which hubs does this page link to, and what are the three questions?",
      a: `Pick a hub. Each hub opens with a short answer, a comparison table and an FAQ. ${hubsLinked}. Every tool. Filters, table compare, A–Z index. Or answer three questions. Control surface, autonomy, and free tier. Each answer opens the full directory with that filter applied. How should the agent drive it? How much should it decide? Need a free tier the vendor states? Pick a hub or answer three questions, then open a tool page to read the vendor evidence.`,
    },
    {
      q: "How does a free submission get checked?",
      a: "List your tool. Submit for free. We check it against your own pages. Send the official site and pricing page. An attribute shows as verified only when your own page says it; otherwise it reads Not verified. Free listing. No fee to be listed; submissions are reviewed in order. Evidence first. Control surface, exports and free tier are checked value by value. Sponsorship is separate. Sponsored slots are labeled and never change organic order or data.",
    },
    {
      q: "What does the sponsor section offer?",
      a: "Sponsor. Put your tool in front of people choosing one. A Featured card and Trending #2/#3 are available. Each is labeled Sponsored, and paid entries never exceed 30% of the first screen. #1 is never for sale · rel=sponsored · no ranking change. See sponsor slots. Contact.",
    },
  ];
}

test("homepages show a FAQ that repeats visible copy and emits FAQPage JSON-LD", async () => {
  const han = /[\u4e00-\u9fff]/;
  for (const locale of ["en", "zh"] as const) {
    const faq = homePageFaq(locale);
    assert.equal(faq.length, 5);
    assert.deepEqual(faq, expectedHomeFaq(locale));
    await assertSameFaqText(faq);
    for (const item of faq) {
      assert.equal(han.test(item.q), locale === "zh", item.q);
      assert.equal(han.test(item.a), locale === "zh", item.a);
    }
  }

  const home = read("components/views/home-view.tsx");
  assert.match(home, /homePageFaq\(locale\)/);
  assert.match(home, /faqSchema\(faq\)/);
  assert.match(home, /itemListSchema\(/);
  assert.match(home, /<Faq1 id="faq" title=\{zh \? "常见问题" : "FAQ"\} items=\{faq\} \/>/);
  assert.match(read("components/root-shell.tsx"), /organizationSchema\(\)/);
  assert.match(read("components/root-shell.tsx"), /websiteSchema\(\)/);
  assert.match(read("lib/structured-data.tsx"), /SearchAction/);
  assert.match(read("app/(en)/page.tsx"), /path: "\/"/);
  assert.match(read("app/(zh)/zh/page.tsx"), /path: "\/zh"/);
  assert.match(read("app/(en)/page.tsx"), /alt: \{ en: "\/", zh: "\/zh" \}/);
  assert.match(read("app/(zh)/zh/page.tsx"), /alt: \{ en: "\/", zh: "\/zh" \}/);

  for (const file of [
    "app/(en)/submit/page.tsx",
    "app/(zh)/zh/submit/page.tsx",
    "app/(en)/sponsor/page.tsx",
    "app/(zh)/zh/sponsor/page.tsx",
    "app/(en)/about/page.tsx",
    "app/(zh)/zh/about/page.tsx",
    "app/(en)/pricing/page.tsx",
    "app/(zh)/zh/pricing/page.tsx",
    "app/(en)/newsletter/page.tsx",
    "app/(zh)/zh/newsletter/page.tsx",
  ]) {
    const source = read(file);
    assert.equal(source.includes("homePageFaq"), false, file);
  }
  for (const file of [
    "app/(en)/sponsor/page.tsx",
    "app/(zh)/zh/sponsor/page.tsx",
    "app/(en)/about/page.tsx",
    "app/(zh)/zh/about/page.tsx",
    "app/(en)/pricing/page.tsx",
    "app/(zh)/zh/pricing/page.tsx",
    "app/(en)/newsletter/page.tsx",
    "app/(zh)/zh/newsletter/page.tsx",
  ]) {
    assert.equal(read(file).includes("<Faq1"), false, file);
  }
});

function money(cents: number) {
  return `$${cents / 100}`;
}

function assertPhrase(source: string, phrase: string) {
  assert.equal(source.includes(phrase), true, phrase);
}

test("pricing, sponsor, and submit FAQs repeat the prices and rules already on those pages", async () => {
  const han = /[\u4e00-\u9fff]/;
  const pricingView = read("components/views/pricing-view.tsx");
  const sponsorView = read("components/views/sponsor-view.tsx");
  const submitEnPage = read("app/(en)/submit/page.tsx");
  const submitZhPage = read("app/(zh)/zh/submit/page.tsx");
  const form = read("components/submit-form.tsx");
  const monthly = plans.find((plan) => plan.id === "monthly");
  const annual = plans.find((plan) => plan.id === "annual");
  const lifetime = plans.find((plan) => plan.id === "lifetime");
  assert.ok(monthly && annual && lifetime);
  assert.deepEqual(
    [monthly.amount, annual.amount, lifetime.amount],
    [2900, 29000, 59900],
  );
  assert.deepEqual(
    ["sponsor-carousel-week", "sponsor-carousel-month", "sponsor-trending2-week", "sponsor-trending2-month", "sponsor-trending3-week", "sponsor-trending3-month", "sponsor-bundle-month"].map(
      (id) => sponsorPlans.find((plan) => plan.id === id)?.amount,
    ),
    [5900, 17900, 9900, 29900, 6900, 19900, 32900],
  );

  const pricingPlansEn = `Monthly ${money(monthly.amount)}/month. Start with a monthly subscription. Agent MCP/API access. Annual ${money(annual.amount)}/year. 10× monthly pricing for a full year. Agent MCP/API access. Lifetime ${money(lifetime.amount)} once. Default plan. About 20× monthly pricing, for lifetime access. Agent MCP/API access.`;
  const pricingPlansZh = `月付 ${money(monthly.amount)}/月。按月订阅，灵活开始。Agent MCP/API 访问。年付 ${money(annual.amount)}/年。10 倍月费，覆盖全年。Agent MCP/API 访问。终身 ${money(lifetime.amount)} 一次性。默认方案。约 20 倍月费，终身访问。Agent MCP/API 访问。`;
  const slotOrder = ["carousel", "trending-2", "trending-3", "bundle"] as const;
  const slotNames = {
    en: ["Homepage carousel", "Trending #2", "Trending #3", "Bundle"],
    zh: ["首页轮播", "Trending 第 2 位", "Trending 第 3 位", "组合套餐"],
  };
  const slotDesc = {
    en: [
      "One card in the homepage Featured row (max 1 of 4 cards).",
      "Fixed #2 position in the homepage Trending list. #1 is never for sale.",
      "Fixed #3 position in the homepage Trending list.",
      "Carousel + Trending #2 + Trending #3 for a month (saves $348 vs. separate).",
    ],
    zh: [
      "首页「精选」行中的一张卡片（4 张中最多 1 张）。",
      "首页 Trending 固定第 2 位。第 1 位永不出售。",
      "首页 Trending 固定第 3 位。",
      "轮播 + Trending 第 2、3 位，一个月（比单买省 $348）。",
    ],
  };
  function slotsAnswer(locale: "en" | "zh") {
    const zh = locale === "zh";
    return slotOrder
      .map((slot, index) => {
        const prices = sponsorPlans
          .filter((plan) => plan.slot === slot)
          .map((plan) => `${money(plan.amount)}${plan.interval === "week" ? (zh ? "/周" : "/week") : zh ? "/月" : "/month"}`)
          .join(zh ? "。" : ". ");
        const name = slotNames[locale][index];
        const desc = slotDesc[locale][index];
        return zh ? `${name}。${desc}${prices}。` : `${name}. ${desc} ${prices}.`;
      })
      .join(zh ? "" : " ");
  }

  for (const locale of ["en", "zh"] as const) {
    const pricing = pricingPageFaq(locale);
    const sponsor = sponsorPageFaq(locale);
    const submit = submitPageFaq(locale);
    assert.equal(pricing.length, 6);
    assert.equal(sponsor.length, 7);
    assert.equal(submit.length, 6);
    assert.ok(pricing.length >= 5 && pricing.length <= 8);
    assert.ok(sponsor.length >= 5 && sponsor.length <= 8);
    assert.ok(submit.length >= 5 && submit.length <= 8);
    await assertSameFaqText(pricing);
    await assertSameFaqText(sponsor);
    await assertSameFaqText(submit);
    for (const item of [...pricing, ...sponsor, ...submit]) {
      assert.equal(han.test(item.q), locale === "zh", item.q);
      assert.equal(han.test(item.a), locale === "zh", item.a);
      assert.equal(item.a.includes("/api/checkout"), false, item.a);
    }
    assert.equal(pricing.find((item) => item.a.includes(locale === "zh" ? "结账尚未开放" : "Checkout is not open"))?.a.includes("Stripe"), false);
    assert.equal(sponsor.find((item) => item.a.includes(locale === "zh" ? "结账尚未开放" : "Checkout is not open"))?.a.includes("Stripe"), false);
  }

  const pricingEn = pricingPageFaq("en");
  const pricingZh = pricingPageFaq("zh");
  const sponsorEn = sponsorPageFaq("en");
  const sponsorZh = sponsorPageFaq("zh");
  const submitEn = submitPageFaq("en");
  const submitZh = submitPageFaq("zh");
  const answer = (items: FaqItem[], q: string) => {
    const found = items.find((item) => item.q === q);
    assert.ok(found, q);
    return found.a;
  };

  assert.equal(
    answer(pricingEn, "Which plans and prices does this page list?"),
    pricingPlansEn,
  );
  assert.equal(answer(pricingZh, "本页列出哪些方案和价格？"), pricingPlansZh);
  assert.match(pricingPlansEn, /\$29\/month/);
  assert.match(pricingPlansEn, /\$290\/year/);
  assert.match(pricingPlansEn, /\$599 once/);
  assert.match(pricingPlansZh, /\$29\/月/);
  assert.match(pricingPlansZh, /\$290\/年/);
  assert.match(pricingPlansZh, /\$599 一次性/);

  for (const phrase of [
    "Choose a plan for your agent",
    "The directory is free to browse. Paid plans are for Agent MCP/API access, separate from vendor listings and sponsor placements.",
    "Checkout is not open. Request a plan by email. This page does not charge a card or start a subscription.",
    "Start with a monthly subscription.",
    "10× monthly pricing for a full year.",
    "Default plan",
    "About 20× monthly pricing, for lifetime access.",
    "Agent MCP/API access",
    "The request does not take payment.",
    "Free trial: 100 calls per month",
    "No card required. Trial key issuance is coming later; this describes the trial allowance.",
    "Submitting a listing for review is also free.",
    "Submit a listing",
    "Want to promote your tool?",
    "Sponsor a homepage slot",
    "为你的 Agent 选择方案",
    "目录浏览永久免费。付费方案用于 Agent MCP/API 访问，与工具收录和赞助广告位分开。",
    "结账尚未开放。发邮件咨询方案，此页不会扣款，也不会开通订阅。",
    "按月订阅，灵活开始。",
    "10 倍月费，覆盖全年。",
    "默认方案",
    "约 20 倍月费，终身访问。",
    "咨询不会扣款。",
    "免费试用：每月 100 次调用",
    "无需信用卡。试用密钥发放功能将稍后开放；目前此处仅说明试用额度。",
    "提交收录供人工审核同样免费。",
    "想推广你的工具？",
    "赞助首页广告位",
  ]) {
    assertPhrase(pricingView, phrase);
    assert.equal([...pricingEn, ...pricingZh].some((item) => item.a.includes(phrase)), true, phrase);
  }
  assert.equal(answer(pricingEn, "How do you request a plan, and does the request take payment?"), `${agentAccessInquiry(monthly, "en").label}. The request does not take payment.`);
  assert.equal(answer(pricingZh, "怎样咨询方案，咨询会扣款吗？"), `${agentAccessInquiry(monthly, "zh").label}。咨询不会扣款。`);
  assert.equal(agentAccessInquiry(monthly, "en").label, "Request this plan");
  assert.equal(agentAccessInquiry(monthly, "zh").label, "咨询此方案");

  const pricingOpen = pricingPageFaq("en", true).map((item) => item.a).join(" ");
  assert.match(pricingOpen, /Stripe Test Mode · Use test payment details only\./);
  assert.match(pricingOpen, /Choose Monthly\. Choose Annual\. Choose Lifetime\./);
  assert.match(pricingOpen, /Renews automatically\. Cancel anytime\. One payment\. No renewal\./);
  assert.equal(pricingOpen.includes("Checkout is not open"), false);
  assertPhrase(pricingView, "Stripe Test Mode · Use test payment details only.");
  assertPhrase(pricingView, "Renews automatically. Cancel anytime.");
  assertPhrase(pricingView, "One payment. No renewal.");

  assert.equal(answer(sponsorEn, "Which slots and prices does this page list?"), slotsAnswer("en"));
  assert.equal(answer(sponsorZh, "本页列出哪些版位和价格？"), slotsAnswer("zh"));
  for (const phrase of ["$59/week", "$179/month", "$99/week", "$299/month", "$69/week", "$199/month", "$329/month"]) {
    assert.match(slotsAnswer("en"), new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  for (const phrase of ["$59/周", "$179/月", "$99/周", "$299/月", "$69/周", "$199/月", "$329/月"]) {
    assert.equal(slotsAnswer("zh").includes(phrase), true, phrase);
  }
  for (const phrase of [
    "Sponsor a FrameStack homepage slot",
    "Put your tool in front of people choosing AI video editing and agent tools. Sponsored slots are clearly labeled “Sponsored” and never change organic ranking, evidence, or MCP/API data.",
    "Checkout is not open. Ask about a slot by email. An inquiry does not reserve the slot, take payment, or change ranking.",
    "≤30%",
    "Paid share of first screen",
    "Trending #1 never for sale",
    "rel=sponsored",
    "On every sponsored link",
    ...slotDesc.en,
    "An inquiry does not take payment or hold the slot.",
    "Paid entries take at most 30% of the first screen; unsold slots show organic results.",
    "Sponsorship never changes tool pages, evidence, organic ranking, or MCP/API output.",
    "Creative is reviewed before going live; off-topic placements are refunded.",
    "Just want a free listing?",
    "赞助 FrameStack 首页广告位",
    "把你的工具放在正在挑选 AI 视频剪辑与 Agent 工具的人面前。赞助位明确标注「Sponsored」，不影响自然排序、证据或 MCP/API 数据。",
    "结账尚未开放。发邮件咨询版位。咨询不保留位置、不收款，也不改变排名。",
    "首屏付费占比上限",
    "热门第一永不出售",
    "所有赞助链接",
    ...slotDesc.zh,
    "咨询不会扣款，也不保留版位。",
    "付费内容最多占首屏 30%；未售出的位置显示自然结果。",
    "赞助不改变工具页、证据、自然排序或 MCP/API 输出。",
    "投放前人工审核素材，不符合目录主题的可退款。",
    "只想免费收录？",
  ]) {
    assertPhrase(sponsorView, phrase);
    assert.equal([...sponsorEn, ...sponsorZh].some((item) => item.a.includes(phrase)), true, phrase);
  }
  assert.match(sponsorView, /\{terms\.map/);
  for (const line of sponsorInquiryTerms.en) assert.equal(sponsorEn.some((item) => item.a.includes(line)), true, line);
  for (const line of sponsorInquiryTerms.zh) assert.equal(sponsorZh.some((item) => item.a.includes(line)), true, line);
  assertPhrase(sponsorView, "links use rel=\\\"sponsored noopener\\\".");
  assertPhrase(sponsorView, "链接使用 rel=\\\"sponsored noopener\\\"。");
  assert.match(answer(sponsorEn, "What rules does this page list?"), /links use rel="sponsored noopener"\./);
  assert.match(answer(sponsorZh, "规则列出什么？"), /链接使用 rel="sponsored noopener"。/);
  assert.match(answer(sponsorEn, "What does the inquiry button say, and does an inquiry take payment?"), new RegExp(`^${sponsorInquiryCta(sponsorPlans[0], "en").label}\\. An inquiry does not take payment or hold the slot\\.$`));
  assert.equal(sponsorInquiryCta(sponsorPlans[0], "en").label, "Inquire about this slot");
  assert.equal(sponsorInquiryCta(sponsorPlans[0], "zh").label, "了解赞助（暂未开放支付）");
  assert.match(answer(sponsorEn, "What rules does this page list?"), /This inquiry does not guarantee traffic or ranking\./);
  assert.match(answer(sponsorZh, "规则列出什么？"), /此咨询不保证流量或排名。/);
  const sponsorOpen = sponsorPageFaq("en", true).map((item) => item.a).join(" ");
  assert.match(sponsorOpen, /Stripe Test Mode · Use test payment details only\./);
  assert.match(sponsorOpen, /Buy weekly\. Buy monthly\. Renews automatically\. Cancel anytime\./);
  assert.equal(sponsorOpen.includes("Checkout is not open"), false);
  assertPhrase(sponsorView, "Buy weekly");
  assertPhrase(sponsorView, "Buy monthly");

  const submitPages = `${submitEnPage}\n${submitZhPage}\n${form}`;
  for (const phrase of [
    "Free listing",
    "Submit a listing",
    "List an AI agent video editing tool for free. Every attribute is checked against your official pages before it appears as verified.",
    "Listing fee",
    "Vendor pages",
    "Verified against",
    "Required: tool name, website, hub, contact email, and pitch.",
    "Pricing page URL",
    "Official demo (YouTube/Vimeo URL)",
    "Control surface (how an agent or user drives it)",
    "Export formats",
    "Hosting",
    "Pricing model",
    "Free tier on your pricing page?",
    "Not sure",
    "Short pitch",
    "What the agent can do with it (cut, caption, reframe…), and the official page that says so.",
    "Every attribute you select is checked against official pages before it appears as verified.",
    "Choose a hub",
    "免费收录",
    "提交收录",
    "免费提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验后，才会标记为已核验。",
    "收录费用",
    "官网证据",
    "核验方式",
    "必填：工具名称、官网、分类、联系邮箱和简介。",
    "价格页链接",
    "官方演示（YouTube/Vimeo 链接）",
    "控制方式",
    "导出格式",
    "部署方式",
    "计费方式",
    "官网是否提供免费档？",
    "不确定",
    "简短介绍",
    "说明 Agent 能执行的剪辑操作，并附上官网证据页面。",
    "勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。",
    "选择分类",
  ]) {
    assertPhrase(submitPages, phrase);
    assert.equal([...submitEn, ...submitZh].some((item) => item.a.includes(phrase)), true, phrase);
  }
  const submitBlob = [...submitEn, ...submitZh].map((item) => `${item.q} ${item.a}`).join("\n");
  assert.equal(/sponsor/i.test(submitEn.map((item) => `${item.q} ${item.a}`).join("\n")), false);
  assert.equal(submitBlob.includes("赞助"), false);
  assert.equal(submitBlob.includes("/sponsor"), false);
  const hubNames = hubs.map((hub) => hub.title).join(", ");
  assert.equal(answer(submitEn, "Which hubs can you choose?"), `${hubs.length} Hubs. Choose a hub. ${hubNames}.`);
  assert.equal(answer(submitZh, "可以选择哪些分类？"), `${hubs.length} 分类。选择分类。${hubs.map((hub) => hub.titleZh).join("、")}。`);

  const pricingWrap = read("components/views/pricing-with-faq.tsx");
  const sponsorWrap = read("components/views/sponsor-with-faq.tsx");
  assert.match(pricingWrap, /pricingPageFaq\(locale, stripeConfigured\)/);
  assert.match(pricingWrap, /faqSchema\(faq\)/);
  assert.match(pricingWrap, /<Faq1 id="faq" title=\{zh \? "常见问题" : "FAQ"\} items=\{faq\} \/>/);
  assert.match(pricingView, /\{faq\}/);
  assert.match(read("app/(en)/pricing/page.tsx"), /<PricingWithFaq locale="en" \/>/);
  assert.match(read("app/(zh)/zh/pricing/page.tsx"), /<PricingWithFaq locale="zh" \/>/);
  assert.match(sponsorWrap, /sponsorPageFaq\(locale, stripeConfigured\)/);
  assert.match(sponsorWrap, /faqSchema\(faq\)/);
  assert.match(sponsorWrap, /<Faq1 id="faq" title=\{zh \? "常见问题" : "FAQ"\} items=\{faq\} \/>/);
  assert.match(sponsorView, /\{faq\}/);
  assert.match(read("app/(en)/sponsor/page.tsx"), /<SponsorWithFaq locale="en" success=\{params\.checkout === "success"\} \/>/);
  assert.match(read("app/(zh)/zh/sponsor/page.tsx"), /<SponsorWithFaq locale="zh" success=\{params\.checkout === "success"\} \/>/);
  assert.match(submitEnPage, /submitPageFaq\("en"\)/);
  assert.match(submitEnPage, /faqSchema\(faq\)/);
  assert.match(submitEnPage, /<Faq1 id="faq" title="FAQ" items=\{faq\} \/>/);
  assert.match(submitZhPage, /submitPageFaq\("zh"\)/);
  assert.match(submitZhPage, /faqSchema\(faq\)/);
  assert.match(submitZhPage, /<Faq1 id="faq" title="常见问题" items=\{faq\} \/>/);
  for (const file of [
    "components/views/home-view.tsx",
    "components/views/tools-index-view.tsx",
    "components/views/tool-view.tsx",
    "components/views/hub-view.tsx",
    "app/(en)/compare/page.tsx",
    "app/(en)/alternatives/page.tsx",
    "app/(en)/about/page.tsx",
    "app/(en)/newsletter/page.tsx",
  ]) {
    const source = read(file);
    assert.equal(source.includes("pricingPageFaq"), false, file);
    assert.equal(source.includes("sponsorPageFaq"), false, file);
    assert.equal(source.includes("submitPageFaq"), false, file);
  }
});
