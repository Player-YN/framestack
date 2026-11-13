import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { siteConfig } from "../config/site.ts";
import { allSitePaths, alternativesFor, getPair, getTool, tools } from "./catalog.ts";
import { ALTERNATIVES_ON_PAGE, copyGroups, lastmodForPath, latestDay } from "./sitemap-lastmod.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));

function read(path: string): string {
  return readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
}

function gitCommitDay(paths: string[]): string | null {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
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
  assert.equal(lastmodForPath(`/tools/${tool.slug}`), latestDay(["2026-11-10", tool.verified_at]));
  assert.equal(lastmodForPath(`/zh/tools/${tool.slug}`), latestDay(["2026-11-10", tool.verified_at]));
  assert.equal(
    lastmodForPath(`/alternatives/${tool.slug}`),
    latestDay(["2026-11-10", tool.verified_at, ...shown.map((entry) => entry.verified_at)]),
  );
  assert.equal(
    lastmodForPath("/compare/remotion-vs-hyperframes"),
    latestDay(["2026-11-10", pair.a.verified_at, pair.b.verified_at]),
  );
  assert.equal(
    lastmodForPath("/"),
    latestDay(["2026-11-10", siteConfig.verifiedOn, ...tools.map((entry) => entry.verified_at)]),
  );
  assert.equal(lastmodForPath("/zh"), lastmodForPath("/"));
  assert.equal(lastmodForPath("/pricing"), "2026-11-11");
  assert.equal(lastmodForPath("/zh/pricing"), "2026-11-11");
  assert.equal(lastmodForPath("/sponsor"), "2026-11-11");
  assert.equal(lastmodForPath("/submit"), "2026-11-11");
  assert.equal(lastmodForPath("/category/chat-editors"), "2026-11-09");
  assert.equal(lastmodForPath("/zh/category/chat-editors"), "2026-11-09");
  assert.equal(lastmodForPath("/about"), "2026-11-07");
  assert.equal(lastmodForPath("/contact"), "2026-11-09");
  assert.equal(lastmodForPath("/newsletter"), "2026-11-07");
  assert.equal(lastmodForPath("/badge"), "2026-11-07");
});

test("legal lastmod matches the date printed on the page", () => {
  assert.equal(lastmodForPath("/privacy"), "2026-11-04");
  assert.equal(lastmodForPath("/zh/privacy"), "2026-11-04");
  assert.equal(lastmodForPath("/terms"), "2026-11-03");
  assert.equal(lastmodForPath("/zh/terms"), "2026-11-03");
  assert.match(read("src/app/(en)/privacy/page.tsx"), /Last updated 4 November 2026/);
  assert.match(read("src/app/(zh)/zh/privacy/page.tsx"), /2026 年 11 月 4 日/);
  assert.match(read("src/app/(en)/terms/page.tsx"), /Last updated 3 November 2026/);
  assert.match(read("src/app/(zh)/zh/terms/page.tsx"), /2026 年 11 月 3 日/);
});

test("every sitemap path has its own content day and the set is not one stamp", () => {
  const paths = allSitePaths().map((entry) => entry.path);
  assert.equal(paths.length, 430);
  assert.equal(new Set(paths).size, 430);
  const days = paths.map((path) => {
    const day = lastmodForPath(path);
    assert.ok(day, path);
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    return day;
  });
  const distinct = new Set(days);
  assert.ok(distinct.size > 1);
  assert.equal(days.filter((day) => day === "2026-11-03").length, 2);
  const today = new Date().toISOString().slice(0, 10);
  for (const day of distinct) assert.ok(day <= today, `${day} is in the future`);
  for (const tool of tools) {
    const day = lastmodForPath(`/tools/${tool.slug}`);
    assert.equal(day, latestDay(["2026-11-10", tool.verified_at]));
    assert.notEqual(day, today);
  }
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
