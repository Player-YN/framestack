import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const publicFiles = readdirSync(new URL("../public/", import.meta.url));
const keyFiles = publicFiles.filter((name) => /^[a-f0-9]{8,128}\.txt$/i.test(name));
assert.equal(keyFiles.length, 1, `expected one IndexNow key file in public/, found ${keyFiles.join(", ")}`);
const keyFile = keyFiles[0];
const key = keyFile.slice(0, -4);
assert.equal(read(`public/${keyFile}`).replace(/^\uFEFF/, "").trim(), key);
assert.equal(existsSync(new URL("../src/app/(zh)/zh/alternatives/[tool]/page.tsx", import.meta.url)), false);
assert.equal(existsSync(new URL("../src/app/(zh)/zh/compare/[pair]/page.tsx", import.meta.url)), false);

const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.scripts.build, "next build");
assert.match(pkg.scripts.indexnow, /scripts\/submit-indexnow\.mjs/);

const { DEFAULT_PATHS, buildPayload, loadKeyFromPublicDir, submitIndexNow } = await import("./submit-indexnow.mjs");
const loaded = loadKeyFromPublicDir(new URL("../public/", import.meta.url));
assert.equal(loaded.key, key);
assert.deepEqual(DEFAULT_PATHS, ["/", "/tools/weftcut", "/category/chat-editors", "/zh"]);

const payload = buildPayload(key);
assert.equal(payload.host, "framestack.tools");
assert.equal(payload.key, key);
assert.equal(payload.keyLocation, `https://framestack.tools/${key}.txt`);
assert.deepEqual(payload.urlList, [
  "https://framestack.tools",
  "https://framestack.tools/tools/weftcut",
  "https://framestack.tools/category/chat-editors",
  "https://framestack.tools/zh",
]);

const dry = await submitIndexNow({ key, dryRun: true, fetchImpl: async () => { throw new Error("dry-run must not fetch"); } });
assert.equal(dry.submitted, false);
assert.equal(dry.dryRun, true);

const missed = [];
const missedResult = await submitIndexNow({
  key,
  fetchImpl: async (url) => {
    missed.push(String(url));
    return { status: 404, async text() { return "missing"; } };
  },
});
assert.equal(missedResult.submitted, false);
assert.equal(missedResult.reason, "key-file-unavailable");
assert.deepEqual(missed, [`https://framestack.tools/${key}.txt`]);

const posted = [];
const postedResult = await submitIndexNow({
  key,
  fetchImpl: async (url, init = {}) => {
    posted.push({ url: String(url), method: init.method ?? "GET", body: init.body });
    if (String(url).endsWith(`/${key}.txt`)) return { status: 200, async text() { return key; } };
    return { status: 200, async text() { return ""; } };
  },
});
assert.equal(postedResult.submitted, true);
assert.equal(postedResult.status, 200);
assert.equal(posted.length, 2);
assert.equal(posted[1].method, "POST");
assert.equal(posted[1].url, "https://api.indexnow.org/indexnow");
assert.deepEqual(JSON.parse(posted[1].body).urlList, payload.urlList);

const cli = spawnSync(process.execPath, ["scripts/submit-indexnow.mjs", "--dry-run"], {
  cwd: new URL("..", import.meta.url),
  encoding: "utf8",
});
assert.equal(cli.status, 0, cli.stderr);
assert.deepEqual(JSON.parse(cli.stdout), payload);
assert.match(cli.stderr, /No request was sent to IndexNow/);
assert.match(cli.stderr, /Indexing status is unknown/);
assert.doesNotMatch(`${cli.stdout}\n${cli.stderr}`, /indexed/i);

const alternatives = read("src/app/(en)/alternatives/[tool]/page.tsx");
assert.match(alternatives, /relatedPairs\(/);
assert.match(alternatives, /href=\{`\/tools\/\$\{slug\}`\}/);
assert.match(alternatives, /href=\{`\/compare\/\$\{compareSlug\(pair\.a, pair\.b\)\}`\}/);
assert.doesNotMatch(alternatives, /hreflang|alt:\s*\{/);

const compare = read("src/app/(en)/compare/[pair]/page.tsx");
assert.match(compare, /href=\{`\/tools\/\$\{a\.slug\}`\}/);
assert.match(compare, /href=\{`\/tools\/\$\{b\.slug\}`\}/);
assert.match(compare, /href=\{`\/alternatives\/\$\{a\.slug\}`\}/);
assert.match(compare, /href=\{`\/alternatives\/\$\{b\.slug\}`\}/);
assert.doesNotMatch(compare, /hreflang|alt:\s*\{/);

console.log("PASS seo-p0: IndexNow key, dry-run submit helper, and alternatives/compare links.");
