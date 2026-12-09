import assert from "node:assert/strict";
import test from "node:test";
import {
  canonicalizeFacetSearchParams,
  canonicalToolsHref,
  filterList,
  parseFilterParams,
  redirectHomeFilters,
  type FacetDef,
} from "./filter-core.ts";

const sample: FacetDef[] = [
  { key: "control", field: "controlSurface", verified: true, values: ["mcp", "cli", "api", "skill"] },
  { key: "autonomy", field: "autonomy", verified: true, values: ["agentic", "copilot", "autopilot", "assist", "programmatic"] },
  { key: "ops", field: "editOps", verified: false, values: ["rough-cut", "captions"] },
  { key: "export", field: "exports", verified: true, values: ["mp4", "xml-premiere"] },
  { key: "hosting", field: "hosting", verified: false, values: ["cloud", "self-host"] },
  { key: "pricing", field: "pricingModel", verified: false, values: ["freemium", "free-oss"] },
  { key: "free", field: "freeTier", verified: true, values: ["1"] },
  { key: "oss", field: "openSource", verified: false, values: ["1"] },
];

test("control=MCP matches the canonical mcp slug", () => {
  const state = parseFilterParams((key) => (key === "control" ? "MCP" : null), sample);
  assert.deepEqual(state.control, ["mcp"]);
});

test("comma lists canonicalize every token and drop unknown ones", () => {
  const state = parseFilterParams((key) => (key === "control" ? "MCP, Agent" : null), sample);
  assert.deepEqual(state.control, ["mcp"]);
  const both = parseFilterParams((key) => (key === "control" ? "MCP,CLI" : null), sample);
  assert.deepEqual(both.control, ["mcp", "cli"]);
});

test("repeated params and mixed case collapse to one canonical list", () => {
  const state = parseFilterParams((key) => (key === "control" ? ["MCP", "mcp", "Api"] : null), sample);
  assert.deepEqual(state.control, ["mcp", "api"]);
});

test("every facet param is case-insensitive", () => {
  const get = (key: string) =>
    ({
      autonomy: "AGENTIC",
      ops: "Rough-Cut",
      export: "MP4,XML-Premiere",
      hosting: "Self-Host",
      pricing: "Free-OSS",
      free: "1",
      oss: "1",
    })[key] ?? null;
  const state = parseFilterParams(get, sample);
  assert.deepEqual(state.autonomy, ["agentic"]);
  assert.deepEqual(state.ops, ["rough-cut"]);
  assert.deepEqual(state.export, ["mp4", "xml-premiere"]);
  assert.deepEqual(state.hosting, ["self-host"]);
  assert.deepEqual(state.pricing, ["free-oss"]);
  assert.deepEqual(state.free, ["1"]);
  assert.deepEqual(state.oss, ["1"]);
});

test("search text is kept as typed", () => {
  const state = parseFilterParams((key) => (key === "q" ? "  Opus  " : null), sample);
  assert.equal(state.q, "Opus");
});

test("home redirect lowercases facet values and keeps the directory hash", () => {
  const url = redirectHomeFilters(new URL("https://framestack.tools/?control=MCP&catalog=1"), sample);
  assert.ok(url);
  assert.equal(url.pathname, "/tools");
  assert.equal(url.searchParams.get("control"), "mcp");
  assert.equal(url.searchParams.get("catalog"), null);
  assert.equal(url.hash, "#directory");
});

test("home redirect canonicalizes comma lists on every facet and on /zh", () => {
  const en = redirectHomeFilters(new URL("https://framestack.tools/?control=MCP,CLI&autonomy=AGENTIC&ops=Captions"), sample);
  assert.equal(en?.pathname, "/tools");
  assert.equal(en?.searchParams.get("control"), "mcp,cli");
  assert.equal(en?.searchParams.get("autonomy"), "agentic");
  assert.equal(en?.searchParams.get("ops"), "captions");

  const zh = redirectHomeFilters(new URL("https://framestack.tools/zh?export=MP4&hosting=CLOUD&pricing=Freemium"), sample);
  assert.equal(zh?.pathname, "/zh/tools");
  assert.equal(zh?.searchParams.get("export"), "mp4");
  assert.equal(zh?.searchParams.get("hosting"), "cloud");
  assert.equal(zh?.searchParams.get("pricing"), "freemium");
  assert.equal(zh?.hash, "#directory");
});

test("home redirect drops unknown comma tokens such as Agent", () => {
  const url = redirectHomeFilters(new URL("https://framestack.tools/?control=MCP,Agent"), sample);
  assert.equal(url?.searchParams.get("control"), "mcp");
});

test("pages other than home are not rewritten", () => {
  assert.equal(redirectHomeFilters(new URL("https://framestack.tools/tools?control=MCP"), sample), null);
});

test("canonicalizing a tools query without a hash adds #directory", () => {
  assert.equal(
    canonicalToolsHref("/tools", "control=MCP,CLI", "", sample),
    "/tools?control=mcp%2Ccli#directory",
  );
  assert.equal(
    canonicalToolsHref("/zh/tools", "?autonomy=AGENTIC", "", sample),
    "/zh/tools?autonomy=agentic#directory",
  );
  assert.equal(canonicalToolsHref("/tools", "control=MCP", "#notes", sample), "/tools?control=mcp#notes");
  assert.equal(canonicalToolsHref("/tools", "control=mcp,cli", "", sample), null);
  assert.equal(canonicalToolsHref("/tools", "control=mcp", "#directory", sample), null);
});

test("canonicalizeFacetSearchParams rewrites mixed case and drops Agent", () => {
  const params = new URLSearchParams("control=MCP,Agent&autonomy=Agentic");
  assert.equal(canonicalizeFacetSearchParams(params, sample), true);
  assert.equal(params.get("control"), "mcp");
  assert.equal(params.get("autonomy"), "agentic");
  assert.equal(canonicalizeFacetSearchParams(params, sample), false);
});

test("filterList matches multi-token whitespace queries across fields", () => {
  const items = [
    {
      controlSurface: ["mcp"],
      autonomy: "agentic",
      editOps: ["rough-cut"],
      exports: ["xml-premiere"],
      hosting: ["local"],
      pricingModel: ["free-oss"],
      freeTier: true,
      openSource: true,
      search: "premiere pro mcp adobe premiere bridge mcp xml-premiere free-oss",
    },
    {
      controlSurface: ["api"],
      autonomy: "programmatic",
      editOps: ["render"],
      exports: ["mp4"],
      hosting: ["cloud"],
      pricingModel: ["freemium"],
      freeTier: true,
      openSource: false,
      search: "shotstack cloud video api render mp4 free freemium",
    },
  ];
  assert.equal(filterList(items, { q: "Premiere MCP" }, sample).length, 1);
  assert.equal(filterList(items, { q: "free API" }, sample).length, 1);
  assert.equal(filterList(items, { q: "Premiere API" }, sample).length, 0);
});
