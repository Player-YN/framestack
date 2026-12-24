import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { siteConfig } from "../config/site.ts";
import { allSitePaths, alternativesFor, getPair, getTool, hubs, indexedComparePairs, tools, toolsInHub } from "./catalog.ts";
import { marketHomeMetadata } from "./market-meta.ts";
import { MARKET_COPY_DAY, marketIndexablePaths, marketLastmodInputs } from "./markets.ts";
import { ALTERNATIVES_ON_PAGE, copyGroups, lastmodForPath, latestDay } from "./sitemap-lastmod.ts";

const MARKET_PREFIXES = ["/ja", "/ko", "/hi", "/zh-Hant", "/es", "/pt", "/de", "/fr", "/it", "/ar"] as const;

function isMarketPath(path: string): boolean {
  return MARKET_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

const root = fileURLToPath(new URL("../../", import.meta.url));

function read(path: string): string {
  return readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
}

const isShallowRepo = (() => {
  try {
    return (
      execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() === "true"
    );
  } catch {
    return false;
  }
})();

function gitCommitDay(paths: string[]): string | null {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs|%P", "--", ...paths], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (!out) return null;
    const [day, parents = ""] = out.split("|");
    // In a shallow clone, files unchanged since before the shallow boundary report
    // the grafted root commit (no parents). Skip those instead of falsely failing.
    if (isShallowRepo && !parents.trim()) return null;
    return day || null;
  } catch {
    return null;
  }
}

test("sitemap lastmod is the later of page copy and the listings that page renders", () => {
  assert.equal(latestDay(["2026-11-10", "2026-11-04"]), "2026-11-10");
  assert.equal(latestDay(["2026-11-10", "2026-12-01"]), "2026-12-01");
  assert.equal(lastmodForPath("/no-such-page"), null);
  assert.equal(lastmodForPath("/tools/not-a-real-tool"), null);

  const tool = tools[0];
  assert.ok(tool);
  const shown = alternativesFor(tool, ALTERNATIVES_ON_PAGE);
  const pair = getPair("remotion-vs-hyperframes");
  assert.ok(pair);
  const copyDay = (id: string) => copyGroups.find((g) => g.id === id)!.date;
  assert.equal(lastmodForPath(`/tools/${tool.slug}`), latestDay([copyDay("tool"), tool.verified_at]));
  assert.equal(lastmodForPath(`/zh/tools/${tool.slug}`), latestDay([copyDay("tool"), tool.verified_at]));
  assert.equal(
    lastmodForPath(`/alternatives/${tool.slug}`),
    latestDay([copyDay("alternativesDetail"), tool.verified_at, ...shown.map((entry) => entry.verified_at)]),
  );
  assert.equal(
    lastmodForPath("/compare/remotion-vs-hyperframes"),
    latestDay([copyDay("compareDetail"), pair.a.verified_at, pair.b.verified_at]),
  );
  assert.equal(
    lastmodForPath("/"),
    latestDay([copyDay("home"), siteConfig.verifiedOn, ...tools.map((entry) => entry.verified_at)]),
  );
  assert.equal(lastmodForPath("/zh"), lastmodForPath("/"));
  assert.equal(lastmodForPath("/pricing"), null);
  assert.equal(lastmodForPath("/zh/pricing"), null);
  assert.equal(lastmodForPath("/sponsor"), copyDay("sponsor"));
  assert.equal(lastmodForPath("/data"), copyDay("data"));
  assert.equal(lastmodForPath("/zh/data"), copyDay("data"));
  assert.equal(lastmodForPath("/submit"), copyDay("submit"));
  const categoryCopyDate = copyGroups.find((g) => g.id === "category")!.date;
  for (const hub of hubs) {
    const expectedHubDay = latestDay([categoryCopyDate, ...toolsInHub(hub.slug).map((entry) => entry.verified_at)]);
    assert.equal(lastmodForPath(`/category/${hub.slug}`), expectedHubDay, hub.slug);
    assert.equal(lastmodForPath(`/zh/category/${hub.slug}`), expectedHubDay, `zh:${hub.slug}`);
  }
  assert.equal(lastmodForPath("/about"), "2026-12-11");
  assert.equal(lastmodForPath("/contact"), "2026-12-11");
  assert.equal(lastmodForPath("/newsletter"), "2026-12-08");
  assert.equal(lastmodForPath("/badge"), "2026-12-11");
});

test("legal lastmod matches the date printed on the page", () => {
  assert.equal(lastmodForPath("/privacy"), "2026-12-11");
  assert.equal(lastmodForPath("/zh/privacy"), "2026-12-11");
  assert.equal(lastmodForPath("/terms"), "2026-12-12");
  assert.equal(lastmodForPath("/zh/terms"), "2026-12-12");
  assert.match(read("src/app/(en)/privacy/page.tsx"), /Last updated 11 December 2026/);
  assert.match(read("src/app/(zh)/zh/privacy/page.tsx"), /2026 年 12 月 11 日/);
  assert.match(read("src/app/(en)/terms/page.tsx"), /Last updated 12 December 2026/);
  assert.match(read("src/app/(zh)/zh/terms/page.tsx"), /2026 年 12 月 12 日/);
});

