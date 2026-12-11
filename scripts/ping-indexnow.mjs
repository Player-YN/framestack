import { pathToFileURL } from "node:url";

export const SITEMAP_URL = "https://framestack.tools/sitemap.xml";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const HOST = "framestack.tools";
export const KEY = "7bddaa4dd48e40bd84709a786d9056d2";
export const KEY_LOCATION = `https://framestack.tools/${KEY}.txt`;
export const MAX_BATCH_SIZE = 10000;

function decodeXmlEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}

export function extractLocUrls(xml, allowedHost = HOST) {
  const seen = new Set();
  const urls = [];
  const locRegex = /<loc>([\s\S]*?)<\/loc>/gi;
  let match;
  while ((match = locRegex.exec(xml)) !== null) {
    const raw = decodeXmlEntities(match[1]).trim();
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if ((parsed.protocol !== "https:" && parsed.protocol !== "http:") || parsed.hostname !== allowedHost) {
        continue;
      }
      const normalized = parsed.toString();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        urls.push(normalized);
      }
    } catch {
      // Ignore malformed URLs inside <loc>.
    }
  }
  return urls;
}

export function filterAndLimitUrls(urls, { filter = "", limit } = {}) {
  let out = urls;
  if (filter) {
    if (filter.startsWith("regex:")) {
      const re = new RegExp(filter.slice("regex:".length), "i");
      out = out.filter((u) => re.test(u));
    } else {
      const needle = filter.toLowerCase();
      out = out.filter((u) => u.toLowerCase().includes(needle));
    }
  }
  if (typeof limit === "number" && Number.isFinite(limit) && limit >= 0) {
    out = out.slice(0, limit);
  }
  return out;
}

export function chunkUrls(urls, batchSize = MAX_BATCH_SIZE) {
  const size = Math.min(MAX_BATCH_SIZE, Math.max(1, Math.floor(batchSize)));
  const batches = [];
  for (let i = 0; i < urls.length; i += size) {
    batches.push(urls.slice(i, i + size));
  }
  return batches;
}

export function buildPayload(urlList) {
  return {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };
}

export async function pingIndexNow({
  sitemapUrl = SITEMAP_URL,
  filter = "",
  limit,
  batchSize = MAX_BATCH_SIZE,
  dryRun = false,
  fetchImpl = fetch,
} = {}) {
  const sitemapRes = await fetchImpl(sitemapUrl, {
    method: "GET",
    headers: { Accept: "application/xml, text/xml, */*" },
    signal: AbortSignal.timeout(15000),
  });
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap ${sitemapUrl}: HTTP ${sitemapRes.status}`);
  }
  const xml = await sitemapRes.text();
  const extracted = extractLocUrls(xml);
  const selected = filterAndLimitUrls(extracted, { filter, limit });
  const batches = chunkUrls(selected, batchSize);

  if (dryRun) {
    return {
      dryRun: true,
      submitted: false,
      totalExtracted: extracted.length,
      totalSelected: selected.length,
      batches: batches.map((urlList) => ({
        count: urlList.length,
        payload: buildPayload(urlList),
      })),
    };
  }

  if (batches.length === 0) {
    return {
      dryRun: false,
      submitted: false,
      reason: "no-matching-urls",
      totalExtracted: extracted.length,
      totalSelected: 0,
      results: [],
    };
  }

  const results = [];
  let allAccepted = true;

  for (let idx = 0; idx < batches.length; idx += 1) {
    const payload = buildPayload(batches[idx]);
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: "POST",
      redirect: "manual",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    const accepted = res.status === 200 || res.status === 202;
    if (!accepted) allAccepted = false;
    results.push({
      batchIndex: idx + 1,
      count: payload.urlList.length,
      status: res.status,
      accepted,
      responseText: await res.text(),
    });
  }

  return {
    dryRun: false,
    submitted: allAccepted,
    totalExtracted: extracted.length,
    totalSelected: selected.length,
    results,
  };
}

function parseArgs(argv) {
  let sitemapUrl = SITEMAP_URL;
  let filter = "";
  let limit;
  let batchSize = MAX_BATCH_SIZE;
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--sitemap") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) throw new Error("--sitemap requires a URL");
      sitemapUrl = value;
      i += 1;
    } else if (arg === "--filter") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) throw new Error("--filter requires a substring or /regex/");
      filter = value;
      i += 1;
    } else if (arg === "--limit") {
      const value = Number.parseInt(argv[i + 1] ?? "", 10);
      if (!Number.isFinite(value) || value <= 0) throw new Error("--limit requires a positive integer");
      limit = value;
      i += 1;
    } else if (arg === "--batch-size") {
      const value = Number.parseInt(argv[i + 1] ?? "", 10);
      if (!Number.isFinite(value) || value <= 0 || value > MAX_BATCH_SIZE) {
        throw new Error(`--batch-size requires an integer between 1 and ${MAX_BATCH_SIZE}`);
      }
      batchSize = value;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      return { help: true };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { help: false, sitemapUrl, filter, limit, batchSize, dryRun };
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stderr.write(
      "Usage: node scripts/ping-indexnow.mjs [--dry-run] [--limit N] [--filter pattern] [--batch-size N] [--sitemap url]\n" +
        "Fetches https://framestack.tools/sitemap.xml, extracts <loc> URLs, and submits <=10,000-URL batches to IndexNow.\n",
    );
    return;
  }

  const outcome = await pingIndexNow(args);

  if (outcome.dryRun) {
    process.stdout.write(
      `${JSON.stringify(
        {
          dryRun: true,
          totalExtracted: outcome.totalExtracted,
          totalSelected: outcome.totalSelected,
          batchCount: outcome.batches.length,
          batches: outcome.batches,
        },
        null,
        2,
      )}\n`,
    );
    process.stderr.write(
      `Dry run: extracted ${outcome.totalExtracted} URLs, selected ${outcome.totalSelected} in ${outcome.batches.length} batch(es). No request sent.\n`,
    );
    return;
  }

  if (outcome.reason === "no-matching-urls") {
    process.stderr.write(`No matching URLs found (extracted ${outcome.totalExtracted}). Nothing submitted.\n`);
    return;
  }

  for (const r of outcome.results) {
    process.stdout.write(
      `Batch ${r.batchIndex}/${outcome.results.length} (${r.count} URLs): HTTP ${r.status} (${r.accepted ? "accepted" : "rejected"})\n`,
    );
  }

  if (!outcome.submitted) {
    process.exitCode = 1;
  }
}

if (isDirectRun()) {
  main().catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`IndexNow ping failed: ${message}\n`);
    process.exitCode = 1;
  });
}
