import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { siteConfig } from "../config/site.ts";
import { SUPPORTED_LOCALES } from "../i18n/config.ts";
import { BEST_COLLECTION_SLUGS, getBestCollection } from "./best-collections.ts";
import { alternativesFor, getPair, getTool, hubs, tools, toolsInHub } from "./catalog.ts";
import { allLocalizedSitePaths, allSitePathsForLocale } from "./i18n-indexation.ts";
import { MARKET_COPY_DAY, marketIndexablePaths } from "./markets.ts";
import { ALTERNATIVES_ON_PAGE, copyGroups, lastmodForPath, latestDay } from "./sitemap-lastmod.ts";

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
    if (isShallowRepo && !parents.trim()) return null;
    return day || null;
  } catch {
    return null;
  }
}

test("sitemap lastmod is the later of page copy and the listings that page renders across 22 locales", () => {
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
  assert.equal(lastmodForPath(`/de/tools/${tool.slug}`), latestDay([copyDay("tool"), tool.verified_at]));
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
  assert.equal(lastmodForPath("/ar"), lastmodForPath("/"));
  assert.equal(lastmodForPath("/pricing"), null);
  assert.equal(lastmodForPath("/zh/pricing"), null);
  assert.equal(lastmodForPath("/sponsor"), copyDay("sponsor"));
  assert.equal(lastmodForPath("/ja/sponsor"), copyDay("sponsor"));
  assert.equal(lastmodForPath("/data"), copyDay("data"));
  assert.equal(lastmodForPath("/zh/data"), copyDay("data"));
  assert.equal(lastmodForPath("/submit"), copyDay("submit"));
  const categoryCopyDate = copyGroups.find((g) => g.id === "category")!.date;
  for (const hub of hubs) {
    const expectedHubDay = latestDay([categoryCopyDate, ...toolsInHub(hub.slug).map((entry) => entry.verified_at)]);
    assert.equal(lastmodForPath(`/category/${hub.slug}`), expectedHubDay, hub.slug);
    assert.equal(lastmodForPath(`/zh/category/${hub.slug}`), expectedHubDay, `zh:${hub.slug}`);
    assert.equal(lastmodForPath(`/de/category/${hub.slug}`), expectedHubDay, `de:${hub.slug}`);
  }
  assert.equal(lastmodForPath("/about"), copyDay("about"));
  assert.equal(lastmodForPath("/contact"), copyDay("contact"));
  assert.equal(lastmodForPath("/newsletter"), copyDay("newsletter"));
  assert.equal(lastmodForPath("/badge"), copyDay("badge"));

  // Wave B4 programmatic /best & /recommend routes + transactional exclusions
  const expectedBestIndexDay = latestDay([copyDay("bestIndex"), ...tools.map((entry) => entry.verified_at)]);
  assert.equal(lastmodForPath("/best"), expectedBestIndexDay);
  assert.equal(lastmodForPath("/zh/best"), expectedBestIndexDay);
  const expectedRecommendDay = latestDay([copyDay("recommend"), ...tools.map((entry) => entry.verified_at)]);
  assert.equal(lastmodForPath("/recommend"), expectedRecommendDay);
  assert.equal(lastmodForPath("/zh/recommend"), expectedRecommendDay);
  assert.equal(BEST_COLLECTION_SLUGS.length, 12);
  for (const slug of BEST_COLLECTION_SLUGS) {
    const col = getBestCollection(slug);
    assert.ok(col, slug);
    const expectedBestDay = latestDay([copyDay("bestDetail"), ...col.tools.map((entry) => entry.verified_at)]);
    assert.equal(lastmodForPath(`/best/${slug}`), expectedBestDay, slug);
    assert.equal(lastmodForPath(`/zh/best/${slug}`), expectedBestDay, `zh:${slug}`);
  }
  assert.equal(lastmodForPath("/best/not-a-real-collection"), null);
  assert.equal(lastmodForPath("/checkout"), null);
  assert.equal(lastmodForPath("/dashboard"), null);
  assert.equal(lastmodForPath("/fulfill"), null);
});

test("legal lastmod matches the date printed on the shared legal views", () => {
  assert.equal(lastmodForPath("/privacy"), "2026-12-11");
  assert.equal(lastmodForPath("/zh/privacy"), "2026-12-11");
  assert.equal(lastmodForPath("/ar/privacy"), "2026-12-11");
  assert.equal(lastmodForPath("/terms"), "2026-12-12");
  assert.equal(lastmodForPath("/zh/terms"), "2026-12-12");
  assert.equal(lastmodForPath("/ja/terms"), "2026-12-12");
  const views = read("src/components/views/static-pages-views.tsx");
  assert.match(views, /Last updated 11 December 2026/);
  assert.match(views, /2026 年 12 月 11 日/);
  assert.match(views, /Last updated 12 December 2026/);
  assert.match(views, /2026 年 12 月 12 日/);
});

test("every sharded sitemap path across 22 locales has a valid content day and no duplicates", () => {
  const paths = allLocalizedSitePaths().map((entry) => entry.path);
  assert.equal(new Set(paths).size, paths.length);
  const pathSet = new Set(paths);
  for (const marketPath of marketIndexablePaths()) {
    assert.equal(pathSet.has(marketPath), true, `missing market path ${marketPath}`);
  }
  for (const locale of SUPPORTED_LOCALES) {
    const shard = allSitePathsForLocale(locale);
    assert.ok(shard.length >= 24, locale);
  }
  const days = paths.map((path) => {
    const day = lastmodForPath(path);
    assert.ok(day, path);
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    return day;
  });
  const distinct = new Set(days);
  assert.ok(distinct.size > 1);
  const today = new Date().toISOString().slice(0, 10);
  for (const day of distinct) assert.ok(day <= today, `${day} is in the future`);
});

test("regional-only market URLs retain their source-check lastmod and reject unknown slugs", () => {
  assert.equal(MARKET_COPY_DAY, "2026-11-07");
  assert.equal(lastmodForPath("/ja/tools/vrew"), "2026-11-07");
  assert.equal(lastmodForPath("/ko/tools/gom-mix"), "2026-11-07");
  assert.equal(lastmodForPath("/zh-Hant/compare/powerdirector-vs-flexclip"), "2026-11-07");
  assert.equal(lastmodForPath("/ja/tools/not-a-tool"), null);
  assert.equal(lastmodForPath("/hi/compare/vrew-vs-video-brain"), null);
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
  assert.match(read("src/components/views/alternatives-detail-view.tsx"), /alternativesFor\(tool, 12\)/);
  assert.ok(getTool("remotion"));
});