test("every sitemap path has its own content day and the set is not one stamp", () => {
  const paths = allSitePaths().map((entry) => entry.path);
  const existing = paths.filter((path) => !isMarketPath(path));
  const market = paths.filter(isMarketPath);
  const zhToolCount = tools.filter((tool) => Boolean(tool.summaryZh?.trim())).length;
  const expectedExistingCount = 26 + hubs.length * 2 + tools.length * 2 + zhToolCount + indexedComparePairs.length;
  assert.equal(existing.length, expectedExistingCount);
  assert.equal(new Set(existing).size, expectedExistingCount);
  assert.deepEqual(market, marketIndexablePaths());
  assert.equal(new Set(paths).size, paths.length);
  const days = paths.map((path) => {
    const day = lastmodForPath(path);
    assert.ok(day, path);
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    return day;
  });
  const distinct = new Set(days);
  assert.ok(distinct.size > 1);
  assert.equal(days.filter((day) => day === "2026-12-11").length >= 8, true);
  const today = new Date().toISOString().slice(0, 10);
  for (const day of distinct) assert.ok(day <= today, `${day} is in the future`);
  const toolCopyDate = copyGroups.find((g) => g.id === "tool")!.date;
  for (const tool of tools) {
    const day = lastmodForPath(`/tools/${tool.slug}`);
    assert.equal(day, latestDay([toolCopyDate, tool.verified_at]));
  }
  assert.equal(lastmodForPath("/tools/kling-o1"), latestDay([toolCopyDate, getTool("kling-o1")!.verified_at]));
  assert.equal(lastmodForPath("/zh/tools/kling-o1"), latestDay([toolCopyDate, getTool("kling-o1")!.verified_at]));
  assert.equal(lastmodForPath("/tools/remotion"), latestDay([toolCopyDate, getTool("remotion")!.verified_at]));
});

test("market lastmod is the later of the copy day and the listing source-check day", () => {
  assert.equal(MARKET_COPY_DAY, "2026-11-07");
  const today = new Date().toISOString().slice(0, 10);
  for (const path of marketIndexablePaths()) {
    const inputs = marketLastmodInputs(path);
    assert.ok(inputs, path);
    assert.ok(inputs.sourceDays.length > 0, path);
    const day = lastmodForPath(path);
    assert.equal(day, latestDay([inputs.copyDay, ...inputs.sourceDays]));
    assert.equal(day, inputs.copyDay, path);
    assert.ok(day <= today, path);
  }
  assert.equal(lastmodForPath("/ja"), "2026-11-07");
  for (const prefix of ["/es", "/pt", "/de", "/fr", "/it", "/ar"]) {
    assert.equal(lastmodForPath(prefix), "2026-12-11", prefix);
  }
  assert.equal(lastmodForPath("/ja/tools/not-a-tool"), null);
  assert.equal(lastmodForPath("/hi/compare/vrew-vs-video-brain"), null);
  assert.equal(lastmodForPath("/zh"), lastmodForPath("/"));
  const home = marketHomeMetadata("ja");
  assert.equal(home.alternates?.languages, undefined);
  assert.equal(home.openGraph?.locale, "ja_JP");
  assert.equal(home.alternates?.canonical, "https://framestack.tools/ja");
});

test("page copy dates are not newer than today and not older than their source commits", () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const group of copyGroups) {
    assert.match(group.date, /^\d{4}-\d{2}-\d{2}$/, group.id);
    assert.ok(group.date <= today, `${group.id} ${group.date} is in the future`);
    if (!group.sources.length) continue;
    const committed = gitCommitDay(group.sources);
    if (!committed) continue;
    assert.ok(group.date >= committed, `${group.id} manifest ${group.date} is older than ${committed}`);
  }
  const sources = copyGroups.flatMap((group) => group.sources);
  assert.equal(sources.includes("src/components/site-footer.tsx"), false);
  assert.equal(sources.includes("src/components/site-header.tsx"), false);
});

test("the lastmod helper does not stamp the build clock", () => {
  const src = read("src/lib/sitemap-lastmod.ts");
  const sitemap = read("src/app/sitemap.ts");
  assert.equal(src.includes("new Date"), false);
  assert.equal(src.includes("Date.now"), false);
  assert.equal(sitemap.includes("Date.now"), false);
  assert.equal(sitemap.includes("2026-11-03T00:00:00.000Z"), false);
  assert.equal(ALTERNATIVES_ON_PAGE, 12);
  assert.match(read("src/app/(en)/alternatives/[tool]/page.tsx"), /alternativesFor\(tool, 12\)/);
  assert.ok(getTool("remotion"));
});
