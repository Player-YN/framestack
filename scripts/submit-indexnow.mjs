import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Production host only. Preview and localhost URLs are never submitted. */
export const PRODUCTION_ORIGIN = "https://framestack.tools";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const DEFAULT_PATHS = ["/", "/tools/weftcut", "/category/chat-editors", "/zh"];

function directoryPath(dir) {
  return dir instanceof URL ? fileURLToPath(dir) : dir;
}

export function loadKeyFromPublicDir(publicDir) {
  const dir = directoryPath(publicDir);
  const names = readdirSync(dir).filter((name) => /^[a-f0-9]{8,128}\.txt$/i.test(name));
  if (names.length !== 1) {
    throw new Error(`Expected exactly one IndexNow key file in ${dir}, found ${names.length}: ${names.join(", ")}`);
  }
  const filename = names[0];
  const key = filename.slice(0, -4);
  const content = readFileSync(join(dir, filename), "utf8").replace(/^\uFEFF/, "").trim();
  if (content !== key) {
    throw new Error(`IndexNow key file ${filename} must contain only the key`);
  }
  return { key, filename };
}

export function absoluteUrl(path) {
  if (path === "/" || path === "") return PRODUCTION_ORIGIN;
  if (typeof path !== "string" || path.includes("://") || path.startsWith("//")) {
    throw new Error(`Refusing non-path URL: ${path}`);
  }
  return `${PRODUCTION_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildPayload(key, paths = DEFAULT_PATHS) {
  return {
    host: "framestack.tools",
    key,
    keyLocation: `${PRODUCTION_ORIGIN}/${key}.txt`,
    urlList: paths.map(absoluteUrl),
  };
}

export async function submitIndexNow({ key, paths = DEFAULT_PATHS, dryRun = false, fetchImpl = fetch }) {
  const payload = buildPayload(key, paths);
  if (dryRun) return { submitted: false, dryRun: true, payload };

  const keyRes = await fetchImpl(payload.keyLocation, { method: "GET", redirect: "manual" });
  const keyBody = await keyRes.text();
  if (keyRes.status !== 200 || keyBody.trim() !== key) {
    return { submitted: false, dryRun: false, reason: "key-file-unavailable", keyStatus: keyRes.status, payload };
  }

  const res = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  return {
    submitted: res.status === 200 || res.status === 202,
    dryRun: false,
    status: res.status,
    responseText: await res.text(),
    payload,
  };
}

function parseArgs(argv) {
  const extras = [];
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--path") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) throw new Error("--path requires a site path such as /tools/weftcut");
      extras.push(value);
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      return { help: true, dryRun, paths: DEFAULT_PATHS };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  const paths = [...DEFAULT_PATHS];
  for (const extra of extras) {
    if (!paths.includes(extra)) paths.push(extra);
  }
  return { help: false, dryRun, paths };
}

function isDirectRun() {
  const entry = process.argv[1];
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stderr.write(
      "Usage: node scripts/submit-indexnow.mjs [--dry-run] [--path /extra]\n" +
        "Submits the default IndexNow URL list after the production key file is reachable.\n" +
        "A successful response is not confirmation that any URL is indexed.\n",
    );
    return;
  }

  const { key } = loadKeyFromPublicDir(fileURLToPath(new URL("../public/", import.meta.url)));
  const result = await submitIndexNow({ key, paths: args.paths, dryRun: args.dryRun });

  if (result.dryRun) {
    process.stdout.write(`${JSON.stringify(result.payload, null, 2)}\n`);
    process.stderr.write("Dry run. No request was sent to IndexNow. Indexing status is unknown.\n");
    return;
  }

  if (!result.submitted && result.reason === "key-file-unavailable") {
    process.stderr.write(
      `Key file ${result.payload.keyLocation} was not available (HTTP ${result.keyStatus}). No URLs were submitted. Indexing status is unknown.\n`,
    );
    process.exitCode = 1;
    return;
  }

  if (!result.submitted) {
    process.stderr.write(
      `IndexNow responded HTTP ${result.status}. No acceptance was recorded. Indexing status is unknown.\n`,
    );
    process.exitCode = 1;
    return;
  }

  process.stdout.write(
    `IndexNow responded HTTP ${result.status}. The request was accepted. This does not mean any URL is indexed. Indexing status is unknown.\n`,
  );
}

if (isDirectRun()) {
  main().catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`IndexNow request failed: ${message}. No URLs were submitted. Indexing status is unknown.\n`);
    process.exitCode = 1;
  });
}
